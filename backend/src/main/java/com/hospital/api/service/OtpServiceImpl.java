package com.hospital.api.service;

import com.hospital.api.dto.otp.OtpResponse;
import com.hospital.api.dto.otp.SendOtpRequest;
import com.hospital.api.dto.otp.VerifyOtpRequest;
import com.hospital.api.entity.OtpVerification;
import com.hospital.api.enums.UserRole;
import com.hospital.api.exception.BadRequestException;
import com.hospital.api.repository.OtpVerificationRepository;
import com.hospital.api.repository.UserRepository;
import com.twilio.Twilio;
import com.twilio.rest.api.v2010.account.Message;
import com.twilio.type.PhoneNumber;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.Optional;

/**
 * Implementation of OTP service for phone verification during patient registration.
 * Supports both real Twilio SMS and dummy mode for testing.
 */
@Service
@Slf4j
public class OtpServiceImpl implements IOtpService {

    private static final String DUMMY_OTP = "123456";
    private static final int RATE_LIMIT_SECONDS = 30;
    private static final int TOKEN_VALIDITY_MINUTES = 15;

    @Autowired
    private OtpVerificationRepository otpRepository;

    @Autowired
    private UserRepository userRepository;

    @Value("${twilio.account-sid:}")
    private String twilioAccountSid;

    @Value("${twilio.auth-token:}")
    private String twilioAuthToken;

    @Value("${twilio.phone-number:}")
    private String twilioPhoneNumber;

    @Value("${twilio.enabled:false}")
    private boolean twilioEnabled;

    @Value("${otp.expiry-minutes:5}")
    private int otpExpiryMinutes;

    @Value("${otp.dummy-mode:true}")
    private boolean dummyMode;

    private final SecureRandom secureRandom = new SecureRandom();

    @PostConstruct
    public void init() {
        if (twilioEnabled && !twilioAccountSid.isEmpty() && !twilioAuthToken.isEmpty()) {
            Twilio.init(twilioAccountSid, twilioAuthToken);
            log.info("Twilio initialized successfully");
        } else {
            log.info("Twilio is disabled or not configured. Running in dummy mode.");
        }
    }

    @Override
    @Transactional
    public OtpResponse sendOtp(SendOtpRequest request) {
        String phoneNumber = normalizePhoneNumber(request.phoneNumber());
        
    if (phoneNumber.length() < 10 || phoneNumber.length() > 20) {
        throw new BadRequestException("Invalid phone number. Please enter a valid 10-digit mobile number.");
    }
    
        // Check rate limiting (applies to both new and existing patients)
        checkRateLimit(phoneNumber);

        // Generate and save OTP
        String otpCode = dummyMode ? DUMMY_OTP : generateOtp();
        OtpVerification otpVerification = createOtpVerification(phoneNumber, otpCode);
        otpRepository.save(otpVerification);

        // Send OTP via Twilio (if enabled and not in dummy mode)
        if (!dummyMode && twilioEnabled) {
            sendTwilioSms(phoneNumber, otpCode);
        }

        log.info("OTP generated for phone {} (dummy mode: {})", maskPhoneNumber(phoneNumber), dummyMode);

        return buildSendOtpResponse(phoneNumber);
    }

    @Override
    @Transactional
    public OtpResponse verifyOtp(VerifyOtpRequest request) {
        String phoneNumber = normalizePhoneNumber(request.phoneNumber());
        String inputOtp = request.otp();

        // Find pending OTP using repository method with orElseThrow
        OtpVerification otpVerification = otpRepository
                .findLatestPendingByPhoneNumber(phoneNumber, Instant.now())
                .orElseThrow(() -> new BadRequestException("No pending OTP found. Please request a new OTP."));

        // Validate OTP state
        validateOtpState(otpVerification);

        // Increment attempt counter
        otpVerification.incrementAttempts();
        otpRepository.save(otpVerification);

        // Verify OTP code
        if (!otpVerification.getOtpCode().equals(inputOtp)) {
            int remainingAttempts = 5 - otpVerification.getAttempts();
            throw new BadRequestException("Invalid OTP. " + remainingAttempts + " attempts remaining.");
        }

        // Mark as verified
        otpVerification.markAsVerified();
        otpRepository.save(otpVerification);

        // Generate verification token
        String verificationToken = generateVerificationToken(phoneNumber);

        // Check if phone belongs to an existing PATIENT user specifically (not staff)
        boolean isExistingPatient = userRepository.existsByPhoneAndRole(phoneNumber, UserRole.PATIENT);

        log.info("OTP verified successfully for phone {} (existing patient: {})", 
                maskPhoneNumber(phoneNumber), isExistingPatient);

        if (isExistingPatient) {
            return OtpResponse.builder()
                    .success(true)
                    .message("Phone number verified successfully. Please login to continue.")
                    .phoneNumber(phoneNumber)
                    .verificationToken(verificationToken)
                    .isExistingPatient(true)
                    .build();
        } else {
            return OtpResponse.builder()
                    .success(true)
                    .message("Phone number verified successfully. Please complete your registration.")
                    .phoneNumber(phoneNumber)
                    .verificationToken(verificationToken)
                    .isExistingPatient(false)
                    .build();
        }
    }

    @Override
    @Transactional(readOnly = true)
    public boolean isPhoneVerified(String phoneNumber) {
        String normalized = normalizePhoneNumber(phoneNumber);
        Instant since = Instant.now().minus(TOKEN_VALIDITY_MINUTES, ChronoUnit.MINUTES);
        return otpRepository.findVerifiedSince(normalized, since).isPresent();
    }

    @Override
    public boolean validateVerificationToken(String token, String phoneNumber) {
        if (token == null || token.isBlank()) {
            return false;
        }
        
        try {
            String decoded = new String(Base64.getDecoder().decode(token));
            String[] parts = decoded.split(":");
            
            if (parts.length != 3) {
                return false;
            }

            String tokenPhone = parts[0];
            long timestamp = Long.parseLong(parts[1]);

            // Validate phone number matches
            if (!tokenPhone.equals(normalizePhoneNumber(phoneNumber))) {
                return false;
            }

            // Validate token not expired
            long tokenAgeMillis = Instant.now().toEpochMilli() - timestamp;
            return tokenAgeMillis <= TOKEN_VALIDITY_MINUTES * 60 * 1000;
            
        } catch (IllegalArgumentException e) {
            log.warn("Invalid verification token format: {}", e.getMessage());
            return false;
        }
    }

    @Override
    @Transactional
    public void cleanupExpiredOtps() {
        otpRepository.deleteExpired(Instant.now());
        log.debug("Cleaned up expired OTPs");
    }

    // ==================== Private Helper Methods ====================

    private void checkRateLimit(String phoneNumber) {
        Optional<OtpVerification> existingOtp = otpRepository.findLatestPendingByPhoneNumber(phoneNumber, Instant.now());
        
        if (existingOtp.isPresent()) {
            OtpVerification pending = existingOtp.get();
            long secondsRemaining = ChronoUnit.SECONDS.between(Instant.now(), pending.getExpiresAt());
            long cooldownThreshold = (long) otpExpiryMinutes * 60 - RATE_LIMIT_SECONDS;
            
            if (secondsRemaining > cooldownThreshold) {
                long waitTime = secondsRemaining - cooldownThreshold;
                throw new BadRequestException("Please wait " + waitTime + " seconds before requesting another OTP.");
            }
        }
    }

    private void validateOtpState(OtpVerification otpVerification) {
        if (otpVerification.isExpired()) {
            throw new BadRequestException("OTP has expired. Please request a new one.");
        }

        if (otpVerification.isMaxAttemptsReached()) {
            throw new BadRequestException("Maximum verification attempts exceeded. Please request a new OTP.");
        }
    }

    private OtpVerification createOtpVerification(String phoneNumber, String otpCode) {
        return OtpVerification.builder()
                .phoneNumber(phoneNumber)
                .otpCode(otpCode)
                .expiresAt(Instant.now().plus(otpExpiryMinutes, ChronoUnit.MINUTES))
                .build();
    }

    private OtpResponse buildSendOtpResponse(String phoneNumber) {
        String message = dummyMode
                ? "OTP sent successfully. (Demo mode: use " + DUMMY_OTP + ")"
                : "OTP sent successfully to your phone number";

        return OtpResponse.builder()
                .success(true)
                .message(message)
                .phoneNumber(maskPhoneNumber(phoneNumber))
                .expiresInSeconds(otpExpiryMinutes * 60)
                .build();
    }

    private void sendTwilioSms(String phoneNumber, String otpCode) {
        try {
            String formattedPhone = "+91" + phoneNumber;
            Message message = Message.creator(
                    new PhoneNumber(formattedPhone),
                    new PhoneNumber(twilioPhoneNumber),
                    "Your Hospital App verification code is: " + otpCode + ". Valid for " + otpExpiryMinutes + " minutes."
            ).create();
            log.info("Twilio SMS sent successfully. SID: {}", message.getSid());
        } catch (Exception e) {
            log.error("Failed to send Twilio SMS: {}", e.getMessage());
            throw new BadRequestException("Failed to send OTP. Please try again later.");
        }
    }

    private String generateOtp() {
        int otp = 100000 + secureRandom.nextInt(900000);
        return String.valueOf(otp);
    }

    private String generateVerificationToken(String phoneNumber) {
        String data = phoneNumber + ":" + Instant.now().toEpochMilli() + ":" + secureRandom.nextLong();
        return Base64.getEncoder().encodeToString(data.getBytes());
    }

  private String normalizePhoneNumber(String phone) {
    if (phone == null) {
        throw new BadRequestException("Phone number cannot be null");
    }
    
    // Remove all non-digits
    String digitsOnly = phone.replaceAll("[^0-9]", "");
    
    // Remove country code (91) if present
    if (digitsOnly.startsWith("91") && digitsOnly.length() > 10) {
        digitsOnly = digitsOnly.substring(2);
    }
    
    // Remove leading zero if present
    if (digitsOnly.startsWith("0")) {
        digitsOnly = digitsOnly.substring(1);
    }
    
    // Validate final length
    if (digitsOnly.length() != 10) {
        throw new BadRequestException(
            String.format("Invalid phone number. Expected 10 digits after normalization, got %d digits.", 
                         digitsOnly.length())
        );
    }
    
    return digitsOnly;
}

    private String maskPhoneNumber(String phone) {
        if (phone == null || phone.length() < 4) {
            return "****";
        }
        return "******" + phone.substring(phone.length() - 4);
    }
}
