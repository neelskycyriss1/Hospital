import api from './api';
import { ApiResponse, CaseReassignment } from '../types';

// Types
export interface Department {
  id: string;
  name: string;
  description?: string;
  floorNumber?: number;
  isActive: boolean;
}

export interface CreateDepartmentRequest {
  name: string;
  description?: string;
  floorNumber?: number;
}

export interface Doctor {
  id: string;
  userId: string;
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  departmentId: string;
  departmentName: string;
  specialization: string;
  qualification?: string;
  licenseNumber: string;
  yearsOfExperience?: number;
  consultationFee?: number;
  bio?: string;
  isAvailable: boolean;
  maxPatientsPerDay: number;
  avgConsultationTimeMinutes: number;
  isChief: boolean;
}

export interface CreateDoctorRequest {
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  departmentId: string;
  specialization: string;
  qualification?: string;
  licenseNumber: string;
  yearsOfExperience?: number;
  consultationFee?: number;
  bio?: string;
  maxPatientsPerDay?: number;
  avgConsultationTimeMinutes?: number;
  isChief?: boolean;
}

export interface Staff {
  id: string;
  userId: string;
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  role: string;
  employeeId?: string;
  qualification?: string;
  specialization?: string;
  departmentId?: string;
}

export interface CreateStaffRequest {
  email: string;
  password: string;
  phone: string;
  firstName: string;
  lastName: string;
  role: 'LAB_TECHNICIAN' | 'ADMIN';
  employeeId?: string;
  qualification?: string;
  specialization?: string;
  departmentId?: string;
}

export interface Patient {
  id: string;
  userId: string;
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  bloodGroup?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  medicalRecordNumber?: string;
  allergies?: string;
  chronicConditions?: string;
}

export interface ChiefComplaint {
  id: string;
  name: string;
  description?: string;
  category?: string;
  departmentId?: string;
  departmentName?: string;
  isActive: boolean;
  displayOrder: number;
}

export interface CreateChiefComplaintRequest {
  name: string;
  description?: string;
  category?: string;
  departmentId?: string;
  displayOrder?: number;
}

export interface LabTestType {
  id: string;
  code?: string;
  name: string;
  description?: string;
  category?: string;
  normalRange?: string;
  unit?: string;
  price?: number;
  turnaroundHours: number;
  requiresFasting: boolean;
  isActive: boolean;
}

export interface CreateLabTestTypeRequest {
  code?: string;
  name: string;
  description?: string;
  category?: string;
  normalRange?: string;
  unit?: string;
  price?: number;
  turnaroundHours?: number;
  requiresFasting?: boolean;
}

export interface UpdateUserRequest {
  email?: string;
  phone?: string;
  password?: string;
  isActive?: boolean;
}

export type DayOfWeek = 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY';

export interface DoctorAvailability {
  id: string;
  doctorId: string;
  doctorName: string;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  slotDurationMinutes: number;
  isActive: boolean;
}

export interface CreateDoctorAvailabilityRequest {
  doctorId?: string;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  slotDurationMinutes?: number;
}
export interface ReassignPatientRequest {
  patientId: string;
  fromDoctorId: string;
  toDoctorId: string;
  reason?: string;
  moveUpcomingAppointments?: boolean;
}
export const adminService = {
  async getActiveCaseReassignments(): Promise<CaseReassignment[]> {
    const response = await api.get<ApiResponse<CaseReassignment[]>>('/admin/case-reassignments');
    return response.data.data ?? [];
  },
  // Departments
  async reassignPatient(request: ReassignPatientRequest): Promise<void> {
    await api.post<ApiResponse<void>>('/admin/reassign-patient', request);
  },
  async createDepartment(data: CreateDepartmentRequest): Promise<Department> {
    const response = await api.post<ApiResponse<Department>>('/admin/departments', data);
    return response.data.data;
  },

  async updateDepartment(id: string, data: CreateDepartmentRequest): Promise<Department> {
    const response = await api.put<ApiResponse<Department>>(`/admin/departments/${id}`, data);
    return response.data.data;
  },

  async deleteDepartment(id: string): Promise<void> {
    await api.delete(`/admin/departments/${id}`);
  },

  // Doctors
  async createDoctor(data: CreateDoctorRequest): Promise<Doctor> {
    const response = await api.post<ApiResponse<Doctor>>('/admin/doctors', data);
    return response.data.data;
  },

  async updateDoctor(id: string, data: CreateDoctorRequest): Promise<Doctor> {
    const response = await api.put<ApiResponse<Doctor>>(`/admin/doctors/${id}`, data);
    return response.data.data;
  },

  async deleteDoctor(id: string): Promise<void> {
    await api.delete(`/admin/doctors/${id}`);
  },

  async assignChiefDoctor(id: string, isChief: boolean): Promise<Doctor> {
    const response = await api.patch<ApiResponse<Doctor>>(`/admin/doctors/${id}/chief?isChief=${isChief}`);
    return response.data.data;
  },

  // Staff
  async createStaff(data: CreateStaffRequest): Promise<void> {
    await api.post('/admin/staff', data);
  },

  async deleteStaff(userId: string): Promise<void> {
    await api.delete(`/admin/staff/${userId}`);
  },

  // Users
  async updateUser(userId: string, data: UpdateUserRequest): Promise<void> {
    await api.patch(`/admin/users/${userId}`, data);
  },

  async resetPassword(userId: string, password: string): Promise<void> {
    await api.post(`/admin/users/${userId}/reset-password`, { password });
  },

  // Patients
  async getAllPatients(): Promise<Patient[]> {
    const response = await api.get<ApiResponse<Patient[]>>('/admin/patients');
    return response.data.data;
  },

  async deletePatient(id: string): Promise<void> {
    await api.delete(`/admin/patients/${id}`);
  },

  // Chief Complaints
  async getAllChiefComplaints(): Promise<ChiefComplaint[]> {
    const response = await api.get<ApiResponse<ChiefComplaint[]>>('/admin/chief-complaints');
    return response.data.data;
  },

  async createChiefComplaint(data: CreateChiefComplaintRequest): Promise<ChiefComplaint> {
    const response = await api.post<ApiResponse<ChiefComplaint>>('/admin/chief-complaints', data);
    return response.data.data;
  },

  async updateChiefComplaint(id: string, data: CreateChiefComplaintRequest): Promise<ChiefComplaint> {
    const response = await api.put<ApiResponse<ChiefComplaint>>(`/admin/chief-complaints/${id}`, data);
    return response.data.data;
  },

  async deleteChiefComplaint(id: string): Promise<void> {
    await api.delete(`/admin/chief-complaints/${id}`);
  },

  // Lab Test Types
  async getAllLabTestTypes(): Promise<LabTestType[]> {
    const response = await api.get<ApiResponse<LabTestType[]>>('/admin/lab-test-types');
    return response.data.data;
  },

  async createLabTestType(data: CreateLabTestTypeRequest): Promise<LabTestType> {
    const response = await api.post<ApiResponse<LabTestType>>('/admin/lab-test-types', data);
    return response.data.data;
  },

  async updateLabTestType(id: string, data: CreateLabTestTypeRequest): Promise<LabTestType> {
    const response = await api.put<ApiResponse<LabTestType>>(`/admin/lab-test-types/${id}`, data);
    return response.data.data;
  },

  async deleteLabTestType(id: string): Promise<void> {
    await api.delete(`/admin/lab-test-types/${id}`);
  },

  // Doctor Availability
  async getDoctorAvailability(doctorId: string): Promise<DoctorAvailability[]> {
    const response = await api.get<ApiResponse<DoctorAvailability[]>>(`/admin/doctors/${doctorId}/availability`);
    return response.data.data;
  },

  async createDoctorAvailability(doctorId: string, data: CreateDoctorAvailabilityRequest): Promise<DoctorAvailability> {
    const response = await api.post<ApiResponse<DoctorAvailability>>(`/admin/doctors/${doctorId}/availability`, data);
    return response.data.data;
  },

  async updateDoctorAvailability(id: string, data: CreateDoctorAvailabilityRequest): Promise<DoctorAvailability> {
    const response = await api.put<ApiResponse<DoctorAvailability>>(`/admin/availability/${id}`, data);
    return response.data.data;
  },

  async deleteDoctorAvailability(id: string): Promise<void> {
    await api.delete(`/admin/availability/${id}`);
  },

  // Analytics
  async getDashboardAnalytics(): Promise<AnalyticsDashboard> {
    const response = await api.get<ApiResponse<AnalyticsDashboard>>('/admin/analytics/dashboard');
    return response.data.data;
  },

  // Financial Reports
  async getFinancialReport(startDate: string, endDate: string): Promise<FinancialReport> {
    const response = await api.get<ApiResponse<FinancialReport>>(
      `/admin/reports/financial?startDate=${startDate}&endDate=${endDate}`
    );
    return response.data.data;
  },

  // Hospital Settings
  async getAllSettings(): Promise<HospitalSetting[]> {
    const response = await api.get<ApiResponse<HospitalSetting[]>>('/admin/settings');
    return response.data.data;
  },

  async getSettingsByCategory(category: string): Promise<HospitalSetting[]> {
    const response = await api.get<ApiResponse<HospitalSetting[]>>(`/admin/settings/category/${category}`);
    return response.data.data;
  },

  async updateSetting(settingKey: string, settingValue: string): Promise<HospitalSetting> {
    const response = await api.put<ApiResponse<HospitalSetting>>('/admin/settings', { settingKey, settingValue });
    return response.data.data;
  },

  async updateSettings(settings: { settingKey: string; settingValue: string }[]): Promise<HospitalSetting[]> {
    const response = await api.put<ApiResponse<HospitalSetting[]>>('/admin/settings/batch', settings);
    return response.data.data;
  },

  // Treatment Templates
  async getAllTreatmentTemplates(): Promise<TreatmentTemplate[]> {
    const response = await api.get<ApiResponse<TreatmentTemplate[]>>('/admin/treatment-templates');
    return response.data.data;
  },

  async getTreatmentTemplatesByDepartment(departmentId: string): Promise<TreatmentTemplate[]> {
    const response = await api.get<ApiResponse<TreatmentTemplate[]>>(`/admin/treatment-templates/department/${departmentId}`);
    return response.data.data;
  },

  async createTreatmentTemplate(data: CreateTreatmentTemplateRequest): Promise<TreatmentTemplate> {
    const response = await api.post<ApiResponse<TreatmentTemplate>>('/admin/treatment-templates', data);
    return response.data.data;
  },

  async updateTreatmentTemplate(id: string, data: CreateTreatmentTemplateRequest): Promise<TreatmentTemplate> {
    const response = await api.put<ApiResponse<TreatmentTemplate>>(`/admin/treatment-templates/${id}`, data);
    return response.data.data;
  },

  async deleteTreatmentTemplate(id: string): Promise<void> {
    await api.delete(`/admin/treatment-templates/${id}`);
  },

  // Patient Edit
  async updatePatient(id: string, data: UpdatePatientRequest): Promise<Patient> {
    const response = await api.put<ApiResponse<Patient>>(`/admin/patients/${id}`, data);
    return response.data.data;
  },
  async getActiveTreatmentPlansOverview(): Promise<ActiveTreatmentPlanOverview[]> {
    const response = await api.get<ApiResponse<ActiveTreatmentPlanOverview[]>>('/admin/treatment-plans/overview');
    return response.data.data;
  },

  // Patient Reports
  async searchPatients(filters: AdminPatientReportRequest): Promise<Patient[]> {
    const response = await api.post<ApiResponse<Patient[]>>('/admin/patients/report', filters);
    return response.data.data;
  },

  // Bulk Upload
  async bulkUploadPatients(file: File): Promise<BulkUploadResult> {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post<ApiResponse<BulkUploadResult>>('/admin/patients/bulk', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data.data;
  },

  async downloadBulkTemplate(): Promise<void> {
    const response = await api.get('/admin/patients/bulk/template', { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'patient_upload_template.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
  },
};

// Additional Types for Admin Service
export interface AnalyticsDashboard {
  totalPatients: number;
  newPatientsToday: number;
  newPatientsThisWeek: number;
  newPatientsThisMonth: number;
  totalAppointmentsToday: number;
  completedAppointmentsToday: number;
  cancelledAppointmentsToday: number;
  noShowAppointmentsToday: number;
  pendingAppointmentsToday: number;
  totalDoctors: number;
  activeDoctors: number;
  doctorsOnLeave: number;
  totalLabTechnicians: number;
  totalAdminStaff: number;
  totalLabOrdersToday: number;
  completedLabOrdersToday: number;
  pendingLabOrders: number;
  revenueToday: number;
  revenueThisWeek: number;
  revenueThisMonth: number;
  departmentStats: DepartmentStats[];
  appointmentTrend: Record<string, number>;
  revenueTrend: Record<string, number>;
}

export interface DepartmentStats {
  departmentId: string;
  departmentName: string;
  doctorCount: number;
  appointmentsToday: number;
  totalAppointmentsThisMonth: number;
  revenueThisMonth: number;
}

export interface FinancialReport {
  startDate: string;
  endDate: string;
  totalRevenue: number;
  consultationRevenue: number;
  labTestRevenue: number;
  treatmentPlanRevenue: number;
  cashPayments: number;
  cardPayments: number;
  upiPayments: number;
  netBankingPayments: number;
  walletPayments: number;
  completedPayments: number;
  pendingPayments: number;
  refundedPayments: number;
  totalTransactions: number;
  completedTransactions: number;
  pendingTransactions: number;
  refundedTransactions: number;
  departmentRevenue: DepartmentRevenue[];
  doctorRevenue: DoctorRevenue[];
  dailyRevenue: Record<string, number>;
}

export interface DepartmentRevenue {
  departmentId: string;
  departmentName: string;
  totalRevenue: number;
  totalAppointments: number;
  totalLabOrders: number;
}

export interface DoctorRevenue {
  doctorId: string;
  doctorName: string;
  departmentName: string;
  totalRevenue: number;
  totalAppointments: number;
  completedAppointments: number;
}

export interface HospitalSetting {
  id: string;
  settingKey: string;
  settingValue: string;
  settingType: string;
  category: string;
  description?: string;
  isActive: boolean;
}

export interface TreatmentTemplate {
  id: string;
  departmentId: string;
  departmentName: string;
  templateName: string;
  diagnosisPattern?: string;
  treatmentApproach: string;
  treatmentGoals?: string;
  proceduresPlanned?: string;
  estimatedDuration?: string;
  defaultMilestones?: Record<string, unknown>;
  description?: string;
  isActive: boolean;
  createdById?: string;
  createdByName?: string;
  basePrice?: number;
  pricePerSession?: number;
  totalSessions?: number;
}

export interface TreatmentTemplateMilestone {
  milestoneName: string;
  description: string;
  durationDays: number;
}

export interface CreateTreatmentTemplateRequest {
  departmentId: string;
  templateName: string;
  diagnosisPattern?: string;
  treatmentApproach: string;
  treatmentGoals?: string;
  proceduresPlanned?: string;
  estimatedDuration?: string;
  defaultMilestones?: TreatmentTemplateMilestone[];
  description?: string;
  basePrice?: number;
  pricePerSession?: number;
  totalSessions?: number;
}
export interface ActiveTreatmentPlanOverview {
  planId: string;
  planName: string;
  patientId: string;
  patientName: string;
  patientMrn: string;
  doctorId: string;
  doctorName: string;
  departmentName: string;
  currentStageIndex: number | null;
  currentStageName: string;
  totalStages: number;
  status: string;
  startDate: string;
  expectedEndDate: string | null;
}
export interface UpdatePatientRequest {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  bloodGroup?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  allergies?: string;
  chronicConditions?: string;
  email?: string;
  phone?: string;
}

export interface AdminPatientReportRequest {
  activeTreatmentPlanOnly?: boolean;
  labTestTypeId?: string;
  attachmentType?: string;
  search?: string;
  gender?: string;
  departmentId?: string;
  doctorId?: string;
  addressLike?: string;
  chronicConditionsLike?: string;
  treatmentPlanTemplateId?: string;
  currentStageIndex?: number;
  chiefComplaintId?: string;
}

export interface BulkUploadResult {
  totalRows: number;
  successCount: number;
  failedCount: number;
  errors: string[];
}
