import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { walkInService, WalkInRequest, WalkInRegistrationRequest, WalkInResponse, PatientLookup, WalkInDoctor } from '../../services/walkInService';
import { chiefComplaintService, ChiefComplaint } from '../../services/chiefComplaintService';
import { departmentService } from '../../services/departmentService';
import { Department, Gender } from '../../types';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { 
  MagnifyingGlassIcon, 
  UserPlusIcon, 
  CheckCircleIcon,
  ArrowLeftIcon,
  ClockIcon,
  UserGroupIcon
} from '@heroicons/react/24/outline';

type Step = 'lookup' | 'existing-patient' | 'new-patient' | 'success';

export default function WalkInRegistration() {
  // Step management
  const [currentStep, setCurrentStep] = useState<Step>('lookup');
  
  // Loading states
  const [lookupLoading, setLookupLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);
  
  // Phone lookup
  const [phone, setPhone] = useState('');
  const [foundPatients, setFoundPatients] = useState<PatientLookup[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<PatientLookup | null>(null);
  
  // Reference data
  const [departments, setDepartments] = useState<Department[]>([]);
  const [chiefComplaints, setChiefComplaints] = useState<ChiefComplaint[]>([]);
  const [availableDoctors, setAvailableDoctors] = useState<WalkInDoctor[]>([]);
  
  // Form state - common fields
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedChiefComplaint, setSelectedChiefComplaint] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [reasonForVisit, setReasonForVisit] = useState('');
  
  // Form state - vitals (optional, taken at each visit)
  const [vitals, setVitals] = useState({
    weight: '',
    height: '',
    bloodPressureSystolic: '',
    bloodPressureDiastolic: '',
    sugarLevel: '',
    pulseRate: '',
    temperature: '',
  });
  
  // Form state - new patient fields
  const [newPatient, setNewPatient] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: '' as Gender | '',
    bloodGroup: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    emergencyContactName: '',
    emergencyContactPhone: ''
  });
  
  // Success state
  const [walkInResult, setWalkInResult] = useState<WalkInResponse | null>(null);
  
  // Load departments on mount
  useEffect(() => {
    const loadDepartments = async () => {
      try {
        const depts = await departmentService.getAllDepartments();
        setDepartments(depts);
      } catch (error) {
        toast.error('Failed to load departments');
      } finally {
        setDataLoading(false);
      }
    };
    loadDepartments();
  }, []);
  
  // Load chief complaints when department changes
  useEffect(() => {
    if (!selectedDepartment) {
      setChiefComplaints([]);
      setAvailableDoctors([]);
      return;
    }
    
    const loadData = async () => {
      try {
        const [complaints, doctors] = await Promise.all([
          chiefComplaintService.getByDepartment(selectedDepartment),
          walkInService.getAvailableDoctors(selectedDepartment)
        ]);
        setChiefComplaints(complaints);
        setAvailableDoctors(doctors);
        setSelectedChiefComplaint('');
        setSelectedDoctor('');
      } catch (error) {
        toast.error('Failed to load department data');
      }
    };
    loadData();
  }, [selectedDepartment]);
  
  // Phone lookup handler
  const handlePhoneLookup = async () => {
    if (!phone || phone.length < 10) {
      toast.error('Please enter a valid phone number');
      return;
    }
    
    setLookupLoading(true);
    try {
      const patients = await walkInService.lookupPatientsByPhone(phone);
      if (patients.length === 1) {
        // Single patient found - proceed directly
        setFoundPatients(patients);
        setSelectedPatient(patients[0]);
        setCurrentStep('existing-patient');
        toast.success(`Found patient: ${patients[0].firstName} ${patients[0].lastName}`);
      } else if (patients.length > 1) {
        // Multiple patients (family members) - show selection
        setFoundPatients(patients);
        setSelectedPatient(null);
        setCurrentStep('existing-patient');
        toast.success(`Found ${patients.length} patients with this phone number`);
      } else {
        // No patients found, go to new registration
        setNewPatient(prev => ({ ...prev, phone }));
        setCurrentStep('new-patient');
        toast('No existing patient found. Please register.', { icon: 'ℹ️' });
      }
    } catch (error) {
      toast.error('Failed to lookup patient');
    } finally {
      setLookupLoading(false);
    }
  };
  
  // Build vitals string for reason/notes
  const buildFullReason = () => {
    const vitalsStr = [
      vitals.weight && `Weight: ${vitals.weight} kg`,
      vitals.height && `Height: ${vitals.height} cm`,
      (vitals.bloodPressureSystolic || vitals.bloodPressureDiastolic) && `BP: ${vitals.bloodPressureSystolic || '-'}/${vitals.bloodPressureDiastolic || '-'} mmHg`,
      vitals.sugarLevel && `Sugar: ${vitals.sugarLevel} mg/dL`,
      vitals.pulseRate && `Pulse: ${vitals.pulseRate} bpm`,
      vitals.temperature && `Temp: ${vitals.temperature} °F`,
    ].filter(Boolean).join(', ');

    return vitalsStr
      ? `[Vitals: ${vitalsStr}] ${reasonForVisit}`.trim()
      : reasonForVisit;
  };

  // Existing patient check-in
  const handleExistingPatientCheckIn = async () => {
    if (!selectedPatient || !selectedDepartment || !selectedChiefComplaint) {
      toast.error('Please select a patient, department, and chief complaint');
      return;
    }
    
    setSubmitLoading(true);
    try {
      const fullReason = buildFullReason();
      const request: WalkInRequest = {
        patientId: selectedPatient.id,
        departmentId: selectedDepartment,
        chiefComplaintId: selectedChiefComplaint,
        reasonForVisit: fullReason || undefined,
        preferredDoctorId: selectedDoctor || undefined
      };
      
      const result = await walkInService.checkInExistingPatient(request);
      setWalkInResult(result);
      setCurrentStep('success');
      toast.success('Check-in successful!');
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Check-in failed');
    } finally {
      setSubmitLoading(false);
    }
  };
  
  // New patient registration and check-in
  const handleNewPatientRegistration = async () => {
    // Validate required fields
    if (!newPatient.firstName || !newPatient.lastName || !newPatient.email || 
        !newPatient.phone || !newPatient.dateOfBirth || !newPatient.gender) {
      toast.error('Please fill all required fields');
      return;
    }
    
    if (!selectedDepartment || !selectedChiefComplaint) {
      toast.error('Please select department and chief complaint');
      return;
    }
    
    setSubmitLoading(true);
    try {
      const fullReason = buildFullReason();
      const request: WalkInRegistrationRequest = {
        firstName: newPatient.firstName,
        lastName: newPatient.lastName,
        email: newPatient.email,
        phone: newPatient.phone,
        dateOfBirth: newPatient.dateOfBirth,
        gender: newPatient.gender as Gender,
        bloodGroup: newPatient.bloodGroup || undefined,
        address: newPatient.address || undefined,
        city: newPatient.city || undefined,
        state: newPatient.state || undefined,
        postalCode: newPatient.postalCode || undefined,
        emergencyContactName: newPatient.emergencyContactName || undefined,
        emergencyContactPhone: newPatient.emergencyContactPhone || undefined,
        departmentId: selectedDepartment,
        chiefComplaintId: selectedChiefComplaint,
        reasonForVisit: fullReason || undefined,
        preferredDoctorId: selectedDoctor || undefined
      };
      
      const result = await walkInService.registerAndCheckIn(request);
      setWalkInResult(result);
      setCurrentStep('success');
      toast.success('Registration and check-in successful!');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setSubmitLoading(false);
    }
  };
  
  // Reset and start over
  const handleStartOver = () => {
    setCurrentStep('lookup');
    setPhone('');
    setFoundPatients([]);
    setSelectedPatient(null);
    setSelectedDepartment('');
    setSelectedChiefComplaint('');
    setSelectedDoctor('');
    setReasonForVisit('');
    setVitals({
      weight: '',
      height: '',
      bloodPressureSystolic: '',
      bloodPressureDiastolic: '',
      sugarLevel: '',
      pulseRate: '',
      temperature: '',
    });
    setWalkInResult(null);
    setNewPatient({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      dateOfBirth: '',
      gender: '',
      bloodGroup: '',
      address: '',
      city: '',
      state: '',
      postalCode: '',
      emergencyContactName: '',
      emergencyContactPhone: ''
    });
  };
  
  if (dataLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }
  
  // Department and Chief Complaint Selection Component
  const DepartmentSelection = () => (
    <div className="space-y-4 mt-6 border-t pt-6">
      <h3 className="text-lg font-medium text-gray-900">Select Department & Chief Complaint</h3>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Department *</label>
        <select
          value={selectedDepartment}
          onChange={(e) => setSelectedDepartment(e.target.value)}
          className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
        >
          <option value="">Select Department</option>
          {departments.map(dept => (
            <option key={dept.id} value={dept.id}>{dept.name}</option>
          ))}
        </select>
      </div>
      
      {selectedDepartment && (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Chief Complaint *</label>
            <select
              value={selectedChiefComplaint}
              onChange={(e) => setSelectedChiefComplaint(e.target.value)}
              className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
            >
              <option value="">Select Chief Complaint</option>
              {chiefComplaints.map(complaint => (
                <option key={complaint.id} value={complaint.id}>{complaint.name}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Doctor (Optional)</label>
            <select
              value={selectedDoctor}
              onChange={(e) => setSelectedDoctor(e.target.value)}
              className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
            >
              <option value="">Auto-assign based on availability</option>
              {availableDoctors.map(doctor => (
                <option key={doctor.id} value={doctor.id}>
                  Dr. {doctor.firstName} {doctor.lastName} - {doctor.specialization}
                  {doctor.isChief ? ' (Chief)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Vitals (Optional)</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Weight (kg)</label>
                <input
                  type="number"
                  value={vitals.weight}
                  onChange={(e) => setVitals({ ...vitals, weight: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="e.g. 70"
                  step="0.1"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Height (cm)</label>
                <input
                  type="number"
                  value={vitals.height}
                  onChange={(e) => setVitals({ ...vitals, height: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="e.g. 170"
                  step="0.1"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">BP (Systolic)</label>
                <input
                  type="number"
                  value={vitals.bloodPressureSystolic}
                  onChange={(e) => setVitals({ ...vitals, bloodPressureSystolic: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="e.g. 120"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">BP (Diastolic)</label>
                <input
                  type="number"
                  value={vitals.bloodPressureDiastolic}
                  onChange={(e) => setVitals({ ...vitals, bloodPressureDiastolic: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="e.g. 80"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sugar Level (mg/dL)</label>
                <input
                  type="number"
                  value={vitals.sugarLevel}
                  onChange={(e) => setVitals({ ...vitals, sugarLevel: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="e.g. 100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Pulse Rate (bpm)</label>
                <input
                  type="number"
                  value={vitals.pulseRate}
                  onChange={(e) => setVitals({ ...vitals, pulseRate: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="e.g. 72"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Temperature (°F)</label>
                <input
                  type="number"
                  value={vitals.temperature}
                  onChange={(e) => setVitals({ ...vitals, temperature: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="e.g. 98.6"
                  step="0.1"
                />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-blue-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Walk-In Registration</h1>
          <p className="text-gray-600 mt-2">Quick check-in for walk-in patients</p>
        </div>
        
        {/* Step: Phone Lookup */}
        {currentStep === 'lookup' && (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="text-center mb-6">
              <MagnifyingGlassIcon className="h-16 w-16 text-primary-500 mx-auto mb-4" />
              <h2 className="text-xl font-semibold">Enter Phone Number</h2>
              <p className="text-gray-500 mt-1">We'll check if you're already registered</p>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 text-lg py-3"
                  placeholder="Enter 10-digit phone number"
                  maxLength={10}
                />
              </div>
              
              <Button
                onClick={handlePhoneLookup}
                loading={lookupLoading}
                className="w-full py-3"
                disabled={phone.length < 10}
              >
                <MagnifyingGlassIcon className="h-5 w-5 mr-2" />
                Lookup Patient
              </Button>
              
              <div className="text-center">
                <button
                  onClick={() => {
                    setNewPatient(prev => ({ ...prev, phone: '' }));
                    setCurrentStep('new-patient');
                  }}
                  className="text-primary-600 hover:text-primary-700 font-medium text-sm"
                >
                  <UserPlusIcon className="h-4 w-4 inline mr-1" />
                  Register as New Patient
                </button>
              </div>
            </div>
          </div>
        )}
        
        {/* Step: Existing Patient Check-in */}
        {currentStep === 'existing-patient' && foundPatients.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <button
              onClick={() => setCurrentStep('lookup')}
              className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
            >
              <ArrowLeftIcon className="h-4 w-4 mr-1" />
              Back
            </button>
            
            <div className="text-center mb-6">
              <CheckCircleIcon className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h2 className="text-xl font-semibold">Welcome Back!</h2>
              <p className="text-gray-500 mt-1">
                {foundPatients.length === 1 
                  ? 'We found your records' 
                  : `We found ${foundPatients.length} patients with this phone number`}
              </p>
            </div>
            
            {/* Patient Selection (if multiple) */}
            {foundPatients.length > 1 && (
              <div className="mb-6">
                <h3 className="font-medium text-gray-900 mb-3">Select Patient</h3>
                <div className="space-y-2">
                  {foundPatients.map((patient) => (
                    <button
                      key={patient.id}
                      onClick={() => setSelectedPatient(patient)}
                      className={`w-full text-left rounded-lg border p-4 transition-colors ${
                        selectedPatient?.id === patient.id
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-gray-200 hover:border-primary-200 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-medium text-gray-900">{patient.firstName} {patient.lastName}</p>
                          <p className="text-sm text-gray-500">DOB: {patient.dateOfBirth}</p>
                        </div>
                        <span className="text-xs text-gray-400">MRN: {patient.medicalRecordNumber}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
            
            {/* Selected Patient Details (single patient or after selection) */}
            {selectedPatient && (
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <h3 className="font-medium text-gray-900 mb-2">Patient Details</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <p><span className="text-gray-500">Name:</span> {selectedPatient.firstName} {selectedPatient.lastName}</p>
                  <p><span className="text-gray-500">MRN:</span> {selectedPatient.medicalRecordNumber}</p>
                  <p><span className="text-gray-500">Phone:</span> {selectedPatient.phone}</p>
                  <p><span className="text-gray-500">DOB:</span> {selectedPatient.dateOfBirth}</p>
                </div>
              </div>
            )}

            {/* Option to register new family member */}
            <div className="mb-6 text-center">
              <button
                onClick={() => {
                  setNewPatient(prev => ({ ...prev, phone }));
                  setCurrentStep('new-patient');
                }}
                className="text-primary-600 hover:text-primary-700 text-sm font-medium"
              >
                <UserPlusIcon className="h-4 w-4 inline mr-1" />
                Register a new family member with this phone
              </button>
            </div>
            
            <DepartmentSelection />
            
            <Button
              onClick={handleExistingPatientCheckIn}
              loading={submitLoading}
              className="w-full mt-6 py-3"
              disabled={!selectedPatient || !selectedDepartment || !selectedChiefComplaint}
            >
              Check In Now
            </Button>
          </div>
        )}
        
        {/* Step: New Patient Registration */}
        {currentStep === 'new-patient' && (
          <div className="bg-white rounded-xl shadow-lg p-6">
            <button
              onClick={() => setCurrentStep('lookup')}
              className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
            >
              <ArrowLeftIcon className="h-4 w-4 mr-1" />
              Back
            </button>
            
            <div className="text-center mb-6">
              <UserPlusIcon className="h-16 w-16 text-primary-500 mx-auto mb-4" />
              <h2 className="text-xl font-semibold">New Patient Registration</h2>
              <p className="text-gray-500 mt-1">Please fill in your details</p>
            </div>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
                  <input
                    type="text"
                    value={newPatient.firstName}
                    onChange={(e) => setNewPatient(prev => ({ ...prev, firstName: e.target.value }))}
                    className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
                  <input
                    type="text"
                    value={newPatient.lastName}
                    onChange={(e) => setNewPatient(prev => ({ ...prev, lastName: e.target.value }))}
                    className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                    required
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                  <input
                    type="email"
                    value={newPatient.email}
                    onChange={(e) => setNewPatient(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                  <input
                    type="tel"
                    value={newPatient.phone}
                    onChange={(e) => setNewPatient(prev => ({ ...prev, phone: e.target.value.replace(/\D/g, '') }))}
                    className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                    maxLength={10}
                    required
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth *</label>
                  <input
                    type="date"
                    value={newPatient.dateOfBirth}
                    onChange={(e) => setNewPatient(prev => ({ ...prev, dateOfBirth: e.target.value }))}
                    className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Gender *</label>
                  <select
                    value={newPatient.gender}
                    onChange={(e) => setNewPatient(prev => ({ ...prev, gender: e.target.value as Gender }))}
                    className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                    required
                  >
                    <option value="">Select Gender</option>
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Blood Group</label>
                  <select
                    value={newPatient.bloodGroup}
                    onChange={(e) => setNewPatient(prev => ({ ...prev, bloodGroup: e.target.value }))}
                    className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  >
                    <option value="">Select Blood Group</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                  <input
                    type="text"
                    value={newPatient.address}
                    onChange={(e) => setNewPatient(prev => ({ ...prev, address: e.target.value }))}
                    className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Emergency Contact Name</label>
                  <input
                    type="text"
                    value={newPatient.emergencyContactName}
                    onChange={(e) => setNewPatient(prev => ({ ...prev, emergencyContactName: e.target.value }))}
                    className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Emergency Contact Phone</label>
                  <input
                    type="tel"
                    value={newPatient.emergencyContactPhone}
                    onChange={(e) => setNewPatient(prev => ({ ...prev, emergencyContactPhone: e.target.value }))}
                    className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  />
                </div>
              </div>
            </div>
            
            <DepartmentSelection />
            
            <Button
              onClick={handleNewPatientRegistration}
              loading={submitLoading}
              className="w-full mt-6 py-3"
              disabled={!selectedDepartment || !selectedChiefComplaint || !newPatient.firstName || !newPatient.email}
            >
              Register & Check In
            </Button>
          </div>
        )}
        
        {/* Step: Success */}
        {currentStep === 'success' && walkInResult && (
          <div className="bg-white rounded-xl shadow-lg p-6 text-center">
            <CheckCircleIcon className="h-20 w-20 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Check-In Complete!</h2>
            
            <div className="bg-primary-50 rounded-xl p-6 my-6">
              <p className="text-sm text-primary-600 font-medium">Your Queue Number</p>
              <p className="text-6xl font-bold text-primary-700 my-2">{walkInResult.queueNumber}</p>
              <p className="text-primary-600">{walkInResult.departmentName}</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-left bg-gray-50 rounded-lg p-4 mb-6">
              <div className="flex items-center gap-2">
                <UserGroupIcon className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-500">Patients Ahead</p>
                  <p className="font-semibold">{walkInResult.patientsAhead}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <ClockIcon className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-500">Est. Wait Time</p>
                  <p className="font-semibold">{walkInResult.estimatedWaitMinutes} mins</p>
                </div>
              </div>
            </div>
            
            <div className="text-left bg-gray-50 rounded-lg p-4 mb-6">
              <h3 className="font-medium text-gray-900 mb-2">Details</h3>
              <div className="space-y-1 text-sm">
                <p><span className="text-gray-500">Patient:</span> {walkInResult.patientName}</p>
                <p><span className="text-gray-500">MRN:</span> {walkInResult.patientMrn}</p>
                <p><span className="text-gray-500">Doctor:</span> Dr. {walkInResult.doctorName}</p>
                <p><span className="text-gray-500">Complaint:</span> {walkInResult.chiefComplaintName}</p>
                {walkInResult.isNewPatient && (
                  <p className="text-green-600 font-medium mt-2">
                    Welcome! You can use your phone number to login via OTP for future visits.
                  </p>
                )}
              </div>
            </div>
            
            <Button onClick={handleStartOver} className="w-full">
              Register Another Patient
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
