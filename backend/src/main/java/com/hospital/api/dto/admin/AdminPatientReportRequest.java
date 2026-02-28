package com.hospital.api.dto.admin;

import com.hospital.api.enums.Gender;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

/**
 * Optional filters for admin patient report (advanced search).
 * All fields are optional; only non-null filters are applied and intersected.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminPatientReportRequest {

    /** When true, restrict to patients who have an active treatment plan. */
    private Boolean activeTreatmentPlanOnly;

    /** Restrict to patients who have a lab order containing this test type (e.g. currently taking). */
    private UUID labTestTypeId;

    /** Restrict to patients who have at least one attachment of this type (e.g. LAB_REPORT, XRAY). */
    private String attachmentType;

    /** Text search on name, MRN, or phone. */
    private String search;

    private Gender gender;

    /** Restrict to patients who have an appointment (or assignment) in this department. */
    private UUID departmentId;

    /** Restrict to patients who have an appointment (or assignment) with this doctor. */
    private UUID doctorId;

    /** LIKE on address (e.g. %street%). */
    private String addressLike;

    /** LIKE on chronic conditions or allergies (illness). */
    private String chronicConditionsLike;

    /** Restrict to patients who have an active treatment plan matching this template (by plan name). */
    private UUID treatmentPlanTemplateId;

    /** When set with treatmentPlanTemplateId, restrict to patients whose current milestone stage equals this (1-based sequenceOrder). */
    private Integer currentStageIndex;

    /** Restrict to patients who have a queue/visit with this chief complaint. */
    private UUID chiefComplaintId;
}
