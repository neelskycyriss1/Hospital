import { useEffect, useState } from 'react';
import { adminService, ActiveTreatmentPlanOverview } from '../../services/adminService';
import PatientProfile from '../doctor/PatientProfile';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import Card from '../../components/common/Card';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function TreatmentPlansOverview() {
  const [plans, setPlans] = useState<ActiveTreatmentPlanOverview[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewProfilePatientId, setViewProfilePatientId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await adminService.getActiveTreatmentPlansOverview();
        setPlans(data);
      } catch (err) {
        console.error(err);
        toast.error('Failed to load treatment plans');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredPlans = plans.filter((p) => {
    if (!searchTerm) return true;
    const q = searchTerm.toLowerCase();
    return (
      p.patientName.toLowerCase().includes(q) ||
      p.planName.toLowerCase().includes(q) ||
      p.doctorName.toLowerCase().includes(q) ||
      p.departmentName.toLowerCase().includes(q) ||
      (p.patientMrn || '').toLowerCase().includes(q)
    );
  });

  if (viewProfilePatientId) {
    return (
      <PatientProfile
        patientIdOverride={viewProfilePatientId}
        embedInTab
        onClose={() => setViewProfilePatientId(null)}
      />
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Patients on Treatment Plans</h1>
      <p className="text-gray-600">
        All active treatment plans and current stage for each patient.
      </p>
      <Card>
        <div className="mb-4">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by patient, plan, doctor, or department..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full md:w-[500px] pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Patient</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Plan</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Doctor / Dept</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Current stage</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Start / Expected end</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredPlans.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                    No active treatment plans.
                  </td>
                </tr>
              ) : (
                filteredPlans.map((row) => (
                  <tr key={row.planId} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900">{row.patientName}</div>
                      <div className="text-xs text-gray-500">MRN: {row.patientMrn}</div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">{row.planName}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {row.doctorName} <span className="text-gray-400">·</span> {row.departmentName}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-indigo-100 text-indigo-800">
                        Stage {row.currentStageIndex ?? '-'} of {row.totalStages}: {row.currentStageName || '-'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {format(new Date(row.startDate), 'MMM d, yyyy')}
                      {row.expectedEndDate && (
                        <> → {format(new Date(row.expectedEndDate), 'MMM d, yyyy')}</>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setViewProfilePatientId(row.patientId)}
                        className="text-blue-600 hover:underline text-sm"
                      >
                        View profile
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}