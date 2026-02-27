package com.hospital.api.dto.setup;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SetupStep3Request {

    @NotNull
    @PositiveOrZero(message = "Revisit waiver days must be 0 or more")
    private Integer revisitWaiverDays;

    /** Comma-separated or list of field names to capture: NAME, DOB, PHONE, CHIEF_COMPLAINTS */
    private List<String> registrationFields;
}
