package com.hospital.api.service;

import com.hospital.api.entity.Patient;
import com.hospital.api.entity.User;
import com.hospital.api.enums.Gender;
import com.hospital.api.enums.UserRole;
import com.hospital.api.repository.PatientRepository;
import com.hospital.api.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class AdminBulkUploadService {

    private final UserRepository userRepository;
    private final PatientRepository patientRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public Map<String, Object> bulkUploadPatients(MultipartFile file) {
        List<String> errors = new ArrayList<>();
        int totalRows = 0;
        int successCount = 0;
        int failedCount = 0;
        Set<String> seenEmails = new HashSet<>();

        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {

            String headerLine = reader.readLine();
            if (headerLine == null) {
                return buildResult(0, 0, 0, List.of("File is empty"));
            }

            String line;
            int lineNumber = 1;
            while ((line = reader.readLine()) != null) {
                lineNumber++;
                totalRows++;

                if (line.isBlank()) {
                    continue;
                }

                try {
                    String[] fields = parseCsvLine(line);
                    if (fields.length < 13) {
                        errors.add("Row " + lineNumber + ": Expected 13 columns, got " + fields.length);
                        failedCount++;
                        continue;
                    }

                    String firstName = fields[0].trim();
                    String lastName = fields[1].trim();
                    String email = fields[2].trim().toLowerCase();
                    String phone = fields[3].trim();
                    String dobStr = fields[4].trim();
                    String genderStr = fields[5].trim().toUpperCase();
                    String bloodGroup = fields[6].trim();
                    String address = fields[7].trim();
                    String city = fields[8].trim();
                    String state = fields[9].trim();
                    String postalCode = fields[10].trim();
                    String emergencyContactName = fields[11].trim();
                    String emergencyContactPhone = fields[12].trim();

                    if (firstName.isEmpty() || lastName.isEmpty() || email.isEmpty() || phone.isEmpty()) {
                        errors.add("Row " + lineNumber + ": firstName, lastName, email, phone are required");
                        failedCount++;
                        continue;
                    }

                    if (seenEmails.contains(email)) {
                        errors.add("Row " + lineNumber + ": Duplicate email in file: " + email);
                        failedCount++;
                        continue;
                    }

                    if (userRepository.existsByEmail(email)) {
                        errors.add("Row " + lineNumber + ": Email already exists: " + email);
                        failedCount++;
                        continue;
                    }

                    LocalDate dob;
                    try {
                        dob = LocalDate.parse(dobStr);
                    } catch (DateTimeParseException e) {
                        errors.add("Row " + lineNumber + ": Invalid date format (expected yyyy-MM-dd): " + dobStr);
                        failedCount++;
                        continue;
                    }

                    Gender gender;
                    try {
                        gender = Gender.valueOf(genderStr);
                    } catch (IllegalArgumentException e) {
                        errors.add("Row " + lineNumber + ": Invalid gender (MALE/FEMALE/OTHER): " + genderStr);
                        failedCount++;
                        continue;
                    }

                    User user = User.builder()
                            .email(email)
                            .passwordHash(passwordEncoder.encode("patient@123"))
                            .phone(phone)
                            .role(UserRole.PATIENT)
                            .isActive(true)
                            .build();
                    user = userRepository.save(user);

                    Patient patient = Patient.builder()
                            .user(user)
                            .firstName("(Walk-in) " + firstName)
                            .lastName(lastName)
                            .dateOfBirth(dob)
                            .gender(gender)
                            .bloodGroup(bloodGroup.isEmpty() ? null : bloodGroup)
                            .address(address.isEmpty() ? null : address)
                            .city(city.isEmpty() ? null : city)
                            .state(state.isEmpty() ? null : state)
                            .postalCode(postalCode.isEmpty() ? null : postalCode)
                            .emergencyContactName(emergencyContactName.isEmpty() ? null : emergencyContactName)
                            .emergencyContactPhone(emergencyContactPhone.isEmpty() ? null : emergencyContactPhone)
                            .build();
                    patientRepository.save(patient);

                    seenEmails.add(email);
                    successCount++;

                } catch (Exception e) {
                    errors.add("Row " + lineNumber + ": " + e.getMessage());
                    failedCount++;
                }
            }

        } catch (Exception e) {
            log.error("Error processing bulk upload file", e);
            errors.add("File processing error: " + e.getMessage());
        }

        log.info("Bulk upload completed: total={}, success={}, failed={}", totalRows, successCount, failedCount);
        return buildResult(totalRows, successCount, failedCount, errors);
    }

    private String[] parseCsvLine(String line) {
        List<String> fields = new ArrayList<>();
        StringBuilder current = new StringBuilder();
        boolean inQuotes = false;

        for (int i = 0; i < line.length(); i++) {
            char c = line.charAt(i);
            if (c == '"') {
                if (inQuotes && i + 1 < line.length() && line.charAt(i + 1) == '"') {
                    current.append('"');
                    i++;
                } else {
                    inQuotes = !inQuotes;
                }
            } else if (c == ',' && !inQuotes) {
                fields.add(current.toString());
                current = new StringBuilder();
            } else {
                current.append(c);
            }
        }
        fields.add(current.toString());

        return fields.toArray(new String[0]);
    }

    private Map<String, Object> buildResult(int totalRows, int successCount, int failedCount, List<String> errors) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalRows", totalRows);
        result.put("successCount", successCount);
        result.put("failedCount", failedCount);
        result.put("errors", errors);
        return result;
    }
}
