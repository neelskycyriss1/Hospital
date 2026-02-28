package com.hospital.api.service;

import com.hospital.api.config.LabReportIngestionProperties;
import com.hospital.api.entity.Patient;
import com.hospital.api.entity.PatientAttachment;
import com.hospital.api.repository.PatientAttachmentRepository;
import com.hospital.api.repository.PatientRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.PostConstruct;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import java.util.regex.Matcher;

/**
 * Polls a configured directory for lab report files, parses patient ID from filename,
 * attaches files to patient records, and moves source files to archive or error folder.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class LabReportIngestionService {

    private static final String UPLOAD_DIR = "uploads/patient-files";
    private static final String ATTACHMENT_TYPE_INGESTED = "INGESTED_LAB_REPORT";

    private final LabReportIngestionProperties properties;
    private final PatientRepository patientRepository;
    private final PatientAttachmentRepository patientAttachmentRepository;

    @PostConstruct
    void ensureDirectories() {
        if (!properties.isEnabled()) return;
        if (isBlank(properties.getArchivePath()) || isBlank(properties.getErrorPath())) {
            log.warn("Lab report ingestion enabled but archive-path or error-path is blank; skipping directory creation");
            return;
        }
        try {
            Files.createDirectories(properties.getArchivePathAsPath());
            Files.createDirectories(properties.getErrorPathAsPath());
            log.info("Lab report ingestion: archive and error directories ensured");
        } catch (IOException e) {
            log.warn("Failed to create lab report ingestion directories: {}", e.getMessage());
        }
    }

    @Scheduled(fixedDelayString = "${app.lab-report-ingestion.interval-ms:300000}")
    public void pollAndProcess() {
        if (!properties.isEnabled() || properties.getCompiledNamingPattern() == null) return;
        if (isBlank(properties.getInputPath()) || isBlank(properties.getArchivePath()) || isBlank(properties.getErrorPath())) {
            log.debug("Lab report ingestion: disabled or paths not configured");
            return;
        }
        Path inputDir = properties.getInputPathAsPath();
        if (!Files.isDirectory(inputDir)) {
            log.warn("Lab report ingestion input path is not a directory or does not exist: {}", inputDir);
            return;
        }
        long minAgeMs = properties.getMinFileAgeMs();
        long now = System.currentTimeMillis();
        try (var stream = Files.list(inputDir)) {
            stream.filter(Files::isRegularFile)
                    .filter(p -> properties.isExtensionAllowed(p.getFileName().toString()))
                    .filter(p -> {
                        try {
                            long age = now - Files.getLastModifiedTime(p).toMillis();
                            return age >= minAgeMs;
                        } catch (IOException e) {
                            return false;
                        }
                    })
                    .forEach(this::processOneFile);
        } catch (IOException e) {
            log.error("Error listing lab report input directory: {}", e.getMessage());
        }
    }

    private void processOneFile(Path sourceFile) {
        String fileName = sourceFile.getFileName().toString();
        try {
            processOneFileInternal(sourceFile, fileName);
            moveToArchive(sourceFile);
            log.info("Ingested lab report: {} -> patient attachment", fileName);
        } catch (Exception e) {
            log.warn("Failed to ingest {}: {}; moving to error folder", fileName, e.getMessage());
            moveToError(sourceFile);
        }
    }

    @Transactional(rollbackFor = Exception.class)
    public void processOneFileInternal(Path sourceFile, String fileName) throws IOException {
        Matcher matcher = properties.getCompiledNamingPattern().matcher(fileName);
        if (!matcher.find() || matcher.groupCount() < 1) {
            throw new IllegalArgumentException("Filename does not match pattern; cannot extract patient ID");
        }
        String patientIdStr = matcher.group(1).trim();
        Patient patient = resolvePatient(patientIdStr);
        if (patient == null) {
            throw new IllegalArgumentException("Patient not found for ID: " + patientIdStr);
        }

        Path patientDir = Path.of(UPLOAD_DIR, patient.getId().toString());
        Files.createDirectories(patientDir);
        String storedFileName = "ingested_" + System.currentTimeMillis() + "_" + fileName;
        Path targetPath = patientDir.resolve(storedFileName);
        Files.copy(sourceFile, targetPath, StandardCopyOption.REPLACE_EXISTING);
        long fileSize = Files.size(targetPath);
        String fileType = probeContentType(fileName);

        String filePathStr = targetPath.toString();
        PatientAttachment attachment = PatientAttachment.builder()
                .patient(patient)
                .fileName(storedFileName)
                .originalFileName(fileName)
                .fileType(fileType)
                .fileSize(fileSize)
                .filePath(filePathStr)
                .attachmentType(ATTACHMENT_TYPE_INGESTED)
                .reportDate(java.time.LocalDate.now())
                .build();
        patientAttachmentRepository.save(attachment);
    }

    private Patient resolvePatient(String patientIdStr) {
        Optional<Patient> byUuid = parseUuid(patientIdStr).flatMap(patientRepository::findById);
        if (byUuid.isPresent()) return byUuid.get();
        return patientRepository.findByMedicalRecordNumber(patientIdStr).orElse(null);
    }

    private Optional<UUID> parseUuid(String s) {
        try {
            return Optional.of(UUID.fromString(s));
        } catch (IllegalArgumentException e) {
            return Optional.empty();
        }
    }

    private static String probeContentType(String fileName) {
        String lower = fileName.toLowerCase();
        if (lower.endsWith(".pdf")) return "application/pdf";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".tiff") || lower.endsWith(".tif")) return "image/tiff";
        return "application/octet-stream";
    }

    private void moveToArchive(Path sourceFile) {
        try {
            Path dest = properties.getArchivePathAsPath().resolve(sourceFile.getFileName());
            Files.move(sourceFile, dest, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            log.error("Failed to move file to archive: {}", e.getMessage());
        }
    }

    private void moveToError(Path sourceFile) {
        try {
            Path errorDir = properties.getErrorPathAsPath();
            Files.createDirectories(errorDir);
            Path dest = errorDir.resolve(sourceFile.getFileName());
            Files.move(sourceFile, dest, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            log.error("Failed to move file to error folder: {}", e.getMessage());
        }
    }

    private static boolean isBlank(String s) {
        return s == null || s.isBlank();
    }
}
