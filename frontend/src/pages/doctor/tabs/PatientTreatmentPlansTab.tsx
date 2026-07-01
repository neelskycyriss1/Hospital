import { useState, useEffect, useCallback } from 'react';
import { format, addDays } from 'date-fns';
import {
  BeakerIcon,
  XMarkIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  CheckCircleIcon,
  ClockIcon,
  TrashIcon,
  MagnifyingGlassIcon,  
  CalendarIcon,
} from '@heroicons/react/24/outline';
import api from '../../../services/api';
import { doctorService } from '../../../services/doctorService';
import { patientMedicalRecordService } from '../../../services/patientMedicalRecordService';
import { TreatmentPlan, CreateTreatmentPlanRequest, MilestoneRequest, PageResponse, DepartmentTreatmentTemplate, TimeSlot } from '../../../types';
import Card from '../../../components/common/Card';
import LoadingSpinner from '../../../components/common/LoadingSpinner';
import Badge from '../../../components/common/Badge';
import { PencilIcon } from '@heroicons/react/24/outline';
import { TreatmentPlanMilestone, UpdateMilestoneRequest } from '../../../types';
import toast from 'react-hot-toast';
interface Props {
  patientId: string;
  triggerOpenForm?: boolean;
  onFormOpened?: () => void;
}

interface AdminTemplate {
  id: string;
  templateName: string;
  departmentName?: string;
  diagnosisPattern?: string;
  treatmentApproach?: string;
  treatmentGoals?: string;
  proceduresPlanned?: string;
  estimatedDuration?: string;
  defaultMilestones?: Array<{ name: string; description?: string; targetDays?: number }>;
  basePrice?: number;
  pricePerSession?: number;
  totalSessions?: number;
}

const PLAN_STATUSES = ['ACTIVE', 'ON_HOLD', 'COMPLETED', 'CANCELLED'];

export default function PatientTreatmentPlansTab({ patientId, triggerOpenForm, onFormOpened }: Props) {
  const [plans, setPlans] = useState<TreatmentPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingMilestone, setEditingMilestone] = useState<{ planId: string; milestone: TreatmentPlanMilestone } | null>(null);
  const [editMilestoneForm, setEditMilestoneForm] = useState<UpdateMilestoneRequest>({});
  const [formData, setFormData] = useState<CreateTreatmentPlanRequest>({
    patientId,
    planName: '',
    diagnosis: '',
    treatmentGoals: '',
    treatmentApproach: '',
    proceduresPlanned: '',
    estimatedDuration: '',
    startDate: new Date().toISOString().split('T')[0],
    expectedEndDate: '',
    estimatedCost: undefined,
    milestones: [],
  });

  const [adminTemplates, setAdminTemplates] = useState<AdminTemplate[]>([]);
  const [templateSearch, setTemplateSearch] = useState('');
  const [showTemplateSelector, setShowTemplateSelector] = useState(false);
  const [viewingTemplate, setViewingTemplate] = useState<AdminTemplate | null>(null);
  const [loadingTemplates, setLoadingTemplates] = useState(false);

  /** Map backend department template to the shape used by the template selector and form. */
  const mapToAdminTemplate = (t: DepartmentTreatmentTemplate): AdminTemplate => ({
    id: t.id,
    templateName: t.templateName,
    departmentName: t.departmentName,
    diagnosisPattern: t.diagnosisPattern,
    treatmentApproach: t.treatmentApproach ?? '',
    treatmentGoals: t.treatmentGoals,
    proceduresPlanned: t.proceduresPlanned,
    estimatedDuration: t.estimatedDuration,
    defaultMilestones: Array.isArray(t.defaultMilestones)
      ? t.defaultMilestones.map((m) => (typeof m === 'object' && m !== null && 'name' in m
          ? { name: (m as { name: string }).name, description: (m as { description?: string }).description, targetDays: (m as { targetDays?: number }).targetDays }
          : { name: String(m) }))
      : undefined,
  });

  const fetchPlans = useCallback(async () => {
    try {
      setLoading(true);
      const response: PageResponse<TreatmentPlan> = await patientMedicalRecordService.getPatientTreatmentPlans(patientId);
      setPlans(response.content);
    } catch (error) {
      console.error('Error fetching treatment plans:', error);
    } finally {
      setLoading(false);
    }
  }, [patientId]);

  useEffect(() => {
    fetchPlans();
  }, [fetchPlans]);

  /** Load treatment plan templates for the current doctor's department (e.g. ENT). */
  const loadDepartmentTemplates = async () => {
    setLoadingTemplates(true);
    try {
      const doctor = await doctorService.getCurrentDoctor();
      const templates = await doctorService.getDepartmentTreatmentTemplates(doctor.departmentId);
      setAdminTemplates((templates || []).map(mapToAdminTemplate));
    } catch (err) {
      console.error('Failed to load treatment templates:', err);
      setAdminTemplates([]);
    } finally {
      setLoadingTemplates(false);
    }
  };

  useEffect(() => {
    if (triggerOpenForm) {
      setShowTemplateSelector(true);
      loadDepartmentTemplates();
      onFormOpened?.();
    }
  }, [triggerOpenForm, onFormOpened]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.planName || !formData.diagnosis || !formData.treatmentApproach) {
      alert('Please fill in required fields');
      return;
    }

    try {
      setSaving(true);
      await patientMedicalRecordService.createTreatmentPlan(formData);
      await fetchPlans();
      resetForm();
    } catch (error) {
      console.error('Error creating treatment plan:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleStatusUpdate = async (planId: string, newStatus: string) => {
    try {
      await patientMedicalRecordService.updateTreatmentPlanStatus(planId, newStatus);
      await fetchPlans();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const resetForm = () => {
    setShowForm(false);
    setFormData({
      patientId,
      planName: '',
      diagnosis: '',
      treatmentGoals: '',
      treatmentApproach: '',
      proceduresPlanned: '',
      estimatedDuration: '',
      startDate: new Date().toISOString().split('T')[0],
      expectedEndDate: '',
      estimatedCost: undefined,
      milestones: [],
    });
  };

  const applyTemplate = (template: AdminTemplate) => {
    const milestones: MilestoneRequest[] = (template.defaultMilestones || []).map((m, i) => ({
      milestoneName: m.name,
      description: m.description || '',
      targetDate: '',
      sequenceOrder: i + 1,
    }));
    setFormData({
      ...formData,
      planName: template.templateName,
      diagnosis: template.diagnosisPattern || '',
      treatmentGoals: template.treatmentGoals || '',
      treatmentApproach: template.treatmentApproach || '',
      proceduresPlanned: template.proceduresPlanned || '',
      estimatedDuration: template.estimatedDuration || '',
      estimatedCost: template.basePrice || undefined,
      milestones,
    });
    setShowTemplateSelector(false);
    setShowForm(true);
  };

  const startBlankPlan = () => {
    setShowTemplateSelector(false);
    resetForm();
    setShowForm(true);
  };

  const addMilestone = () => {
    setFormData({
      ...formData,
      milestones: [
        ...(formData.milestones || []),
        { milestoneName: '', description: '', targetDate: '', sequenceOrder: (formData.milestones?.length || 0) + 1 },
      ],
    });
  };

  const removeMilestone = (index: number) => {
    setFormData({
      ...formData,
      milestones: formData.milestones?.filter((_, i) => i !== index),
    });
  };

  const updateMilestone = (index: number, field: keyof MilestoneRequest, value: any) => {
    const newMilestones = [...(formData.milestones || [])];
    newMilestones[index] = { ...newMilestones[index], [field]: value };
    setFormData({ ...formData, milestones: newMilestones });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'success';
      case 'ON_HOLD': return 'warning';
      case 'COMPLETED': return 'info';
      case 'CANCELLED': return 'danger';
      default: return 'secondary';
    }
  };

  const getMilestoneStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />;
      case 'IN_PROGRESS':
        return <ClockIcon className="h-5 w-5 text-blue-500" />;
      default:
        return <div className="h-5 w-5 rounded-full border-2 border-gray-300" />;
    }
  };
  const [followUpSuggestion, setFollowUpSuggestion] = useState<{
    date: string; startTime: string; endTime: string; doctorName: string;
  } | null>(null);
  const [followUpLoading, setFollowUpLoading] = useState(false);
  const [followUpBooking, setFollowUpBooking] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [pickerDate, setPickerDate] = useState('');
  const [pickerSlots, setPickerSlots] = useState<TimeSlot[]>([]);
  const [pickerSlotsLoading, setPickerSlotsLoading] = useState(false);
  const [followUpDoctorId, setFollowUpDoctorId] = useState<string | null>(null);

  const handleMarkComplete = async (planId: string, milestoneId: string) => {
    try {
      await patientMedicalRecordService.completeMilestone(planId, milestoneId);
      toast.success('Stage marked complete');
      await fetchPlans();

      // Suggest follow-up appointment
      setFollowUpLoading(true);
      console.log(followUpLoading);
      try {
        const resp = await api.get('/doctor/patients/follow-up/suggest');
        const data = resp.data?.data;
        if (data && data.date) {
          setFollowUpSuggestion(data);
        }
      } catch {
        // silently ignore if suggestion fails
      } finally {
        setFollowUpLoading(false);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to mark stage complete');
    }
  };

  const handleBookFollowUp = async () => {
    if (!followUpSuggestion) return;
    setFollowUpBooking(true);
    try {
      await api.post('/doctor/patients/follow-up/book', {
        patientId,
        date: followUpSuggestion.date,
        startTime: followUpSuggestion.startTime,
        reason: 'Treatment plan follow-up',
      });
      toast.success(`Follow-up booked on ${followUpSuggestion.date} at ${followUpSuggestion.startTime}`);
      setFollowUpSuggestion(null);
    } catch {
      toast.error('Failed to book follow-up');
    } finally {
      setFollowUpBooking(false);
    }
  };

  useEffect(() => {
    if (!followUpSuggestion) {
      setShowDatePicker(false);
      setPickerDate('');
      setPickerSlots([]);
      setFollowUpDoctorId(null);
    }
  }, [followUpSuggestion]);

  useEffect(() => {
    if (!showDatePicker) return;
    if (!followUpDoctorId) {
      doctorService.getCurrentDoctor().then((d) => {
        setFollowUpDoctorId(d.id);
      });
    }
  }, [showDatePicker, followUpDoctorId]);

  useEffect(() => {
    if (!pickerDate || !followUpDoctorId) {
      setPickerSlots([]);
      return;
    }
    setPickerSlotsLoading(true);
    doctorService
      .getAvailableSlots(followUpDoctorId, pickerDate)
      .then(setPickerSlots)
      .catch(() => {
        toast.error('Failed to load slots');
        setPickerSlots([]);
      })
      .finally(() => setPickerSlotsLoading(false));
  }, [pickerDate, followUpDoctorId]);

  const handlePickSlot = (slot: TimeSlot) => {
    if (!followUpSuggestion) return;
    setFollowUpSuggestion({
      date: pickerDate,
      startTime: slot.startTime,
      endTime: slot.endTime,
      doctorName: followUpSuggestion.doctorName,
    });
    setShowDatePicker(false);
    setPickerDate('');
    setPickerSlots([]);
  };

  const handleSaveEditMilestone = async () => {
    if (!editingMilestone) return;
    try {
      await patientMedicalRecordService.updateMilestone(
        editingMilestone.planId,
        editingMilestone.milestone.id,
        editMilestoneForm
      );
      toast.success('Stage updated');
      setEditingMilestone(null);
      setEditMilestoneForm({});
      await fetchPlans();
    } catch (err) {
      console.error(err);
      toast.error('Failed to update stage');
    }
  };

  const openEditMilestone = (planId: string, milestone: TreatmentPlanMilestone) => {
    setEditingMilestone({ planId, milestone });
    setEditMilestoneForm({
      milestoneName: milestone.milestoneName,
      description: milestone.description ?? '',
      targetDate: milestone.targetDate ?? '',
      notes: milestone.notes ?? '',
    });
  };
// Helper: current stage index and name from milestones (sorted by sequenceOrder)
  return (
    <div className="space-y-4">
      {/* Template Selector */}
      {showTemplateSelector && (
        <Card className="border-2 border-blue-200">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-semibold text-gray-900">Choose a Template or Start from Scratch</h4>
            <button type="button" onClick={() => setShowTemplateSelector(false)} className="text-gray-500 hover:text-gray-700">
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>
          <div className="relative mb-4">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search templates..."
              value={templateSearch}
              onChange={(e) => setTemplateSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          {loadingTemplates ? (
            <div className="flex justify-center py-8"><LoadingSpinner /></div>
          ) : (
            <>
              {adminTemplates.length === 0 ? (
                <p className="text-sm text-gray-500 py-4 text-center">
                  No treatment plan templates are configured for your department. Use &quot;Create from scratch&quot; below or ask admin to add templates (e.g. Chronic Sinusitis for ENT).
                </p>
              ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
              {adminTemplates
                .filter((t) => {
                  if (!templateSearch.trim()) return true;
                  const q = templateSearch.toLowerCase().trim();
                  return (
                    t.templateName.toLowerCase().includes(q) ||
                    (t.departmentName || '').toLowerCase().includes(q) ||
                    (t.diagnosisPattern || '').toLowerCase().includes(q) ||
                    (t.treatmentApproach || '').toLowerCase().includes(q) ||
                    (t.treatmentGoals || '').toLowerCase().includes(q)
                  );
                })
                .map((t) => (
                  <div
                    key={t.id}
                    className="p-4 border rounded-xl hover:border-blue-400 hover:bg-blue-50 cursor-pointer transition-all group"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1" onClick={() => setViewingTemplate(t)}>
                        <h5 className="font-medium text-gray-900 group-hover:text-blue-700">{t.templateName}</h5>
                        {t.departmentName && <p className="text-xs text-gray-500">{t.departmentName}</p>}
                        {t.diagnosisPattern && <p className="text-sm text-gray-600 mt-1 line-clamp-2">{t.diagnosisPattern}</p>}
                        {t.defaultMilestones && t.defaultMilestones.length > 0 && (
                          <p className="text-xs text-gray-500 mt-1">{t.defaultMilestones.length} stages</p>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => applyTemplate(t)}
                      className="mt-2 w-full text-center py-1.5 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                    >
                      Use this template
                    </button>
                  </div>
                ))}
            </div>
              )}
              {adminTemplates.length > 0 && adminTemplates.filter((t) => {
                if (!templateSearch.trim()) return true;
                const q = templateSearch.toLowerCase().trim();
                return t.templateName.toLowerCase().includes(q) || (t.departmentName || '').toLowerCase().includes(q) || (t.diagnosisPattern || '').toLowerCase().includes(q) || (t.treatmentApproach || '').toLowerCase().includes(q) || (t.treatmentGoals || '').toLowerCase().includes(q);
              }).length === 0 && (
                <p className="text-sm text-gray-500 py-2 text-center">No templates match &quot;{templateSearch.trim()}&quot;. Try another search or create from scratch.</p>
              )}
            </>
          )}
          <div className="border-t pt-3">
            <button
              onClick={startBlankPlan}
              className="w-full py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              + Create from scratch (blank plan)
            </button>
          </div>
        </Card>
      )}

      {/* Form */}
      {showForm && (
        <Card className="border-2 border-blue-200">
          <form onSubmit={handleSubmit}>
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-semibold text-gray-900">New Treatment Plan</h4>
              <button type="button" onClick={resetForm} className="text-gray-500 hover:text-gray-700">
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Plan Name *</label>
                  <input
                    type="text"
                    value={formData.planName}
                    onChange={(e) => setFormData({ ...formData, planName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Diabetes Management Plan"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Estimated Duration</label>
                  <input
                    type="text"
                    value={formData.estimatedDuration}
                    onChange={(e) => setFormData({ ...formData, estimatedDuration: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., 6 months"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Diagnosis *</label>
                <textarea
                  value={formData.diagnosis}
                  onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows={2}
                  placeholder="Patient's diagnosis..."
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Treatment Goals</label>
                <textarea
                  value={formData.treatmentGoals}
                  onChange={(e) => setFormData({ ...formData, treatmentGoals: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows={2}
                  placeholder="What we want to achieve..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Treatment Approach *</label>
                <textarea
                  value={formData.treatmentApproach}
                  onChange={(e) => setFormData({ ...formData, treatmentApproach: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  placeholder="How we will treat the patient..."
                  required
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Expected End Date</label>
                  <input
                    type="date"
                    value={formData.expectedEndDate}
                    onChange={(e) => setFormData({ ...formData, expectedEndDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Estimated Cost</label>
                  <input
                    type="number"
                    value={formData.estimatedCost || ''}
                    onChange={(e) => setFormData({ ...formData, estimatedCost: parseFloat(e.target.value) || undefined })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="0.00"
                  />
                </div>
              </div>

              {/* Milestones */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700">Milestones</label>
                  <button
                    type="button"
                    onClick={addMilestone}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    + Add Milestone
                  </button>
                </div>
                {formData.milestones && formData.milestones.length > 0 && (
                  <div className="space-y-2">
                    {formData.milestones.map((milestone, index) => (
                      <div key={index} className="p-3 bg-gray-50 rounded-lg flex gap-3">
                        <div className="flex-1 grid grid-cols-3 gap-2">
                          <input
                            type="text"
                            placeholder="Milestone name"
                            value={milestone.milestoneName}
                            onChange={(e) => updateMilestone(index, 'milestoneName', e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                          />
                          <input
                            type="text"
                            placeholder="Description"
                            value={milestone.description || ''}
                            onChange={(e) => updateMilestone(index, 'description', e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                          />
                          <input
                            type="date"
                            value={milestone.targetDate || ''}
                            onChange={(e) => updateMilestone(index, 'targetDate', e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => removeMilestone(index)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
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
                  {saving ? 'Creating...' : 'Create Plan'}
                </button>
              </div>
            </div>
          </form>
        </Card>
      )}

      {/* Plans List */}
      {loading ? (
        <div className="flex justify-center py-8">
          <LoadingSpinner />
        </div>
      ) : plans.length === 0 ? (
        <Card>
          <div className="text-center py-8">
            <BeakerIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No treatment plans yet</h3>
            <p className="mt-1 text-sm text-gray-500">Create a treatment plan for this patient</p>
          </div>
        </Card>
      ) : (
      <div className="space-y-4">
        {plans.map((plan) => {
          const sortedMs = [...(plan.milestones || [])].sort(
            (a, b) => (a.sequenceOrder ?? 0) - (b.sequenceOrder ?? 0)
          );
          const totalStages = sortedMs.length;
          const currentIdx = sortedMs.findIndex((m) => m.status !== 'COMPLETED');
          const currentStageIndex = currentIdx >= 0 ? currentIdx + 1 : totalStages;
          const currentStageName = sortedMs[currentStageIndex - 1]?.milestoneName ?? '-';

          return (
            <Card key={plan.id}>
              <div
                className="flex items-center justify-between cursor-pointer"
                onClick={() => setExpandedId(expandedId === plan.id ? null : plan.id)}
              >
                <div>
                  <h4 className="font-semibold text-gray-900">{plan.planName}</h4>
                  <p className="text-sm text-gray-500">
                    {totalStages > 0 ? (
                      <>Stage {currentStageIndex} of {totalStages}: {currentStageName}</>
                    ) : (
                      'No stages'
                    )}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Started: {format(new Date(plan.startDate), 'MMM dd, yyyy')}
                    {plan.expectedEndDate && ` • Expected: ${format(new Date(plan.expectedEndDate), 'MMM dd, yyyy')}`}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <select
                    value={plan.status}
                    onChange={(e) => {
                      e.stopPropagation();
                      handleStatusUpdate(plan.id, e.target.value);
                    }}
                    className="px-3 py-1 border border-gray-300 rounded-lg text-sm"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {PLAN_STATUSES.map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                  {expandedId === plan.id ? (
                    <ChevronUpIcon className="h-5 w-5 text-gray-400" />
                  ) : (
                    <ChevronDownIcon className="h-5 w-5 text-gray-400" />
                  )}
                </div>
              </div>

              {expandedId === plan.id && (
                <div className="mt-4 pt-4 border-t space-y-4">
                  <div>
                    <h5 className="text-sm font-medium text-gray-700">Diagnosis</h5>
                    <p className="text-sm text-gray-600">{plan.diagnosis}</p>
                  </div>

                  {plan.treatmentGoals && (
                    <div>
                      <h5 className="text-sm font-medium text-gray-700">Goals</h5>
                      <p className="text-sm text-gray-600">{plan.treatmentGoals}</p>
                    </div>
                  )}

                  <div>
                    <h5 className="text-sm font-medium text-gray-700">Approach</h5>
                    <p className="text-sm text-gray-600">{plan.treatmentApproach}</p>
                  </div>

                  {sortedMs.length > 0 && (
                    <div>
                      <h5 className="text-sm font-medium text-gray-700 mb-2">Stages ({currentStageIndex} of {totalStages})</h5>
                      <div className="space-y-2">
                        {sortedMs.map((ms) => (
                          <div key={ms.id} className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg flex-wrap">
                            {getMilestoneStatusIcon(ms.status)}
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900">{ms.milestoneName}</p>
                              {ms.description && (
                                <p className="text-xs text-gray-500">{ms.description}</p>
                              )}
                            </div>
                            {ms.targetDate && (
                              <span className="text-xs text-gray-500">
                                Target: {format(new Date(ms.targetDate), 'MMM dd, yyyy')}
                              </span>
                            )}
                            <Badge variant={getStatusColor(ms.status) as any} size="sm">
                              {ms.status}
                            </Badge>
                            {ms.status !== 'COMPLETED' && (
                              <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); handleMarkComplete(plan.id, ms.id); }}
                                className="text-sm text-green-600 hover:underline"
                              >
                                Mark complete
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); openEditMilestone(plan.id, ms); }}
                              className="text-sm text-blue-600 hover:underline flex items-center gap-1"
                            >
                              <PencilIcon className="h-4 w-4" /> Edit
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {plan.estimatedCost != null && plan.estimatedCost > 0 && (
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Estimated Cost:</span> ₹{plan.estimatedCost.toLocaleString()}
                    </p>
                  )}

                  <p className="text-xs text-gray-500">
                    Created by: Dr. {plan.doctorName} • {format(new Date(plan.createdAt), 'MMM dd, yyyy')}
                  </p>
                </div>
              )}
            </Card>
          );
        })}
      </div>
      )}
            {/* Edit Milestone Modal */}
            {editingMilestone && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-4">
            <h4 className="font-semibold text-gray-900 mb-3">Edit Stage</h4>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700">Stage name</label>
                <input
                  type="text"
                  value={editMilestoneForm.milestoneName ?? ''}
                  onChange={(e) => setEditMilestoneForm({ ...editMilestoneForm, milestoneName: e.target.value })}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <textarea
                  value={editMilestoneForm.description ?? ''}
                  onChange={(e) => setEditMilestoneForm({ ...editMilestoneForm, description: e.target.value })}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg"
                  rows={2}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Target date</label>
                <input
                  type="date"
                  value={editMilestoneForm.targetDate ?? ''}
                  onChange={(e) => setEditMilestoneForm({ ...editMilestoneForm, targetDate: e.target.value })}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Notes</label>
                <textarea
                  value={editMilestoneForm.notes ?? ''}
                  onChange={(e) => setEditMilestoneForm({ ...editMilestoneForm, notes: e.target.value })}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg"
                  rows={2}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button
                type="button"
                onClick={() => { setEditingMilestone(null); setEditMilestoneForm({}); }}
                className="px-3 py-1.5 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEditMilestone}
                className="px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Template Detail Dialog */}
      {viewingTemplate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full max-h-[80vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold text-gray-900">{viewingTemplate.templateName}</h4>
              <button onClick={() => setViewingTemplate(null)} className="text-gray-500 hover:text-gray-700">
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>
            {viewingTemplate.departmentName && (
              <p className="text-sm text-gray-500 mb-2">Department: {viewingTemplate.departmentName}</p>
            )}
            {viewingTemplate.diagnosisPattern && (
              <div className="mb-3">
                <h5 className="text-sm font-medium text-gray-700">Diagnosis Pattern</h5>
                <p className="text-sm text-gray-600">{viewingTemplate.diagnosisPattern}</p>
              </div>
            )}
            {viewingTemplate.treatmentApproach && (
              <div className="mb-3">
                <h5 className="text-sm font-medium text-gray-700">Treatment Approach</h5>
                <p className="text-sm text-gray-600">{viewingTemplate.treatmentApproach}</p>
              </div>
            )}
            {viewingTemplate.treatmentGoals && (
              <div className="mb-3">
                <h5 className="text-sm font-medium text-gray-700">Treatment Goals</h5>
                <p className="text-sm text-gray-600">{viewingTemplate.treatmentGoals}</p>
              </div>
            )}
            {viewingTemplate.estimatedDuration && (
              <p className="text-sm text-gray-600 mb-2">Duration: {viewingTemplate.estimatedDuration}</p>
            )}
            {viewingTemplate.defaultMilestones && viewingTemplate.defaultMilestones.length > 0 && (
              <div className="mb-3">
                <h5 className="text-sm font-medium text-gray-700 mb-2">Stages ({viewingTemplate.defaultMilestones.length})</h5>
                <div className="space-y-2">
                  {viewingTemplate.defaultMilestones.map((m, i) => (
                    <div key={i} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                      <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold">{i + 1}</div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{m.name}</p>
                        {m.description && <p className="text-xs text-gray-500">{m.description}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {viewingTemplate.basePrice != null && (
              <p className="text-sm text-gray-600">Base Price: ₹{viewingTemplate.basePrice.toLocaleString()}</p>
            )}
            <div className="flex justify-end gap-2 mt-4 pt-3 border-t">
              <button
                onClick={() => setViewingTemplate(null)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm"
              >
                Close
              </button>
              <button
                onClick={() => { applyTemplate(viewingTemplate); setViewingTemplate(null); }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
              >
                Use this template
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Follow-Up Suggestion Dialog */}
      {followUpSuggestion && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-2">Schedule Follow-Up Appointment</h4>
            <p className="text-sm text-gray-600 mb-4">
              Stage completed! Here&apos;s the next available slot based on your calendar:
            </p>
            <div className="bg-blue-50 rounded-lg p-4 mb-4">
              <div className="flex items-center gap-3">
                <CalendarIcon className="h-8 w-8 text-blue-600" />
                <div>
                  <p className="font-semibold text-gray-900">{followUpSuggestion.date}</p>
                  <p className="text-sm text-gray-600">
                    {followUpSuggestion.startTime} - {followUpSuggestion.endTime}
                  </p>
                  <p className="text-xs text-gray-500">Dr. {followUpSuggestion.doctorName}</p>
                </div>
              </div>
            </div>
            {showDatePicker && (
              <div className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-3">
                <p className="text-sm font-medium text-gray-700">Pick a date and time</p>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Date</label>
                  <input
                    type="date"
                    value={pickerDate}
                    min={format(addDays(new Date(), 1), 'yyyy-MM-dd')}
                    onChange={(e) => setPickerDate(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                {pickerDate && (
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Time slot</label>
                    {pickerSlotsLoading ? (
                      <div className="flex justify-center py-3"><LoadingSpinner size="sm" /></div>
                    ) : pickerSlots.length === 0 ? (
                      <p className="text-sm text-gray-500">No slots available on this date.</p>
                    ) : (
                      <div className="grid grid-cols-3 gap-2">
                        {pickerSlots.map((slot) => (
                          <button
                            key={slot.id}
                            type="button"
                            onClick={() => handlePickSlot(slot)}
                            className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700"
                          >
                            {slot.startTime}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => { setShowDatePicker(false); setPickerDate(''); setPickerSlots([]); }}
                  className="text-sm text-gray-500 hover:text-gray-700"
                >
                  Close calendar
                </button>
              </div>
            )}
            <div className="flex justify-end gap-2 flex-wrap">
              <button
                onClick={() => setFollowUpSuggestion(null)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm"
              >
                Skip
              </button>
              {!showDatePicker ? (
                <button
                  onClick={() => setShowDatePicker(true)}
                  className="px-4 py-2 border border-blue-300 text-blue-700 rounded-lg hover:bg-blue-50 text-sm"
                >
                  Pick date & time
                </button>
              ) : null}
              <button
                onClick={handleBookFollowUp}
                disabled={followUpBooking}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm disabled:opacity-50"
              >
                {followUpBooking ? 'Booking...' : 'Confirm & Book'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
