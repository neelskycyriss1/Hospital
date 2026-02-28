import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { adminService, AdminPatientReportRequest, Patient, TreatmentTemplate } from '../../services/adminService';
import { departmentService } from '../../services/departmentService';
import { chiefComplaintService, ChiefComplaint } from '../../services/chiefComplaintService';
import api from '../../services/api';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { MagnifyingGlassIcon, ArrowDownTrayIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { ApiResponse, Department, Doctor } from '../../types';

const GENDER_OPTIONS = ['All', 'MALE', 'FEMALE', 'OTHER'];

interface MilestoneOption {
  index: number;
  name: string;
}

const emptyFilters: AdminPatientReportRequest = {
  search: '',
  gender: '',
  departmentId: '',
  doctorId: '',
  addressLike: '',
  chronicConditionsLike: '',
  activeTreatmentPlanOnly: false,
  treatmentPlanTemplateId: '',
  currentStageIndex: undefined,
  chiefComplaintId: '',
};

export default function AdminReportsPage() {
  const [filters, setFilters] = useState<AdminPatientReportRequest>({ ...emptyFilters });
  const [results, setResults] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const [departments, setDepartments] = useState<Department[]>([]);
  const [allDoctors, setAllDoctors] = useState<Doctor[]>([]);
  const [treatmentTemplates, setTreatmentTemplates] = useState<TreatmentTemplate[]>([]);
  const [stageOptions, setStageOptions] = useState<MilestoneOption[]>([]);
  const [chiefComplaints, setChiefComplaints] = useState<ChiefComplaint[]>([]);

  useEffect(() => {
    const loadDropdowns = async () => {
      try {
        const [depts, templates] = await Promise.all([
          departmentService.getAllDepartments(),
          adminService.getAllTreatmentTemplates(),
        ]);
        setDepartments(depts);
        setTreatmentTemplates(templates ?? []);
      } catch {
        toast.error('Failed to load filter options');
      }
    };
    loadDropdowns();
  }, []);

  useEffect(() => {
    if (!filters.departmentId) {
      setChiefComplaints([]);
      setAllDoctors([]);
      return;
    }
    api.get<ApiResponse<Doctor[]>>(`/doctors/department/${filters.departmentId}`)
      .then((res) => setAllDoctors(Array.isArray(res.data.data) ? res.data.data : []))
      .catch(() => setAllDoctors([]));
    chiefComplaintService.getByDepartment(filters.departmentId)
      .then(setChiefComplaints)
      .catch(() => setChiefComplaints([]));
  }, [filters.departmentId]);

  useEffect(() => {
    if (!filters.treatmentPlanTemplateId) {
      setStageOptions([]);
      return;
    }
    const selected = treatmentTemplates.find((t) => t.id === filters.treatmentPlanTemplateId);
    if (selected?.defaultMilestones) {
      const milestones = Array.isArray(selected.defaultMilestones)
        ? selected.defaultMilestones
        : [];
      const options: MilestoneOption[] = milestones.map((m: Record<string, unknown>, idx: number) => ({
        index: idx + 1,
        name: (m.milestoneName as string) || (m.name as string) || `Stage ${idx + 1}`,
      }));
      setStageOptions(options);
    } else {
      setStageOptions([]);
    }
  }, [filters.treatmentPlanTemplateId, treatmentTemplates]);

  const filteredDoctors = allDoctors;

  const handleSearch = async () => {
    setLoading(true);
    setSearched(true);
    try {
      const payload: AdminPatientReportRequest = {};
      if (filters.search) payload.search = filters.search;
      if (filters.gender) payload.gender = filters.gender;
      if (filters.departmentId) payload.departmentId = filters.departmentId;
      if (filters.doctorId) payload.doctorId = filters.doctorId;
      if (filters.addressLike) payload.addressLike = filters.addressLike;
      if (filters.chronicConditionsLike) payload.chronicConditionsLike = filters.chronicConditionsLike;
      if (filters.activeTreatmentPlanOnly) payload.activeTreatmentPlanOnly = true;
      if (filters.treatmentPlanTemplateId) payload.treatmentPlanTemplateId = filters.treatmentPlanTemplateId;
      if (filters.currentStageIndex != null) payload.currentStageIndex = filters.currentStageIndex;
      if (filters.chiefComplaintId) payload.chiefComplaintId = filters.chiefComplaintId;

      const data = await adminService.searchPatients(payload);
      setResults(data ?? []);
    } catch {
      toast.error('Failed to search patients');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setFilters({ ...emptyFilters });
    setResults([]);
    setSearched(false);
    setStageOptions([]);
    setChiefComplaints([]);
  };

  const handleDownloadCSV = () => {
    if (results.length === 0) return;

    const headers = ['MRN', 'First Name', 'Last Name', 'Gender', 'Phone', 'Email', 'Date of Birth', 'Address', 'City', 'State', 'Postal Code', 'Blood Group', 'Chronic Conditions'];
    const rows = results.map((p) => [
      p.medicalRecordNumber ?? '',
      p.firstName ?? '',
      p.lastName ?? '',
      p.gender ?? '',
      p.phone ?? '',
      p.email ?? '',
      p.dateOfBirth ?? '',
      p.address ?? '',
      p.city ?? '',
      p.state ?? '',
      p.postalCode ?? '',
      p.bloodGroup ?? '',
      p.chronicConditions ?? '',
    ]);

    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `patient_report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Patient Reports</h1>
        {results.length > 0 && (
          <Button onClick={handleDownloadCSV}>
            <ArrowDownTrayIcon className="h-5 w-5 mr-2 inline" />
            Download CSV ({results.length})
          </Button>
        )}
      </div>

      {/* Filter Panel */}
      <Card title="Search Filters">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Text search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Search (Name, MRN, Phone)</label>
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={filters.search ?? ''}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                placeholder="Name, MRN, or phone..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          {/* Gender */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
            <select
              value={filters.gender ?? ''}
              onChange={(e) => setFilters({ ...filters, gender: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {GENDER_OPTIONS.map((g) => (
                <option key={g} value={g === 'All' ? '' : g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          {/* Department */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
            <select
              value={filters.departmentId ?? ''}
              onChange={(e) => setFilters({
                ...filters,
                departmentId: e.target.value,
                doctorId: '',
                chiefComplaintId: '',
              })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          {/* Doctor (cascading from department) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Doctor {filters.departmentId ? '' : '(select department first)'}
            </label>
            <select
              value={filters.doctorId ?? ''}
              onChange={(e) => setFilters({ ...filters, doctorId: e.target.value })}
              disabled={!filters.departmentId}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100 disabled:text-gray-400"
            >
              <option value="">{filters.departmentId ? 'All Doctors' : 'Select department first'}</option>
              {filteredDoctors.map((d) => (
                <option key={d.id} value={d.id}>
                  Dr. {d.firstName} {d.lastName} — {d.specialization}
                </option>
              ))}
            </select>
          </div>

          {/* Chief Complaint (cascading from department) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Chief Complaint {filters.departmentId ? '' : '(select department first)'}
            </label>
            <select
              value={filters.chiefComplaintId ?? ''}
              onChange={(e) => setFilters({ ...filters, chiefComplaintId: e.target.value })}
              disabled={!filters.departmentId}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100 disabled:text-gray-400"
            >
              <option value="">All Complaints</option>
              {chiefComplaints.map((cc) => (
                <option key={cc.id} value={cc.id}>
                  {cc.name}
                </option>
              ))}
            </select>
          </div>

          {/* Treatment Plan Template */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Treatment Plan</label>
            <select
              value={filters.treatmentPlanTemplateId ?? ''}
              onChange={(e) => setFilters({
                ...filters,
                treatmentPlanTemplateId: e.target.value,
                currentStageIndex: undefined,
              })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Treatment Plans</option>
              {treatmentTemplates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.departmentName} – {t.templateName}
                </option>
              ))}
            </select>
          </div>

          {/* Stage (cascading from treatment plan) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Stage {filters.treatmentPlanTemplateId ? '' : '(select treatment plan first)'}
            </label>
            <select
              value={filters.currentStageIndex ?? ''}
              onChange={(e) => setFilters({
                ...filters,
                currentStageIndex: e.target.value ? Number(e.target.value) : undefined,
              })}
              disabled={!filters.treatmentPlanTemplateId || stageOptions.length === 0}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100 disabled:text-gray-400"
            >
              <option value="">All Stages</option>
              {stageOptions.map((s) => (
                <option key={s.index} value={s.index}>
                  Stage {s.index}: {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* Address */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
            <input
              type="text"
              value={filters.addressLike ?? ''}
              onChange={(e) => setFilters({ ...filters, addressLike: e.target.value })}
              placeholder="Search by address..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {/* Chronic Conditions */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Illness / Chronic Conditions</label>
            <input
              type="text"
              value={filters.chronicConditionsLike ?? ''}
              onChange={(e) => setFilters({ ...filters, chronicConditionsLike: e.target.value })}
              placeholder="e.g. Diabetes, Hypertension..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        {/* Checkbox + Buttons */}
        <div className="flex flex-wrap items-center gap-4 mt-4 pt-4 border-t border-gray-200">
          <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.activeTreatmentPlanOnly ?? false}
              onChange={(e) => setFilters({ ...filters, activeTreatmentPlanOnly: e.target.checked })}
              className="h-4 w-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
            />
            Active treatment plans only
          </label>

          <div className="flex-1" />

          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <XMarkIcon className="h-4 w-4" />
            Clear Filters
          </button>
          <Button onClick={handleSearch} disabled={loading}>
            {loading ? <LoadingSpinner size="sm" /> : (
              <>
                <MagnifyingGlassIcon className="h-5 w-5 mr-1 inline" />
                Search
              </>
            )}
          </Button>
        </div>
      </Card>

      {/* Results Table */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="lg" />
        </div>
      ) : searched ? (
        <Card>
          <div className="flex justify-between items-center mb-4">
            <p className="text-sm text-gray-500">
              {results.length} patient{results.length !== 1 ? 's' : ''} found
            </p>
            {results.length > 0 && (
              <Button variant="outline" onClick={handleDownloadCSV}>
                <ArrowDownTrayIcon className="h-4 w-4 mr-1 inline" />
                CSV
              </Button>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">MRN</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Gender</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">DOB</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Address</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Chronic Conditions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {results.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                      {p.medicalRecordNumber || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {p.firstName} {p.lastName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{p.gender || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{p.phone || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {p.dateOfBirth ? new Date(p.dateOfBirth).toLocaleDateString() : '-'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                      {[p.address, p.city, p.state, p.postalCode].filter(Boolean).join(', ') || '-'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                      {p.chronicConditions || '-'}
                    </td>
                  </tr>
                ))}
                {results.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                      No patients found matching your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
