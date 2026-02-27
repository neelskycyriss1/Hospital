package com.hospital.api.dto.otp;

/**
 * Response record for OTP operations.
 * Contains success status, message, verification token, and patient existence flag.
 */
public record OtpResponse(
    boolean success,
    String message,
    String phoneNumber,
    Integer expiresInSeconds,
    String verificationToken,
    Boolean isExistingPatient
) {
    /**
     * Compact canonical constructor with default values.
     */
    public OtpResponse {
        if (message == null) {
            message = "";
        }
    }
    
    /**
     * Creates a success response for OTP send operation.
     */
    public static OtpResponse sendSuccess(String message, String maskedPhone, int expiresInSeconds) {
        return new OtpResponse(true, message, maskedPhone, expiresInSeconds, null, null);
    }
    
    /**
     * Creates a success response for OTP verify operation for new patient.
     */
    public static OtpResponse verifySuccessNewPatient(String phoneNumber, String verificationToken) {
        return new OtpResponse(
            true, 
            "Phone number verified successfully. Please complete your registration.",
            phoneNumber, 
            null, 
            verificationToken,
            false
        );
    }
    
    /**
     * Creates a success response for OTP verify operation for existing patient.
     */
    public static OtpResponse verifySuccessExistingPatient(String phoneNumber, String verificationToken) {
        return new OtpResponse(
            true, 
            "Phone number verified successfully. Please login to continue.",
            phoneNumber, 
            null, 
            verificationToken,
            true
        );
    }
    
    /**
     * Creates an error response.
     */
    public static OtpResponse error(String message) {
        return new OtpResponse(false, message, null, null, null, null);
    }
    
    /**
     * Builder-like static factory method for flexibility.
     */
    public static Builder builder() {
        return new Builder();
    }
    
    /**
     * Builder class for OtpResponse record.
     */
    public static class Builder {
        private boolean success;
        private String message;
        private String phoneNumber;
        private Integer expiresInSeconds;
        private String verificationToken;
        private Boolean isExistingPatient;
        
        public Builder success(boolean success) {
            this.success = success;
            return this;
        }
        
        public Builder message(String message) {
            this.message = message;
            return this;
        }
        
        public Builder phoneNumber(String phoneNumber) {
            this.phoneNumber = phoneNumber;
            return this;
        }
        
        public Builder expiresInSeconds(Integer expiresInSeconds) {
            this.expiresInSeconds = expiresInSeconds;
            return this;
        }
        
        public Builder verificationToken(String verificationToken) {
            this.verificationToken = verificationToken;
            return this;
        }
        
        public Builder isExistingPatient(Boolean isExistingPatient) {
            this.isExistingPatient = isExistingPatient;
            return this;
        }
        
        public OtpResponse build() {
            return new OtpResponse(success, message, phoneNumber, expiresInSeconds, verificationToken, isExistingPatient);
        }
    }
}
