package com.hospital.api.config;

import com.hospital.api.entity.User;
import com.hospital.api.enums.UserRole;
import com.hospital.api.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Initializes data on application startup.
 * This ensures all staff passwords are properly encoded using the application's BCryptPasswordEncoder.
 * 
 * The issue was that the SQL migration scripts use a generic BCrypt hash from the internet,
 * which may not be compatible with the specific BCrypt implementation used by Spring Security.
 * This component fixes that by re-encoding all staff passwords on startup.
 */
@Component
@RequiredArgsConstructor
@Slf4j
@Order(1)
public class DataInitializer implements ApplicationRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    private static final String DEFAULT_PASSWORD = "password123";

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        log.info("=== DataInitializer: Ensuring staff passwords are properly encoded ===");
        
        // Fix doctor passwords
        fixPasswordsForRole(UserRole.DOCTOR);
        
        // Fix admin passwords
        fixPasswordsForRole(UserRole.ADMIN);
        
        // Fix lab technician passwords
        fixPasswordsForRole(UserRole.LAB_TECHNICIAN);
    }
    
    private void fixPasswordsForRole(UserRole role) {
        List<User> users = userRepository.findAllActiveByRole(role);
        
        if (users.isEmpty()) {
            log.info("No {} users found in the database.", role);
            return;
        }

        String properlyEncodedPassword = passwordEncoder.encode(DEFAULT_PASSWORD);
        
        int updated = 0;
        for (User user : users) {
            boolean passwordWorks = false;
            try {
                passwordWorks = passwordEncoder.matches(DEFAULT_PASSWORD, user.getPasswordHash());
            } catch (Exception e) {
                log.warn("Error checking password for {}: {}", user.getEmail(), e.getMessage());
            }
            
            if (!passwordWorks) {
                user.setPasswordHash(properlyEncodedPassword);
                user.setIsActive(true);
                userRepository.save(user);
                updated++;
                log.info("Fixed password for {}: {}", role, user.getEmail());
            }
        }
        
        if (updated > 0) {
            log.info("=== Fixed passwords for {} {} users ===", updated, role);
        } else {
            log.info("=== All {} {} passwords are already correct ===", users.size(), role);
        }
    }
}
