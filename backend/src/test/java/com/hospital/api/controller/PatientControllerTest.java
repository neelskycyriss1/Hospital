package com.hospital.api.controller;

import com.hospital.api.dto.common.PageResponse;
import com.hospital.api.dto.patient.PatientDTO;
import com.hospital.api.service.PatientMedicalRecordService;
import com.hospital.api.service.PatientService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.data.domain.Pageable;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = PatientController.class)
@AutoConfigureMockMvc(addFilters = false)
@ActiveProfiles("test")
class PatientControllerTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;

    @MockBean
    private PatientService patientService;

    @MockBean
    private PatientMedicalRecordService medicalRecordService;

    @MockBean
    private com.hospital.api.security.JwtTokenProvider jwtTokenProvider;

    @MockBean
    private com.hospital.api.security.CustomUserDetailsService customUserDetailsService;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    @Test
    @DisplayName("GET /patients/{id} returns 200 (as DOCTOR)")
    @WithMockUser(roles = "DOCTOR")
    void getPatientById_returns200() throws Exception {
        UUID id = UUID.randomUUID();
        PatientDTO dto = PatientDTO.builder()
                .id(id)
                .firstName("Test")
                .lastName("Patient")
                .medicalRecordNumber("MRN001")
                .build();
        when(patientService.getPatientById(id)).thenReturn(dto);

        mockMvc.perform(get("/patients/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.id").value(id.toString()))
                .andExpect(jsonPath("$.data.medicalRecordNumber").value("MRN001"));

        verify(patientService).getPatientById(id);
    }

    @Test
    @DisplayName("GET /patients/mrn/{mrn} returns 200")
    @WithMockUser(roles = "DOCTOR")
    void getPatientByMrn_returns200() throws Exception {
        String mrn = "MRN002";
        PatientDTO dto = PatientDTO.builder().id(UUID.randomUUID()).medicalRecordNumber(mrn).firstName("Jane").build();
        when(patientService.getPatientByMrn(mrn)).thenReturn(dto);

        mockMvc.perform(get("/patients/mrn/{mrn}", mrn))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.medicalRecordNumber").value(mrn));

        verify(patientService).getPatientByMrn(mrn);
    }

    @Test
    @DisplayName("GET /patients returns 200 with page (as DOCTOR)")
    @WithMockUser(roles = "DOCTOR")
    void getAllPatients_returns200() throws Exception {
        PageResponse<PatientDTO> page = PageResponse.<PatientDTO>builder()
                .content(List.of())
                .page(0)
                .size(20)
                .totalElements(0)
                .totalPages(0)
                .first(true)
                .last(true)
                .build();
        when(patientService.getAllPatients(any(Pageable.class))).thenReturn(page);

        mockMvc.perform(get("/patients"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.content").isArray());

        verify(patientService).getAllPatients(any(Pageable.class));
    }

    @Test
    @DisplayName("GET /patients/search returns 200")
    @WithMockUser(roles = "DOCTOR")
    void searchPatients_returns200() throws Exception {
        PageResponse<PatientDTO> page = PageResponse.<PatientDTO>builder()
                .content(List.of())
                .page(0)
                .size(20)
                .totalElements(0)
                .totalPages(0)
                .first(true)
                .last(true)
                .build();
        when(patientService.searchPatients(eq("test"), any(Pageable.class))).thenReturn(page);

        mockMvc.perform(get("/patients/search").param("query", "test"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        verify(patientService).searchPatients(eq("test"), any(Pageable.class));
    }
}
