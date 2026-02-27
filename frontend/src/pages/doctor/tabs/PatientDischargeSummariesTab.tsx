import { useState, useEffect, useCallback } from 'react';
import { format } from 'date-fns';
import {
  CalendarDaysIcon,
  XMarkIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';
import { patientMedicalRecordService } from '../../../services/patientMedicalRecordService';
import { DischargeSummary, CreateDischargeSummaryRequest } from '../../../types';
import Card from '../../../components/common/Card';
import LoadingSpinner from '../../../components/common/LoadingSpinner';
import Badge from '../../../components/common/Badge';

interface Props {
  patientId: string;
  triggerOpenForm?: boolean;
  onFormOpened?: () => void;
}

const DISCHARGE_TYPES = [
  { value: 'REGULAR', label: 'Regular Discharge' },
  { value: 'LAMA', label: 'Left Against Medical Advice (LAMA)' },
  { value: 'TRANSFER', label: 'Transfer to Another Facility' },
  { value: 'EXPIRED', label: 'Expired' },
];

export default function PatientDischargeSummariesTab({ patientId, triggerOpenForm, onFormOpened }: Props) {
  const [summaries, setSummaries] = useState<DischargeSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [formData, setFormData] = useState<CreateDischargeSummaryRequest>({
    patientId,
    admissionDate: '',
    dischargeDate: new Date().toISOString().split('T')[0],
    admissionDiagnosis: '',
    finalDiagnosis: '',
    secondaryDiagnosis: '',
    treatmentGiven: '',
    proceduresPerformed: '',
    investigationSummary: '',
    conditionAtAdmission: '',
    conditionAtDischarge: '',
    dischargeType: 'REGULAR',
    followUpInstructions: '',
    followUpDate: '',
    medicationsOnDischarge: '',
    dietaryInstructions: '',
    activityRestrictions: '',
    warningSigns: '',
    emergencyInstructions: '',
  });

  const fetchSummaries = useCallback(async () => {
    try {
      setLoading(true);
      const data = await patientMedicalRecordService.getPatientDischargeSummaries(patientId);
      setSummaries(data);
    } catch (error) {
      console.error('Error fetching discharge summaries:', error);
    } finally {
      setLoading(false);
    }
  }, [patientId]);

  useEffect(() => {
    fetchSummaries();
  }, [fetchSummaries]);

  useEffect(() => {
    if (triggerOpenForm) {
      setShowForm(true);
      onFormOpened?.();
    }
  }, [triggerOpenForm, onFormOpened]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.admissionDate || !formData.admissionDiagnosis || !formData.finalDiagnosis || !formData.treatmentGiven || !formData.conditionAtDischarge) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      setSaving(true);
      await patientMedicalRecordService.createDischargeSummary(formData);
      await fetchSummaries();
      resetForm();
    } catch (error) {
      console.error('Error creating discharge summary:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleFinalize = async (summaryId: string) => {
    if (!confirm('Are you sure you want to finalize this discharge summary? This action cannot be undone.')) return;
    try {
      await patientMedicalRecordService.finalizeDischargeSummary(summaryId);
      await fetchSummaries();
    } catch (error) {
      console.error('Error finalizing summary:', error);
    }
  };

  const resetForm = () => {
    setShowForm(false);
    setFormData({
      patientId,
      admissionDate: '',
      dischargeDate: new Date().toISOString().split('T')[0],
      admissionDiagnosis: '',
      finalDiagnosis: '',
      secondaryDiagnosis: '',
      treatmentGiven: '',
      proceduresPerformed: '',
      investigationSummary: '',
      conditionAtAdmission: '',
      conditionAtDischarge: '',
      dischargeType: 'REGULAR',
      followUpInstructions: '',
      followUpDate: '',
      medicationsOnDischarge: '',
      dietaryInstructions: '',
      activityRestrictions: '',
      warningSigns: '',
      emergencyInstructions: '',
    });
  };

  return (
    <div className="space-y-4">
      {/* Form */}
      {showForm && (
        <Card className="border-2 border-blue-200">
          <form onSubmit={handleSubmit}>
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-semibold text-gray-900">New Discharge Summary</h4>
              <button type="button" onClick={resetForm} className="text-gray-500 hover:text-gray-700">
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-4">
              {/* Dates & Type */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Admission Date *</label>
                  <input
                    type="date"
                    value={formData.admissionDate}
                    onChange={(e) => setFormData({ ...formData, admissionDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Discharge Date *</label>
                  <input
                    type="date"
                    value={formData.dischargeDate}
                    onChange={(e) => setFormData({ ...formData, dischargeDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Discharge Type</label>
                  <select
                    value={formData.dischargeType}
                    onChange={(e) => setFormData({ ...formData, dischargeType: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    {DISCHARGE_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Diagnosis */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Admission Diagnosis *</label>
                  <textarea
                    value={formData.admissionDiagnosis}
                    onChange={(e) => setFormData({ ...formData, admissionDiagnosis: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    rows={2}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Final Diagnosis *</label>
                  <textarea
                    value={formData.finalDiagnosis}
                    onChange={(e) => setFormData({ ...formData, finalDiagnosis: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    rows={2}
                    required
                  />
                </div>
              </div>

              {/* Treatment */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Treatment Given *</label>
                <textarea
                  value={formData.treatmentGiven}
                  onChange={(e) => setFormData({ ...formData, treatmentGiven: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Procedures Performed</label>
                  <textarea
                    value={formData.proceduresPerformed}
                    onChange={(e) => setFormData({ ...formData, proceduresPerformed: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    rows={2}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Investigation Summary</label>
                  <textarea
                    value={formData.investigationSummary}
                    onChange={(e) => setFormData({ ...formData, investigationSummary: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    rows={2}
                  />
                </div>
              </div>

              {/* Condition */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Condition at Admission</label>
                  <textarea
                    value={formData.conditionAtAdmission}
                    onChange={(e) => setFormData({ ...formData, conditionAtAdmission: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    rows={2}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Condition at Discharge *</label>
                  <textarea
                    value={formData.conditionAtDischarge}
                    onChange={(e) => setFormData({ ...formData, conditionAtDischarge: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    rows={2}
                    required
                  />
                </div>
              </div>

              {/* Follow-up */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Follow-up Date</label>
                  <input
                    type="date"
                    value={formData.followUpDate}
                    onChange={(e) => setFormData({ ...formData, followUpDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Medications on Discharge</label>
                  <textarea
                    value={formData.medicationsOnDischarge}
                    onChange={(e) => setFormData({ ...formData, medicationsOnDischarge: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    rows={2}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Follow-up Instructions</label>
                <textarea
                  value={formData.followUpInstructions}
                  onChange={(e) => setFormData({ ...formData, followUpInstructions: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows={2}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Dietary Instructions</label>
                  <textarea
                    value={formData.dietaryInstructions}
                    onChange={(e) => setFormData({ ...formData, dietaryInstructions: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    rows={2}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Activity Restrictions</label>
                  <textarea
                    value={formData.activityRestrictions}
                    onChange={(e) => setFormData({ ...formData, activityRestrictions: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    rows={2}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Warning Signs (When to Seek Care)</label>
                <textarea
                  value={formData.warningSigns}
                  onChange={(e) => setFormData({ ...formData, warningSigns: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows={2}
                  placeholder="Symptoms that require immediate medical attention..."
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? 'Creating...' : 'Create Summary'}
                </button>
              </div>
            </div>
          </form>
        </Card>
      )}

      {/* Summaries List */}
      {loading ? (
        <div className="flex justify-center py-8">
          <LoadingSpinner />
        </div>
      ) : summaries.length === 0 ? (
        <Card>
          <div className="text-center py-8">
            <CalendarDaysIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No discharge summaries yet</h3>
            <p className="mt-1 text-sm text-gray-500">Create a discharge summary when the patient is ready to leave</p>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {summaries.map((summary) => (
            <Card key={summary.id}>
              <div
                className="flex items-center justify-between cursor-pointer"
                onClick={() => setExpandedId(expandedId === summary.id ? null : summary.id)}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-gray-900">{summary.summaryNumber}</h4>
                    {summary.isFinalized && (
                      <CheckCircleIcon className="h-5 w-5 text-green-500" />
                    )}
                  </div>
                  <p className="text-sm text-gray-500">
                    {format(new Date(summary.admissionDate), 'MMM dd, yyyy')} - {format(new Date(summary.dischargeDate), 'MMM dd, yyyy')}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={summary.isFinalized ? 'success' : 'warning'}>
                    {summary.isFinalized ? 'Finalized' : 'Draft'}
                  </Badge>
                  <Badge variant="info">
                    {DISCHARGE_TYPES.find(t => t.value === summary.dischargeType)?.label || summary.dischargeType}
                  </Badge>
                  {expandedId === summary.id ? (
                    <ChevronUpIcon className="h-5 w-5 text-gray-400" />
                  ) : (
                    <ChevronDownIcon className="h-5 w-5 text-gray-400" />
                  )}
                </div>
              </div>

              {expandedId === summary.id && (
                <div className="mt-4 pt-4 border-t space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h5 className="text-sm font-medium text-gray-700">Admission Diagnosis</h5>
                      <p className="text-sm text-gray-600">{summary.admissionDiagnosis}</p>
                    </div>
                    <div>
                      <h5 className="text-sm font-medium text-gray-700">Final Diagnosis</h5>
                      <p className="text-sm text-gray-600">{summary.finalDiagnosis}</p>
                    </div>
                  </div>

                  <div>
                    <h5 className="text-sm font-medium text-gray-700">Treatment Given</h5>
                    <p className="text-sm text-gray-600">{summary.treatmentGiven}</p>
                  </div>

                  {summary.proceduresPerformed && (
                    <div>
                      <h5 className="text-sm font-medium text-gray-700">Procedures Performed</h5>
                      <p className="text-sm text-gray-600">{summary.proceduresPerformed}</p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    {summary.conditionAtAdmission && (
                      <div>
                        <h5 className="text-sm font-medium text-gray-700">Condition at Admission</h5>
                        <p className="text-sm text-gray-600">{summary.conditionAtAdmission}</p>
                      </div>
                    )}
                    <div>
                      <h5 className="text-sm font-medium text-gray-700">Condition at Discharge</h5>
                      <p className="text-sm text-gray-600">{summary.conditionAtDischarge}</p>
                    </div>
                  </div>

                  {(summary.followUpDate || summary.followUpInstructions) && (
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <h5 className="text-sm font-medium text-blue-800">Follow-up</h5>
                      {summary.followUpDate && (
                        <p className="text-sm text-blue-700">
                          Date: {format(new Date(summary.followUpDate), 'MMM dd, yyyy')}
                        </p>
                      )}
                      {summary.followUpInstructions && (
                        <p className="text-sm text-blue-600">{summary.followUpInstructions}</p>
                      )}
                    </div>
                  )}

                  {summary.medicationsOnDischarge && (
                    <div>
                      <h5 className="text-sm font-medium text-gray-700">Medications on Discharge</h5>
                      <p className="text-sm text-gray-600 whitespace-pre-wrap">{summary.medicationsOnDischarge}</p>
                    </div>
                  )}

                  {summary.warningSigns && (
                    <div className="p-3 bg-red-50 rounded-lg">
                      <h5 className="text-sm font-medium text-red-800">Warning Signs</h5>
                      <p className="text-sm text-red-700">{summary.warningSigns}</p>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-3 border-t">
                    <p className="text-xs text-gray-500">
                      Created by: Dr. {summary.doctorName} • {format(new Date(summary.createdAt), 'MMM dd, yyyy HH:mm')}
                    </p>
                    {!summary.isFinalized && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleFinalize(summary.id);
                        }}
                        className="px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700"
                      >
                        Finalize Summary
                      </button>
                    )}
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
