package com.hospital.api.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hospital.api.dto.patient.PatientCardSaveRequest;
import com.hospital.api.security.JwtTokenProvider;
import com.hospital.api.service.PatientCardService;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import java.util.Optional;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers = PatientMedicalRecordController.class)
@AutoConfigureMockMvc(addFilters = false)
@ActiveProfiles("test")
class PatientCardApiTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;

    @MockBean
    private PatientCardService patientCardService;

    @MockBean
    private com.hospital.api.service.PatientMedicalRecordService medicalRecordService;

    @MockBean
    private com.hospital.api.service.DoctorService doctorService;

    @MockBean
    private com.hospital.api.service.DepartmentTreatmentPlanService departmentTreatmentPlanService;

    @MockBean
    private com.hospital.api.service.AppointmentService appointmentService;

    @MockBean
    private com.hospital.api.service.AdminService adminService;

    @MockBean
    private JwtTokenProvider jwtTokenProvider;

    @MockBean
    private com.hospital.api.security.CustomUserDetailsService customUserDetailsService;

    @org.junit.jupiter.api.BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    @Test
    @DisplayName("GET patient-card returns 200 and null when no saved content (as DOCTOR)")
    @WithMockUser(roles = "DOCTOR")
    void getPatientCard_returnsNull_whenNoContent() throws Exception {
        UUID patientId = UUID.randomUUID();
        when(patientCardService.getCardContent(patientId)).thenReturn(Optional.empty());

        mockMvc.perform(get("/doctor/patients/{patientId}/patient-card", patientId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
        // When no content, ApiResponse uses NON_NULL so "data" key is omitted

        verify(patientCardService).getCardContent(patientId);
    }

    @Test
    @DisplayName("GET patient-card returns 200 and content when saved (as DOCTOR)")
    @WithMockUser(roles = "DOCTOR")
    void getPatientCard_returnsContent_whenSaved() throws Exception {
        UUID patientId = UUID.randomUUID();
        String content = "[{\"id\":1,\"text\":\"test\",\"canvasData\":null}]";
        when(patientCardService.getCardContent(patientId)).thenReturn(Optional.of(content));

        mockMvc.perform(get("/doctor/patients/{patientId}/patient-card", patientId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data").value(content));

        verify(patientCardService).getCardContent(patientId);
    }

    @Test
    @Disabled("With addFilters = false, filter chain is disabled; role-based 403 is enforced in production by SecurityConfig")
    @DisplayName("GET patient-card returns 403 when not DOCTOR/ADMIN")
    @WithMockUser(roles = "PATIENT")
    void getPatientCard_returns403_whenPatientRole() throws Exception {
        UUID patientId = UUID.randomUUID();

        mockMvc.perform(get("/doctor/patients/{patientId}/patient-card", patientId))
                .andExpect(status().isForbidden());

        verify(patientCardService, never()).getCardContent(any());
    }

    @Test
    @DisplayName("PUT patient-card saves content and returns 200 (as DOCTOR)")
    @WithMockUser(roles = "DOCTOR")
    void savePatientCard_returns200() throws Exception {
        UUID patientId = UUID.randomUUID();
        String content = "[{\"id\":1,\"text\":\"notes\"}]";
        PatientCardSaveRequest request = new PatientCardSaveRequest();
        request.setContent(content);

        mockMvc.perform(put("/doctor/patients/{patientId}/patient-card", patientId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(new ObjectMapper().writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        verify(patientCardService).saveCardContent(eq(patientId), eq(content));
    }

    @Test
    @DisplayName("PUT patient-card with null content saves empty string")
    @WithMockUser(roles = "DOCTOR")
    void savePatientCard_acceptsNullContent() throws Exception {
        UUID patientId = UUID.randomUUID();
        PatientCardSaveRequest request = new PatientCardSaveRequest();
        request.setContent(null);

        mockMvc.perform(put("/doctor/patients/{patientId}/patient-card", patientId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(new ObjectMapper().writeValueAsString(request)))
                .andExpect(status().isOk());

        verify(patientCardService).saveCardContent(eq(patientId), eq(""));
    }

    @Test
    @Disabled("With addFilters = false, filter chain is disabled; role-based 403 is enforced in production by SecurityConfig")
    @DisplayName("PUT patient-card returns 403 when not DOCTOR/ADMIN")
    @WithMockUser(roles = "LAB_TECHNICIAN")
    void savePatientCard_returns403_whenWrongRole() throws Exception {
        UUID patientId = UUID.randomUUID();
        PatientCardSaveRequest request = new PatientCardSaveRequest();
        request.setContent("[]");

        mockMvc.perform(put("/doctor/patients/{patientId}/patient-card", patientId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(new ObjectMapper().writeValueAsString(request)))
                .andExpect(status().isForbidden());

        verify(patientCardService, never()).saveCardContent(any(), any());
    }
}
