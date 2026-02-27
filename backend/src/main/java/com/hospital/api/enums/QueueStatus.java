package com.hospital.api.enums;

public enum QueueStatus {
    WAITING,
    CALLED,
    IN_CONSULTATION,
    SENT_TO_LAB,
    LAB_SAMPLE_COLLECTED,
    LAB_IN_PROGRESS,
    LAB_REPORTS_READY,
    REFERRED_OUT,  // Case referred to another doctor; first doctor's case on hold
    COMPLETED,
    SKIPPED
}
