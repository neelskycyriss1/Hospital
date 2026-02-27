package com.hospital.api.dto.setup;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SetupStep4Request {

    @NotNull
    @DecimalMin("0")
    private BigDecimal newRegistrationFee;

    @NotNull
    @DecimalMin("0")
    private BigDecimal revisitFee;

    @NotNull
    @DecimalMin("0")
    private BigDecimal emergencyFee;

    @NotNull
    @DecimalMin("0")
    private BigDecimal priorityFee;
}
