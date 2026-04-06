import api from './api';
import {
  ApiResponse, PageResponse,
  Admission, CreateAdmissionRequest, DischargePatientRequest,
  AdmissionCharge, CreateChargeRequest,
  SurgeryRecord, CreateSurgeryRequest, SurgeryStatus,
  AdmissionVitals, RecordVitalsRequest,
  AdmissionMedication, PrescribeMedicationRequest,
  InpatientDashboard, AdmissionStatus,
} from '../types';

export const admissionService = {
  /* ── Admission lifecycle ────────────────────── */

  async admitPatient(data: CreateAdmissionRequest): Promise<Admission> {
    const res = await api.post<ApiResponse<Admission>>('/admissions', data);
    return res.data.data;
  },

  async transferBed(admissionId: string, newBedId: string, transferReason?: string): Promise<Admission> {
    const res = await api.post<ApiResponse<Admission>>(`/admissions/${admissionId}/transfer`, { newBedId, transferReason });
    return res.data.data;
  },

  async dischargePatient(admissionId: string, data: DischargePatientRequest): Promise<Admission> {
    const res = await api.post<ApiResponse<Admission>>(`/admissions/${admissionId}/discharge`, data);
    return res.data.data;
  },

  /* ── Queries ────────────────────────────────── */

  async getAdmission(id: string): Promise<Admission> {
    const res = await api.get<ApiResponse<Admission>>(`/admissions/${id}`);
    return res.data.data;
  },

  async getAllAdmissions(page = 0, size = 20, status?: AdmissionStatus): Promise<PageResponse<Admission>> {
    const params: Record<string, unknown> = { page, size };
    if (status) params.status = status;
    const res = await api.get<ApiResponse<PageResponse<Admission>>>('/admissions', { params });
    return res.data.data;
  },

  async getActiveAdmissions(): Promise<Admission[]> {
    const res = await api.get<ApiResponse<Admission[]>>('/admissions/active');
    return res.data.data;
  },

  async getMyAdmissions(page = 0, size = 20): Promise<PageResponse<Admission>> {
    const res = await api.get<ApiResponse<PageResponse<Admission>>>('/admissions/my', { params: { page, size } });
    return res.data.data;
  },

  async getDoctorActiveAdmissions(): Promise<Admission[]> {
    const res = await api.get<ApiResponse<Admission[]>>('/admissions/doctor/active');
    return res.data.data;
  },

  async getPatientAdmissions(patientId: string): Promise<Admission[]> {
    const res = await api.get<ApiResponse<Admission[]>>(`/admissions/patient/${patientId}`);
    return res.data.data;
  },

  async getDashboard(): Promise<InpatientDashboard> {
    const res = await api.get<ApiResponse<InpatientDashboard>>('/admissions/dashboard');
    return res.data.data;
  },

  /* ── Charges ────────────────────────────────── */

  async addCharge(admissionId: string, data: CreateChargeRequest): Promise<AdmissionCharge> {
    const res = await api.post<ApiResponse<AdmissionCharge>>(`/admissions/${admissionId}/charges`, data);
    return res.data.data;
  },

  async getCharges(admissionId: string): Promise<AdmissionCharge[]> {
    const res = await api.get<ApiResponse<AdmissionCharge[]>>(`/admissions/${admissionId}/charges`);
    return res.data.data;
  },

  /* ── Surgeries ──────────────────────────────── */

  async scheduleSurgery(admissionId: string, data: CreateSurgeryRequest): Promise<SurgeryRecord> {
    const res = await api.post<ApiResponse<SurgeryRecord>>(`/admissions/${admissionId}/surgeries`, data);
    return res.data.data;
  },

  async getSurgeries(admissionId: string): Promise<SurgeryRecord[]> {
    const res = await api.get<ApiResponse<SurgeryRecord[]>>(`/admissions/${admissionId}/surgeries`);
    return res.data.data;
  },

  async updateSurgeryStatus(surgeryId: string, status: SurgeryStatus): Promise<SurgeryRecord> {
    const res = await api.patch<ApiResponse<SurgeryRecord>>(`/admissions/surgeries/${surgeryId}/status`, null, { params: { status } });
    return res.data.data;
  },

  /* ── Vitals ─────────────────────────────────── */

  async recordVitals(admissionId: string, data: RecordVitalsRequest): Promise<AdmissionVitals> {
    const res = await api.post<ApiResponse<AdmissionVitals>>(`/admissions/${admissionId}/vitals`, data);
    return res.data.data;
  },

  async getVitals(admissionId: string): Promise<AdmissionVitals[]> {
    const res = await api.get<ApiResponse<AdmissionVitals[]>>(`/admissions/${admissionId}/vitals`);
    return res.data.data;
  },

  /* ── Medications ────────────────────────────── */

  async prescribeMedication(admissionId: string, data: PrescribeMedicationRequest): Promise<AdmissionMedication> {
    const res = await api.post<ApiResponse<AdmissionMedication>>(`/admissions/${admissionId}/medications`, data);
    return res.data.data;
  },

  async getMedications(admissionId: string): Promise<AdmissionMedication[]> {
    const res = await api.get<ApiResponse<AdmissionMedication[]>>(`/admissions/${admissionId}/medications`);
    return res.data.data;
  },

  async stopMedication(medicationId: string): Promise<void> {
    await api.patch(`/admissions/medications/${medicationId}/stop`);
  },
};
