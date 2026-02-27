import { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MagnifyingGlassIcon, UserIcon, PhoneIcon, CalendarIcon, XMarkIcon } from '@heroicons/react/24/outline';
import api from '../../services/api';
import { patientMedicalRecordService } from '../../services/patientMedicalRecordService';
import { Patient, PageResponse } from '../../types';
import Card from '../../components/common/Card';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Badge from '../../components/common/Badge';
import TreatmentStageBadge from '../../components/doctor/TreatmentStageBadge';
import PatientProfile from './PatientProfile';
import WalkInRegistration from '../walkin/WalkInRegistration';
import { useRegisterWalkInTab } from '../../context/RegisterWalkInTabContext';

const ALL_PATIENTS_TAB_ID = 'my';   // "My Patients" – assigned to me
const DEPARTMENT_TAB_ID = 'department'; // "All Patients" – all in department
const REGISTER_WALK_IN_TAB_ID = 'register-walk-in';

type PatientTab = { id: string; patientId: string | null; name: string };

export default function PatientList() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [openTabs, setOpenTabs] = useState<PatientTab[]>([
    { id: ALL_PATIENTS_TAB_ID, patientId: null, name: 'My Patients' },
    { id: DEPARTMENT_TAB_ID, patientId: null, name: 'All Patients' },
  ]);
  const [activeTabId, setActiveTabId] = useState<string>(ALL_PATIENTS_TAB_ID);
  const [viewMode, setViewMode] = useState<'my' | 'department'>('my');

  const fetchPatients = useCallback(async () => {
    try {
      setLoading(true);
      if (viewMode === 'department') {
        const response = await api.get('/doctor/patients/department', {
          params: { search: searchTerm || undefined, page, size: 20 }
        });
        const data = response.data.data;
        setPatients(data.content || []);
        setTotalPages(data.totalPages || 0);
        setTotalElements(data.totalElements || 0);
      } else {
        const response: PageResponse<Patient> = await patientMedicalRecordService.getMyPatients(
          searchTerm || undefined,
          page,
          20
        );
        setPatients(response.content);
        setTotalPages(response.totalPages);
        setTotalElements(response.totalElements);
      }
    } catch (error) {
      console.error('Error fetching patients:', error);
    } finally {
      setLoading(false);
    }
  }, [searchTerm, page, viewMode]);

  useEffect(() => {
    if (activeTabId === ALL_PATIENTS_TAB_ID) setViewMode('my');
    else if (activeTabId === DEPARTMENT_TAB_ID) setViewMode('department');
  }, [activeTabId]);

  useEffect(() => {
    const isListTab = activeTabId === ALL_PATIENTS_TAB_ID || activeTabId === DEPARTMENT_TAB_ID;
    if (!isListTab) return;
    const delayDebounceFn = setTimeout(() => {
      fetchPatients();
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [fetchPatients, activeTabId]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setPage(0);
  };

  const openPatientTab = (patient: Patient) => {
    const name = `${patient.firstName} ${patient.lastName}`.trim() || 'Patient';
    const existing = openTabs.find((t) => t.patientId === patient.id);
    if (existing) {
      setActiveTabId(existing.id);
      return;
    }
    const newTab: PatientTab = { id: crypto.randomUUID(), patientId: patient.id, name };
    setOpenTabs((prev) => [...prev, newTab]);
    setActiveTabId(newTab.id);
  };

  const closeTab = (tabId: string) => {
    if (tabId === ALL_PATIENTS_TAB_ID || tabId === DEPARTMENT_TAB_ID) return; // cannot close list tabs
    setOpenTabs((prev) => {
      const next = prev.filter((t) => t.id !== tabId);
      if (activeTabId === tabId) {
        setActiveTabId(ALL_PATIENTS_TAB_ID);
      }
      return next;
    });
  };

  const location = useLocation();
  const navigate = useNavigate();
  const activeTab = openTabs.find((t) => t.id === activeTabId);
  const isAllPatientsTab = activeTabId === ALL_PATIENTS_TAB_ID;
  const isDepartmentTab = activeTabId === DEPARTMENT_TAB_ID;
  const isListTab = isAllPatientsTab || isDepartmentTab;
  const isRegisterWalkInTab = activeTabId === REGISTER_WALK_IN_TAB_ID;
  const registerWalkIn = useRegisterWalkInTab();

  useEffect(() => {
    const state = location.state as { openPatientId?: string; openPatientName?: string } | null;
    if (state?.openPatientId && state?.openPatientName) {
      const existing = openTabs.find((t) => t.patientId === state.openPatientId);
      if (existing) {
        setActiveTabId(existing.id);
      } else {
        const newTab: PatientTab = {
          id: crypto.randomUUID(),
          patientId: state.openPatientId,
          name: state.openPatientName,
        };
        setOpenTabs((prev) => [...prev, newTab]);
        setActiveTabId(newTab.id);
      }
      navigate('/doctor/patients', { replace: true, state: {} });
    }
  }, [location.state]);

  useEffect(() => {
    if (!registerWalkIn) return;
    const path = '/doctor/patients';
    registerWalkIn.registerHandler(path, () => {
      setOpenTabs((prev) => {
        if (prev.some((t) => t.id === REGISTER_WALK_IN_TAB_ID)) return prev;
        return [...prev, { id: REGISTER_WALK_IN_TAB_ID, patientId: null, name: 'Register Walk-In' }];
      });
      setActiveTabId(REGISTER_WALK_IN_TAB_ID);
    });
    return () => registerWalkIn.unregisterHandler(path);
  }, [registerWalkIn]);

  const calculateAge = (dateOfBirth: string) => {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  return (
    <div className="space-y-6">
      {/* Header - when a list tab is active */}
      {isListTab && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {viewMode === 'my' ? 'My Patients' : 'All Patients'}
            </h1>
            <p className="text-gray-600">
              {viewMode === 'my' ? 'View and manage your assigned patients' : 'All patients in your department'}
            </p>
          </div>
          <Badge variant="primary" size="lg">
            {totalElements} {totalElements === 1 ? 'Patient' : 'Patients'}
          </Badge>
        </div>
      )}

      {/* Tabs: "My Patients", "All Patients", Register Walk-In (if any), then one per open patient profile */}
      <div className="flex items-center gap-1 border-b border-gray-200 overflow-x-auto pb-px">
        {openTabs.map((tab) => (
          <div
            key={tab.id}
            role="tab"
            tabIndex={0}
            onClick={() => setActiveTabId(tab.id)}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTabId(tab.id)}
            className={`
              flex items-center gap-2 px-4 py-2.5 rounded-t-lg border border-b-0 cursor-pointer whitespace-nowrap
              ${activeTabId === tab.id ? 'bg-white border-gray-300 text-blue-600 font-medium' : 'bg-gray-50 border-transparent text-gray-600 hover:bg-gray-100'}
            `}
          >
            <span>{tab.name}</span>
            {tab.id !== ALL_PATIENTS_TAB_ID && tab.id !== DEPARTMENT_TAB_ID && (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); closeTab(tab.id); }}
                className="p-0.5 rounded hover:bg-gray-200 text-gray-500 hover:text-gray-700"
                aria-label="Close tab"
              >
                <XMarkIcon className="h-4 w-4" />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Tab content: list (My Patients or All Patients) or patient profile */}
      {isListTab ? (
        <>
          {/* Search - only in My Patients tab */}
          <Card>
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, phone, place (city/address), or illness (allergies/conditions)..."
                value={searchTerm}
                onChange={handleSearch}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </Card>

          {/* Patient list - only in My Patients tab */}
          {loading ? (
            <div className="flex justify-center py-12">
              <LoadingSpinner size="lg" />
            </div>
          ) : patients.length === 0 ? (
            <Card>
              <div className="text-center py-12">
                <UserIcon className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No patients found</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {searchTerm
                    ? 'Try a different search term'
                    : 'Patients will appear here when they book appointments with you'}
                </p>
              </div>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {patients.map((patient) => (
                <Card
                  key={patient.id}
                  className="cursor-pointer hover:shadow-lg transition-shadow duration-200"
                  onClick={() => openPatientTab(patient)}
                >
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                        <UserIcon className="h-6 w-6 text-blue-600" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold text-gray-900 truncate">
                        {patient.firstName} {patient.lastName}
                        <TreatmentStageBadge summary={patient.activeTreatmentStageSummary} />
                      </h3>
                      <p className="text-sm text-gray-500">MRN: {patient.medicalRecordNumber}</p>
                      <div className="mt-3 space-y-2">
                        <div className="flex items-center text-sm text-gray-600">
                          <CalendarIcon className="h-4 w-4 mr-2 text-gray-400" />
                          {calculateAge(patient.dateOfBirth)} years old ({patient.gender})
                        </div>
                        {patient.phone && (
                          <div className="flex items-center text-sm text-gray-600">
                            <PhoneIcon className="h-4 w-4 mr-2 text-gray-400" />
                            {patient.phone}
                          </div>
                        )}
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {patient.bloodGroup && (
                          <Badge variant="info" size="sm">
                            Blood: {patient.bloodGroup}
                          </Badge>
                        )}
                        {patient.allergies && (
                          <Badge variant="warning" size="sm">
                            Has Allergies
                          </Badge>
                        )}
                        {patient.chronicConditions && (
                          <Badge variant="danger" size="sm">
                            Chronic Conditions
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* Pagination - only in My Patients tab */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2">
              <button
                onClick={() => setPage(Math.max(0, page - 1))}
                disabled={page === 0}
                className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Previous
              </button>
              <span className="px-4 py-2 text-gray-700">
                Page {page + 1} of {totalPages}
              </span>
              <button
                onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
                disabled={page >= totalPages - 1}
                className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Next
              </button>
            </div>
          )}
        </>
      ) : isRegisterWalkInTab ? (
        <div className="mt-4">
          <WalkInRegistration />
        </div>
      ) : (
        activeTab?.patientId && (
          <div className="mt-4">
            <PatientProfile
              patientIdOverride={activeTab.patientId}
              embedInTab
              onClose={() => closeTab(activeTab.id)}
            />
          </div>
        )
      )}
    </div>
  );
}
