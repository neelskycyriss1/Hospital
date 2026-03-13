import api from './api';
import {
  ApiResponse,
  PageResponse,
  Patient,
  PatientFullProfile,
  PatientNote,
  CreatePatientNoteRequest,
  PatientAttachment,
  Prescription,
  CreatePrescriptionRequest,
  TreatmentPlan,
  UpdateMilestoneRequest,
  CreateTreatmentPlanRequest,
  DischargeSummary,
  CreateDischargeSummaryRequest,
  ExitSummary,
  CreateExitSummaryRequest,
} from '../types';

export const patientMedicalRecordService = {
  // Patient List
  getMyPatients: async (search?: string, page = 0, size = 20): Promise<PageResponse<Patient>> => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    params.append('page', page.toString());
    params.append('size', size.toString());
    const response = await api.get<ApiResponse<PageResponse<Patient>>>(`/doctor/patients?${params}`);
    return response.data.data;
  },

  // 360 Degree Profile
  getPatientFullProfile: async (patientId: string): Promise<PatientFullProfile> => {
    const response = await api.get<ApiResponse<PatientFullProfile>>(`/doctor/patients/${patientId}/full-profile`);
    return response.data.data;
  },

  // Patient Card (drawing/typed content)
  getPatientCard: async (patientId: string): Promise<string | null> => {
    const response = await api.get<ApiResponse<string | null>>(`/doctor/patients/${patientId}/patient-card`);
    return response.data.data ?? null;
  },
  savePatientCard: async (patientId: string, content: string): Promise<void> => {
    await api.put<ApiResponse<void>>(`/doctor/patients/${patientId}/patient-card`, { content });
  },

  // Reassign patient to another doctor (same department) – doctor self-reassign
  reassignPatient: async (payload: { patientId: string; toDoctorId: string; reason?: string; moveUpcomingAppointments?: boolean }): Promise<void> => {
    await api.post<ApiResponse<void>>('/doctor/patients/reassign', payload);
  },

  // Patient Consultation History
  getPatientConsultations: async (
    patientId: string, 
    page = 0, 
    size = 10, 
    filter: 'all' | 'completed' | 'cancelled' = 'all'
  ): Promise<PageResponse<any>> => {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('size', size.toString());
    if (filter !== 'all') params.append('filter', filter);
    const response = await api.get<ApiResponse<PageResponse<any>>>(`/doctor/patients/${patientId}/consultations?${params}`);
    return response.data.data;
  },

  // Patient Notes
  createNote: async (request: CreatePatientNoteRequest): Promise<PatientNote> => {
    const response = await api.post<ApiResponse<PatientNote>>('/doctor/patients/notes', request);
    return response.data.data;
  },

  getPatientNotes: async (patientId: string, page = 0, size = 20): Promise<PageResponse<PatientNote>> => {
    const response = await api.get<ApiResponse<PageResponse<PatientNote>>>(`/doctor/patients/${patientId}/notes?page=${page}&size=${size}`);
    return response.data.data;
  },

  updateNote: async (noteId: string, request: CreatePatientNoteRequest): Promise<PatientNote> => {
    const response = await api.put<ApiResponse<PatientNote>>(`/doctor/patients/notes/${noteId}`, request);
    return response.data.data;
  },

  deleteNote: async (noteId: string): Promise<void> => {
    await api.delete(`/doctor/patients/notes/${noteId}`);
  },

  // Patient Attachments
  uploadAttachment: async (
    patientId: string,
    file: File,
    attachmentType: string,
    title?: string,
    description?: string,
    category?: string,
    reportDate?: string,
    appointmentId?: string
  ): Promise<PatientAttachment> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('attachmentType', attachmentType);
    if (title) formData.append('title', title);
    if (description) formData.append('description', description);
    if (category) formData.append('category', category);
    if (reportDate) formData.append('reportDate', reportDate);
    if (appointmentId) formData.append('appointmentId', appointmentId);

    const response = await api.post<ApiResponse<PatientAttachment>>(
      `/doctor/patients/${patientId}/attachments`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return response.data.data;
  },

  getPatientAttachments: async (patientId: string, page = 0, size = 20): Promise<PageResponse<PatientAttachment>> => {
    const response = await api.get<ApiResponse<PageResponse<PatientAttachment>>>(`/doctor/patients/${patientId}/attachments?page=${page}&size=${size}`);
    return response.data.data;
  },

  getPatientAttachmentsByType: async (patientId: string, type: string): Promise<PatientAttachment[]> => {
    const response = await api.get<ApiResponse<PatientAttachment[]>>(`/doctor/patients/${patientId}/attachments/by-type/${type}`);
    return response.data.data;
  },

  deleteAttachment: async (attachmentId: string): Promise<void> => {
    await api.delete(`/doctor/patients/attachments/${attachmentId}`);
  },

  downloadAttachment: async (attachmentId: string, suggestedFileName?: string): Promise<void> => {
    const response = await api.get(`/doctor/patients/attachments/${attachmentId}/download`, {
      responseType: 'blob',
    });
    const blob = response.data as Blob;
    const contentDisposition = response.headers['content-disposition'];
    let filename = suggestedFileName || 'attachment';
    if (contentDisposition) {
      const match = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/.exec(contentDisposition);
      if (match && match[1]) {
        filename = match[1].replace(/['"]/g, '').trim();
      }
    }
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },

  // Prescriptions
  createPrescription: async (request: CreatePrescriptionRequest): Promise<Prescription> => {
    const response = await api.post<ApiResponse<Prescription>>('/doctor/patients/prescriptions', request);
    return response.data.data;
  },

  getPatientPrescriptions: async (patientId: string, page = 0, size = 20): Promise<PageResponse<Prescription>> => {
    const response = await api.get<ApiResponse<PageResponse<Prescription>>>(`/doctor/patients/${patientId}/prescriptions?page=${page}&size=${size}`);
    return response.data.data;
  },

  getPrescriptionById: async (prescriptionId: string): Promise<Prescription> => {
    const response = await api.get<ApiResponse<Prescription>>(`/doctor/patients/prescriptions/${prescriptionId}`);
    return response.data.data;
  },

  // Treatment Plans
  createTreatmentPlan: async (request: CreateTreatmentPlanRequest): Promise<TreatmentPlan> => {
    const response = await api.post<ApiResponse<TreatmentPlan>>('/doctor/patients/treatment-plans', request);
    return response.data.data;
  },

  createTreatmentPlanFromTemplate: async (
    templateId: string,
    patientId: string,
    appointmentId?: string
  ): Promise<TreatmentPlan> => {
    const params = new URLSearchParams({ templateId, patientId });
    if (appointmentId) params.append('appointmentId', appointmentId);
    const response = await api.post<ApiResponse<TreatmentPlan>>(
      `/doctor/patients/treatment-plans/from-template?${params}`
    );
    return response.data.data;
  },

  getPatientTreatmentPlans: async (patientId: string, page = 0, size = 20): Promise<PageResponse<TreatmentPlan>> => {
    const response = await api.get<ApiResponse<PageResponse<TreatmentPlan>>>(`/doctor/patients/${patientId}/treatment-plans?page=${page}&size=${size}`);
    return response.data.data;
  },

  updateTreatmentPlanStatus: async (planId: string, status: string, progressNotes?: string): Promise<TreatmentPlan> => {
    const params = new URLSearchParams({ status });
    if (progressNotes) params.append('progressNotes', progressNotes);
    const response = await api.patch<ApiResponse<TreatmentPlan>>(`/doctor/patients/treatment-plans/${planId}/status?${params}`);
    return response.data.data;
  },

  // Discharge Summaries
  createDischargeSummary: async (request: CreateDischargeSummaryRequest): Promise<DischargeSummary> => {
    const response = await api.post<ApiResponse<DischargeSummary>>('/doctor/patients/discharge-summaries', request);
    return response.data.data;
  },

  getPatientDischargeSummaries: async (patientId: string): Promise<DischargeSummary[]> => {
    const response = await api.get<ApiResponse<DischargeSummary[]>>(`/doctor/patients/${patientId}/discharge-summaries`);
    return response.data.data;
  },

  finalizeDischargeSummary: async (summaryId: string): Promise<DischargeSummary> => {
    const response = await api.post<ApiResponse<DischargeSummary>>(`/doctor/patients/discharge-summaries/${summaryId}/finalize`);
    return response.data.data;
  },

  // Exit Summaries (Outpatient)
  createExitSummary: async (request: CreateExitSummaryRequest): Promise<ExitSummary> => {
    const response = await api.post<ApiResponse<ExitSummary>>('/doctor/patients/exit-summaries', request);
    return response.data.data;
  },

  getExitSummaryById: async (summaryId: string): Promise<ExitSummary> => {
    const response = await api.get<ApiResponse<ExitSummary>>(`/doctor/patients/exit-summaries/${summaryId}`);
    return response.data.data;
  },

  getPatientExitSummaries: async (patientId: string): Promise<ExitSummary[]> => {
    const response = await api.get<ApiResponse<ExitSummary[]>>(`/doctor/patients/${patientId}/exit-summaries`);
    return response.data.data;
  },
  getTreatmentPlanById: async (planId: string): Promise<TreatmentPlan> => {
    const response = await api.get<ApiResponse<TreatmentPlan>>(`/doctor/patients/treatment-plans/${planId}`);
    return response.data.data;
  },
  
  completeMilestone: async (planId: string, milestoneId: string): Promise<TreatmentPlan> => {
    const response = await api.patch<ApiResponse<TreatmentPlan>>(
      `/doctor/patients/treatment-plans/${planId}/milestones/${milestoneId}/complete`
    );
    return response.data.data;
  },
  
  updateMilestone: async (
    planId: string,
    milestoneId: string,
    request: UpdateMilestoneRequest
  ): Promise<TreatmentPlan> => {
    const response = await api.put<ApiResponse<TreatmentPlan>>(
      `/doctor/patients/treatment-plans/${planId}/milestones/${milestoneId}`,
      request
    );
    return response.data.data;
  },
};

export default patientMedicalRecordService;
