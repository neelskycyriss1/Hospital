package com.hospital.api.controller;

import com.hospital.api.dto.admin.HospitalSettingsDTO;
import com.hospital.api.service.AdminService;
import com.hospital.api.service.AdminReportService;
import com.hospital.api.service.AdminBulkUploadService;
import com.hospital.api.service.AnalyticsService;
import com.hospital.api.service.FinancialReportService;
import com.hospital.api.service.HospitalSettingsService;
import com.hospital.api.service.CaseReassignmentService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import java.util.List;
import java.util.UUID;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = AdminController.class)
@AutoConfigureMockMvc(addFilters = false)
@ActiveProfiles("test")
class AdminControllerTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;

    @MockBean
    private AdminService adminService;

    @MockBean
    private AdminReportService adminReportService;

    @MockBean
    private AdminBulkUploadService adminBulkUploadService;

    @MockBean
    private AnalyticsService analyticsService;

    @MockBean
    private FinancialReportService financialReportService;

    @MockBean
    private HospitalSettingsService hospitalSettingsService;

    @MockBean
    private CaseReassignmentService caseReassignmentService;

    @MockBean
    private com.hospital.api.security.JwtTokenProvider jwtTokenProvider;

    @MockBean
    private com.hospital.api.security.CustomUserDetailsService customUserDetailsService;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    @Test
    @DisplayName("GET /admin/settings returns 200 and settings list")
    @WithMockUser(roles = "ADMIN")
    void getSettings_returns200() throws Exception {
        HospitalSettingsDTO dto = HospitalSettingsDTO.builder()
                .id(UUID.randomUUID())
                .settingKey("SESSION_TIMEOUT_MINUTES")
                .settingValue("30")
                .category("SECURITY")
                .build();
        when(hospitalSettingsService.getAllSettings()).thenReturn(List.of(dto));

        mockMvc.perform(get("/admin/settings"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].settingKey").value("SESSION_TIMEOUT_MINUTES"));

        verify(hospitalSettingsService).getAllSettings();
    }

    @Test
    @DisplayName("GET /admin/settings/category/{category} returns 200")
    @WithMockUser(roles = "ADMIN")
    void getSettingsByCategory_returns200() throws Exception {
        when(hospitalSettingsService.getSettingsByCategory("SECURITY")).thenReturn(List.of());

        mockMvc.perform(get("/admin/settings/category/{category}", "SECURITY"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        verify(hospitalSettingsService).getSettingsByCategory("SECURITY");
    }
}
