package com.hospital.api.enums;

/**
 * Lifecycle of a case reassignment (doctor-to-doctor referral).
 */
public enum ReassignmentStatus {
    /** Just referred; patient may not yet be with second doctor. */
    REFERRED,
    /** Patient is with second doctor (consultation started). */
    WITH_SECOND_DOCTOR,
    /** Second doctor completed the case; first doctor's case is auto-closed. */
    COMPLETED_BY_SECOND,
    /** Second doctor sent the case back to first doctor with notes. */
    SENT_BACK,
    /** First doctor closed the case after receiving send-back. */
    CLOSED_BY_FIRST
}
