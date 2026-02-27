package com.hospital.api.dto.reassignment;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SendBackRequest {

    @NotNull(message = "Notes are required when sending case back")
    private String notes;
}
