package com.hospital.api.config;

import jakarta.annotation.PostConstruct;
import lombok.Getter;
import lombok.Setter;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.regex.Pattern;

/**
 * Configuration for the multi-format lab report ingestion service.
 * Externalize paths and behaviour for Local, QA, and Production.
 */
@Component
@ConfigurationProperties(prefix = "app.lab-report-ingestion")
@Getter
@Setter
@Slf4j
public class LabReportIngestionProperties {

    /** When false, the scheduler does not run. */
    private boolean enabled = false;

    /** Polling interval in milliseconds (e.g. 10000 for dev, 300000 for prod). */
    private long intervalMs = 300_000;

    /** Root directory to watch for incoming lab report files. */
    private String inputPath = "";

    /** Directory where successfully processed files are moved (archive). */
    private String archivePath = "";

    /** Directory where unprocessable files are moved for manual review. */
    private String errorPath = "";

    /** Allowed file extensions (e.g. .pdf, .jpg). Case-insensitive. */
    private List<String> allowedExtensions = List.of(".pdf", ".jpg", ".jpeg", ".png", ".tiff");

    /** Regex to extract patient ID from filename; first capturing group = PatientID (e.g. MRN). Example: ([A-Za-z0-9_-]+)_.* */
    private String namingPattern = "([A-Za-z0-9_-]+)_.*";

    /** Minimum age of file in milliseconds before processing (avoids files still being written). */
    private long minFileAgeMs = 2000;

    private Pattern compiledNamingPattern;

    @PostConstruct
    void init() {
        try {
            compiledNamingPattern = Pattern.compile(namingPattern);
        } catch (Exception e) {
            log.warn("Invalid lab-report-ingestion namingPattern '{}', disabling", namingPattern, e);
            enabled = false;
        }
    }

    public Path getInputPathAsPath() {
        return Paths.get(inputPath).toAbsolutePath().normalize();
    }

    public Path getArchivePathAsPath() {
        return Paths.get(archivePath).toAbsolutePath().normalize();
    }

    public Path getErrorPathAsPath() {
        return Paths.get(errorPath).toAbsolutePath().normalize();
    }

    public boolean isExtensionAllowed(String fileName) {
        if (fileName == null || allowedExtensions == null) return false;
        String lower = fileName.toLowerCase();
        return allowedExtensions.stream().anyMatch(ext -> lower.endsWith(ext.toLowerCase()));
    }
}
