package com.hospital.api.dto.pharmacy;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;
import java.util.UUID;

@Data
public class CreatePharmacyOrderRequest {
    @NotNull
    private UUID patientId;
    @NotNull
    private UUID doctorId;
    private UUID appointmentId;
    private String notes;
    @NotEmpty
    @Valid
    private List<OrderItemInput> items;
}
