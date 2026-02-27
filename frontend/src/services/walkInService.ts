import api from './api';
import { Gender } from '../types';

// Request DTOs
export interface WalkInRequest {
  patientId: string;
  departmentId: string;
  chiefComplaintId: string;
  reasonForVisit?: string;
  preferredDoctorId?: string;
  priority?: number;
}

export interface WalkInRegistrationRequest {
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: Gender;
  bloodGroup?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  departmentId: string;
  chiefComplaintId: string;
  reasonForVisit?: string;
  preferredDoctorId?: string;
  priority?: number;
}

// Response DTO
export interface WalkInResponse {
  queueId: string;
  queueNumber: number;
  status: string;
  queueDate: string;
  checkInTime: string;
  estimatedWaitMinutes: number;
  patientsAhead: number;
  patientId: string;
  patientName: string;
  patientMrn: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialization: string;
  departmentId: string;
  departmentName: string;
  chiefComplaintId: string;
  chiefComplaintName: string;
  reasonForVisit?: string;
  isNewPatient: boolean;
  message: string;
}

// Patient lookup response
export interface PatientLookup {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: Gender;
  bloodGroup?: string;
  medicalRecordNumber: string;
}

// API response wrapper
interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// Doctor DTO for walk-in
export interface WalkInDoctor {
  id: string;
  firstName: string;
  lastName: string;
  specialization: string;
  qualification: string;
  departmentId: string;
  departmentName: string;
  consultationFee: number;
  avgConsultationTimeMinutes: number;
  isAvailable: boolean;
  isChief: boolean;
}

export const walkInService = {
  /**
   * Check-in an existing patient as a walk-in
   */
  async checkInExistingPatient(request: WalkInRequest): Promise<WalkInResponse> {
    const response = await api.post<ApiResponse<WalkInResponse>>('/walk-in/check-in', request);
    return response.data.data;
  },

  /**
   * Register a new patient and check them in as a walk-in
   */
  async registerAndCheckIn(request: WalkInRegistrationRequest): Promise<WalkInResponse> {
    const response = await api.post<ApiResponse<WalkInResponse>>('/walk-in/register', request);
    return response.data.data;
  },

  /**
   * Lookup patients by phone number (supports multiple family members/dependents)
   */
  async lookupPatientsByPhone(phone: string): Promise<PatientLookup[]> {
    const response = await api.get<ApiResponse<PatientLookup[]>>('/walk-in/lookup', {
      params: { phone }
    });
    return response.data.data || [];
  },

  /**
   * @deprecated Use lookupPatientsByPhone instead
   */
  async lookupPatientByPhone(phone: string): Promise<PatientLookup | null> {
    const patients = await this.lookupPatientsByPhone(phone);
    return patients.length > 0 ? patients[0] : null;
  },

  /**
   * Get available doctors in a department for walk-in
   */
  async getAvailableDoctors(departmentId: string): Promise<WalkInDoctor[]> {
    const response = await api.get<ApiResponse<WalkInDoctor[]>>(`/walk-in/doctors/${departmentId}`);
    return response.data.data;
  }
};

export default walkInService;
