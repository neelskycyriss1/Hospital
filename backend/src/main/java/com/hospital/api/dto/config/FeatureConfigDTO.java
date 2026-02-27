package com.hospital.api.dto.config;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FeatureConfigDTO {

    private boolean labEnabled;
    private boolean pharmacyEnabled;
    private boolean scratchpadEnabled;
    private boolean lcdDisplayEnabled;
    private boolean infrastructureAutomationEnabled;

    private boolean profileSectionDentalCharting;
    private boolean profileSectionVitalSigns;
    private boolean profileSectionGynicHistory;

    /** Raw map for any other feature keys (e.g. per-branch in future) */
    private Map<String, Boolean> extra;
}
