package com.hospital.api.dto.setup;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SetupStep5Request {

    @NotNull
    @Valid
    private List<DepartmentInputDTO> departments;

    @NotNull
    @Valid
    private List<ChiefComplaintInputDTO> chiefComplaints;
}
