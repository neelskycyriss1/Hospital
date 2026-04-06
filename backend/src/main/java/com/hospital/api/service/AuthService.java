package com.hospital.api.service;

import com.hospital.api.dto.auth.AuthResponse;
import com.hospital.api.dto.auth.LoginRequest;
import com.hospital.api.dto.auth.RegisterRequest;
import com.hospital.api.dto.otp.SendOtpRequest;
import com.hospital.api.dto.otp.VerifyOtpRequest;
import com.hospital.api.entity.*;
import com.hospital.api.enums.UserRole;
import com.hospital.api.exception.BadRequestException;
import com.hospital.api.exception.UnauthorizedException;
import com.hospital.api.repository.*;
import com.hospital.api.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.util.Base64;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final LabTechnicianRepository labTechnicianRepository;
    private final AdminRepository adminRepository;
    private final DepartmentRepository departmentRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;
    private final IOtpService otpService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedPhone = normalizePhone(request.getPhone());
        request.setPhone(normalizedPhone);

        // Validate phone verification token
        if (request.getVerificationToken() == null || request.getVerificationToken().isBlank()) {
            throw new BadRequestException("Phone verification is required. Please verify your phone number first.");
        }
        
        if (!otpService.validateVerificationToken(request.getVerificationToken(), normalizedPhone)) {
            throw new BadRequestException("Invalid or expired verification token. Please verify your phone number again.");
        }
        
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email is already registered");
        }

        // Check if an existing PATIENT user already has this phone
        if (userRepository.existsByPhone(normalizedPhone)) {
            List<User> existingUsers = userRepository.findAllByPhone(normalizedPhone);
            // Find ANY patient user (active, inactive, or soft-deleted)
            Optional<User> existingPatient = existingUsers.stream()
                    .filter(u -> u.getRole() == UserRole.PATIENT)
                    .findFirst();

            if (existingPatient.isPresent()) {
                // Reactivate existing patient and log them in
                User user = existingPatient.get();
                user.setIsActive(true);
                user.setDeletedAt(null);
                user.setIsPhoneVerified(true);
                user.setLastLoginAt(Instant.now());
                userRepository.save(user);

                // Get or create patient profile
                Patient patient = patientRepository.findByUserId(user.getId()).orElse(null);
                if (patient == null) {
                    patient = Patient.builder()
                            .user(user)
                            .firstName(request.getFirstName())
                            .lastName(request.getLastName())
                            .dateOfBirth(request.getDateOfBirth())
                            .gender(request.getGender())
                            .bloodGroup(request.getBloodGroup())
                            .address(request.getAddress())
                            .city(request.getCity())
                            .state(request.getState())
                            .postalCode(request.getPostalCode())
                            .emergencyContactName(request.getEmergencyContactName())
                            .emergencyContactPhone(request.getEmergencyContactPhone())
                            .build();
                    patientRepository.save(patient);
                    log.info("Created missing patient profile for existing user: {}", user.getEmail());
                } else {
                    patient.setDeletedAt(null);
                    patientRepository.save(patient);
                }

                String accessToken = tokenProvider.generateAccessToken(user.getId(), user.getEmail(), user.getRole().name());
                String refreshToken = tokenProvider.generateRefreshToken(user.getId());
                saveRefreshToken(user, refreshToken);

                log.info("Existing patient re-activated via registration: {}", user.getEmail());
                return buildAuthResponse(user, patient.getFirstName(), patient.getLastName(), accessToken, refreshToken);
            }
            // Phone belongs to staff only — allow creating a new PATIENT account
            // (multiple users can share the same phone number)
            log.info("Phone {} belongs to staff user(s); creating new PATIENT account", maskPhone(normalizedPhone));
        }

        // Generate random password if not provided (patients use OTP login)
        String password = request.getPassword();
        if (password == null || password.isBlank()) {
            password = UUID.randomUUID().toString();
        }

        // Create user
        User user = User.builder()
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(password))
                .phone(request.getPhone())
                .role(UserRole.PATIENT)
                .isActive(true)
                .isPhoneVerified(true) // Phone is already verified via OTP
                .build();

        user = userRepository.save(user);

        // Create patient profile
        Patient patient = Patient.builder()
                .user(user)
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .dateOfBirth(request.getDateOfBirth())
                .gender(request.getGender())
                .bloodGroup(request.getBloodGroup())
                .address(request.getAddress())
                .city(request.getCity())
                .state(request.getState())
                .postalCode(request.getPostalCode())
                .emergencyContactName(request.getEmergencyContactName())
                .emergencyContactPhone(request.getEmergencyContactPhone())
                .build();

        patientRepository.save(patient);

        log.info("New patient registered: {}", user.getEmail());

        // Generate tokens
        String accessToken = tokenProvider.generateAccessToken(user.getId(), user.getEmail(), user.getRole().name());
        String refreshToken = tokenProvider.generateRefreshToken(user.getId());

        // Store refresh token
        saveRefreshToken(user, refreshToken);

        return buildAuthResponse(user, patient.getFirstName(), patient.getLastName(), accessToken, refreshToken);
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        User user = userRepository.findActiveByEmail(request.getEmail())
                .orElseThrow(() -> new UnauthorizedException("Invalid credentials"));

        // Update last login
        user.setLastLoginAt(Instant.now());
        userRepository.save(user);

        String accessToken = tokenProvider.generateAccessToken(authentication);
        String refreshToken = tokenProvider.generateRefreshToken(user.getId());

        // Store refresh token
        saveRefreshToken(user, refreshToken);

        String firstName = "";
        String lastName = "";

        switch (user.getRole()) {
            case PATIENT -> {
                Patient patient = patientRepository.findByUserId(user.getId()).orElse(null);
                if (patient != null) {
                    firstName = patient.getFirstName();
                    lastName = patient.getLastName();
                }
            }
            case DOCTOR -> {
                Doctor doctor = doctorRepository.findByUserId(user.getId()).orElse(null);
                if (doctor != null) {
                    firstName = doctor.getFirstName();
                    lastName = doctor.getLastName();
                }
            }
            case LAB_TECHNICIAN -> {
                LabTechnician labTech = labTechnicianRepository.findByUserId(user.getId()).orElse(null);
                if (labTech != null) {
                    firstName = labTech.getFirstName();
                    lastName = labTech.getLastName();
                }
            }
            case ADMIN -> {
                Admin admin = adminRepository.findByUserId(user.getId()).orElse(null);
                if (admin != null) {
                    firstName = admin.getFirstName();
                    lastName = admin.getLastName();
                }
            }
        }

        log.info("User logged in: {}", user.getEmail());

        return buildAuthResponse(user, firstName, lastName, accessToken, refreshToken);
    }

    /**
     * Authenticates an existing patient using OTP verification token.
     * This is a passwordless login method for patients.
     * 
     * @param phoneNumber the patient's phone number
     * @param verificationToken the token received after OTP verification
     * @return AuthResponse with JWT tokens
     */
    @Transactional
    public AuthResponse loginWithOtp(String phoneNumber, String verificationToken) {
        String normalizedPhone = normalizePhone(phoneNumber);

        if (!otpService.validateVerificationToken(verificationToken, normalizedPhone)) {
            throw new UnauthorizedException("Invalid or expired verification token. Please verify your phone number again.");
        }

        List<User> usersWithPhone = userRepository.findAllByPhone(normalizedPhone);
        log.debug("loginWithOtp: found {} user(s) with phone {}", usersWithPhone.size(), maskPhone(normalizedPhone));

        // Find ANY patient user (active, inactive, or soft-deleted)
        Optional<User> patientUser = usersWithPhone.stream()
                .filter(u -> u.getRole() == UserRole.PATIENT)
                .findFirst();

        if (patientUser.isEmpty()) {
            boolean hasStaffUser = !usersWithPhone.isEmpty();
            if (hasStaffUser) {
                throw new BadRequestException("This phone number is associated with a staff account. Please use email login instead.");
            }
            throw new BadRequestException("No patient account found with this phone number. Please register first.");
        }

        User user = patientUser.get();

        // Reactivate if inactive or soft-deleted
        if (!Boolean.TRUE.equals(user.getIsActive())) {
            user.setIsActive(true);
            log.info("Reactivating inactive patient for phone {}", maskPhone(normalizedPhone));
        }
        if (user.getDeletedAt() != null) {
            user.setDeletedAt(null);
            log.info("Restoring soft-deleted patient for phone {}", maskPhone(normalizedPhone));
        }

        user.setLastLoginAt(Instant.now());
        user.setIsPhoneVerified(true);
        userRepository.save(user);

        // Get patient profile — handle missing gracefully instead of throwing
        Patient patient = patientRepository.findByUserId(user.getId()).orElse(null);
        String firstName = "Patient";
        String lastName = "";
        if (patient != null) {
            if (patient.getDeletedAt() != null) {
                patient.setDeletedAt(null);
                patientRepository.save(patient);
            }
            firstName = patient.getFirstName();
            lastName = patient.getLastName();
        } else {
            log.warn("Patient profile missing for user {}. User can still login.", user.getId());
        }

        String accessToken = tokenProvider.generateAccessToken(user.getId(), user.getEmail(), user.getRole().name());
        String refreshToken = tokenProvider.generateRefreshToken(user.getId());
        saveRefreshToken(user, refreshToken);

        log.info("Patient logged in via OTP: {}", user.getEmail());
        return buildAuthResponse(user, firstName, lastName, accessToken, refreshToken);
    }

    @Transactional
    public AuthResponse refreshToken(String refreshToken) {
        if (!tokenProvider.validateToken(refreshToken)) {
            throw new UnauthorizedException("Invalid refresh token");
        }

        String tokenHash = hashToken(refreshToken);
        RefreshToken storedToken = refreshTokenRepository.findValidByTokenHash(tokenHash, Instant.now())
                .orElseThrow(() -> new UnauthorizedException("Refresh token not found or expired"));

        User user = storedToken.getUser();

        // Revoke old refresh token
        storedToken.setRevokedAt(Instant.now());
        refreshTokenRepository.save(storedToken);

        // Generate new tokens
        String newAccessToken = tokenProvider.generateAccessToken(user.getId(), user.getEmail(), user.getRole().name());
        String newRefreshToken = tokenProvider.generateRefreshToken(user.getId());

        // Store new refresh token
        saveRefreshToken(user, newRefreshToken);

        String firstName = "";
        String lastName = "";

        if (user.getPatient() != null) {
            firstName = user.getPatient().getFirstName();
            lastName = user.getPatient().getLastName();
        }

        return buildAuthResponse(user, firstName, lastName, newAccessToken, newRefreshToken);
    }

    @Transactional
    public void logout(UUID userId) {
        refreshTokenRepository.revokeAllByUserId(userId, Instant.now());
        log.info("User logged out: {}", userId);
    }

    private void saveRefreshToken(User user, String refreshToken) {
        RefreshToken token = RefreshToken.builder()
                .user(user)
                .tokenHash(hashToken(refreshToken))
                .expiresAt(Instant.now().plusMillis(tokenProvider.getRefreshExpiration()))
                .build();

        refreshTokenRepository.save(token);
    }

    private String hashToken(String token) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(token.getBytes());
            return Base64.getEncoder().encodeToString(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("Failed to hash token", e);
        }
    }

    private AuthResponse buildAuthResponse(User user, String firstName, String lastName,
                                           String accessToken, String refreshToken) {
        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .tokenType("Bearer")
                .expiresIn(tokenProvider.getJwtExpiration() / 1000)
                .userId(user.getId())
                .email(user.getEmail())
                .role(user.getRole())
                .firstName(firstName)
                .lastName(lastName)
                .build();
    }

    @Transactional
    public Map<String, String> createTestDoctor() {
        String email = "doctor@test.com";
        String password = "doctor123";
        String phone = "9999999999";

        // Delete existing test doctor if exists
        userRepository.findByEmail(email).ifPresent(existingUser -> {
            doctorRepository.findByUserId(existingUser.getId())
                    .ifPresent(doctorRepository::delete);
            refreshTokenRepository.deleteAllByUserId(existingUser.getId());
            userRepository.delete(existingUser);
        });

        // Get a department (General Medicine)
        Department department = departmentRepository.findAll().stream()
                .filter(d -> "General Medicine".equals(d.getName()))
                .findFirst()
                .orElseGet(() -> departmentRepository.findAll().stream().findFirst()
                        .orElseThrow(() -> new BadRequestException("No departments found. Please seed the database first.")));

        // Create user with properly encoded password
        User user = User.builder()
                .email(email)
                .passwordHash(passwordEncoder.encode(password))
                .phone(phone)
                .role(UserRole.DOCTOR)
                .isActive(true)
                .isEmailVerified(true)
                .build();

        user = userRepository.save(user);

        // Create doctor profile
        Doctor doctor = Doctor.builder()
                .user(user)
                .department(department)
                .firstName("Test")
                .lastName("Doctor")
                .specialization("General Medicine")
                .qualification("MBBS, MD")
                .licenseNumber("TEST-DOC-" + System.currentTimeMillis())
                .yearsOfExperience(10)
                .consultationFee(new java.math.BigDecimal("500.00"))
                .maxPatientsPerDay(30)
                .avgConsultationTimeMinutes(15)
                .isAvailable(true)
                .build();

        doctorRepository.save(doctor);

        log.info("Test doctor created: {}", email);

        Map<String, String> credentials = new HashMap<>();
        credentials.put("email", email);
        credentials.put("password", password);
        credentials.put("message", "Test doctor created successfully. Use these credentials to login.");

        return credentials;
    }

    @Transactional
    public Map<String, String> updateUserPassword(String email, String newPassword) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new BadRequestException("User not found with email: " + email));
        
        // Update password with properly encoded hash
        String encodedPassword = passwordEncoder.encode(newPassword);
        user.setPasswordHash(encodedPassword);
        userRepository.save(user);
        
        log.info("Password updated for user: {} with hash: {}", email, encodedPassword.substring(0, 20) + "...");
        
        Map<String, String> result = new HashMap<>();
        result.put("email", email);
        result.put("role", user.getRole().name());
        result.put("isActive", user.getIsActive().toString());
        result.put("message", "Password updated successfully. You can now login with the new password.");
        return result;
    }

    @Transactional
    public Map<String, Object> resetAllDoctorPasswords(String newPassword) {
        List<User> doctors = userRepository.findAllActiveByRole(UserRole.DOCTOR);
        String encodedPassword = passwordEncoder.encode(newPassword);
        
        List<String> updatedEmails = new java.util.ArrayList<>();
        for (User doctor : doctors) {
            doctor.setPasswordHash(encodedPassword);
            doctor.setIsActive(true);
            userRepository.save(doctor);
            updatedEmails.add(doctor.getEmail());
            log.info("Password reset for doctor: {}", doctor.getEmail());
        }
        
        log.info("Reset passwords for {} doctors with properly encoded BCrypt hash", doctors.size());
        
        Map<String, Object> result = new HashMap<>();
        result.put("doctorsUpdated", doctors.size());
        result.put("password", newPassword);
        result.put("updatedEmails", updatedEmails);
        result.put("message", "All doctor passwords have been reset. They can now login with: " + newPassword);
        return result;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> checkUserExists(String email) {
        Map<String, Object> result = new HashMap<>();
        
        var userOpt = userRepository.findByEmail(email);
        if (userOpt.isEmpty()) {
            result.put("exists", false);
            result.put("message", "User not found");
            return result;
        }
        
        User user = userOpt.get();
        result.put("exists", true);
        result.put("id", user.getId().toString());
        result.put("email", user.getEmail());
        result.put("role", user.getRole().name());
        result.put("isActive", user.getIsActive());
        result.put("isDeleted", user.isDeleted());
        result.put("passwordHashPrefix", user.getPasswordHash().substring(0, 20) + "...");
        
        // Check if doctor profile exists
        if (user.getRole() == UserRole.DOCTOR) {
            var doctorOpt = doctorRepository.findByUserId(user.getId());
            result.put("hasDoctorProfile", doctorOpt.isPresent());
            if (doctorOpt.isPresent()) {
                Doctor doctor = doctorOpt.get();
                result.put("doctorName", doctor.getFirstName() + " " + doctor.getLastName());
                result.put("department", doctor.getDepartment().getName());
            }
        }
        
        // Check if patient profile exists
        if (user.getRole() == UserRole.PATIENT) {
            var patientOpt = patientRepository.findByUserId(user.getId());
            result.put("hasPatientProfile", patientOpt.isPresent());
        }
        
        return result;
    }

    /**
     * Request password reset: send OTP to the staff user's registered phone.
     * Only staff (Doctor, Admin, Lab Technician) can reset password via OTP.
     * Returns success with masked phone even when user not found (avoid enumeration).
     */
    @Transactional
    public Map<String, Object> requestPasswordReset(String email) {
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("message", "If this email is registered for staff access, an OTP has been sent to your registered phone number.");

        var userOpt = userRepository.findActiveByEmail(email);
        if (userOpt.isEmpty()) {
            return result;
        }
        User user = userOpt.get();
        if (user.getRole() == UserRole.PATIENT) {
            return result;
        }
        String phone = user.getPhone();
        if (phone == null || phone.isBlank()) {
            result.put("message", "No phone number registered for this account. Please contact admin.");
            return result;
        }
        try {
            String digitsOnly = phone.replaceAll("[^0-9]", "");
            if (digitsOnly.length() > 10) {
                digitsOnly = digitsOnly.substring(digitsOnly.length() - 10);
            }
            otpService.sendOtp(new SendOtpRequest(digitsOnly));
            String masked = phone.length() > 4
                    ? "****" + phone.substring(phone.length() - 4)
                    : "****";
            result.put("maskedPhone", masked);
            result.put("message", "OTP sent to your registered phone ending with " + masked);
        } catch (Exception e) {
            log.warn("Failed to send reset OTP for email {}: {}", email, e.getMessage());
            result.put("message", "Unable to send OTP. Please try again or contact admin.");
        }
        return result;
    }

    /**
     * Verify OTP for password reset. Returns verification token on success.
     */
    @Transactional
    public Map<String, Object> verifyResetOtp(String email, String otp) {
        User user = userRepository.findActiveByEmail(email)
                .orElseThrow(() -> new BadRequestException("Invalid or expired request. Please start again from Forgot password."));
        if (user.getRole() == UserRole.PATIENT) {
            throw new BadRequestException("Password reset is for staff accounts only. Patients use OTP login.");
        }
        String phone = user.getPhone();
        if (phone == null || phone.isBlank()) {
            throw new BadRequestException("No phone number registered for this account.");
        }
        String digitsOnly = phone.replaceAll("[^0-9]", "");
        if (digitsOnly.length() > 10) {
            digitsOnly = digitsOnly.substring(digitsOnly.length() - 10);
        }
        var verifyResponse = otpService.verifyOtp(new VerifyOtpRequest(digitsOnly, otp));
        if (!verifyResponse.success() || verifyResponse.verificationToken() == null) {
            throw new BadRequestException(verifyResponse.message() != null ? verifyResponse.message() : "Invalid OTP. Please try again.");
        }
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("verificationToken", verifyResponse.verificationToken());
        result.put("message", "Verified. You can now set a new password.");
        return result;
    }

    /**
     * Reset password using the verification token from OTP verification.
     */
    @Transactional
    public Map<String, Object> resetPassword(String email, String verificationToken, String newPassword) {
        User user = userRepository.findActiveByEmail(email)
                .orElseThrow(() -> new BadRequestException("Invalid or expired request. Please start again from Forgot password."));
        if (user.getRole() == UserRole.PATIENT) {
            throw new BadRequestException("Password reset is for staff accounts only.");
        }
        String phone = user.getPhone();
        if (phone == null || phone.isBlank()) {
            throw new BadRequestException("No phone number registered for this account.");
        }
        String digitsOnly = phone.replaceAll("[^0-9]", "");
        if (digitsOnly.length() > 10) {
            digitsOnly = digitsOnly.substring(digitsOnly.length() - 10);
        }
        if (!otpService.validateVerificationToken(verificationToken, digitsOnly)) {
            throw new BadRequestException("Invalid or expired verification. Please complete OTP verification again.");
        }
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        log.info("Password reset completed for user: {}", email);
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("message", "Password reset successfully. You can now sign in with your new password.");
        return result;
    }

    private String normalizePhone(String phone) {
        String digitsOnly = phone.replaceAll("[^0-9]", "");
        if (digitsOnly.startsWith("91") && digitsOnly.length() > 10) {
            digitsOnly = digitsOnly.substring(2);
        }
        if (digitsOnly.startsWith("0")) {
            digitsOnly = digitsOnly.substring(1);
        }
        return digitsOnly;
    }

    private String maskPhone(String phone) {
        if (phone == null || phone.length() < 4) return "****";
        return "******" + phone.substring(phone.length() - 4);
    }
}
