import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeftIcon,
  UserGroupIcon,
  PlusIcon,
  ChevronDownIcon,
  ChevronUpIcon,
} from '@heroicons/react/24/outline';
import { doctorService } from '../../services/doctorService';
import { patientMedicalRecordService } from '../../services/patientMedicalRecordService';
import { Doctor, DepartmentTreatmentTemplate, Patient } from '../../types';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

export default function TreatmentPlans() {
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [templates, setTemplates] = useState<DepartmentTreatmentTemplate[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showPatientModal, setShowPatientModal] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true);
        const doc = await doctorService.getCurrentDoctor();
        setDoctor(doc);
        if (doc.departmentId) {
          const tmpl = await doctorService.getDepartmentTreatmentTemplates(doc.departmentId);
          setTemplates(tmpl);
        }
      } catch (e) {
        console.error(e);
        toast.error('Failed to load templates');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const openUseTemplate = (templateId: string) => {
    setSelectedTemplateId(templateId);
    setShowPatientModal(true);
    patientMedicalRecordService.getMyPatients(undefined, 0, 100).then((r) => setPatients(r.content));
  };

  const handleUseTemplate = async (patientId: string) => {
    if (!selectedTemplateId) return;
    setSubmitting(true);
    try {
      await patientMedicalRecordService.createTreatmentPlanFromTemplate(selectedTemplateId, patientId);
      toast.success('Treatment plan created from template');
      setShowPatientModal(false);
      setSelectedTemplateId(null);
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || 'Failed to create plan');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          to="/doctor"
          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
          aria-label="Back to dashboard"
        >
          <ArrowLeftIcon className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Treatment Plan Templates</h1>
          <p className="text-gray-500 text-sm mt-1">
            Department: {doctor?.departmentName ?? '—'}. Use a template to create a plan for a patient.
          </p>
        </div>
      </div>

      <Card
        title="Department templates"
        subtitle={templates.length === 0 ? 'No templates for your department yet.' : 'Click "Use template" and select a patient.'}
      >
        {templates.length === 0 ? (
          <p className="text-gray-500 py-4">
            No default treatment plan templates are configured for your department. You can still create custom treatment plans from a patient profile.
          </p>
        ) : (
          <div className="divide-y divide-gray-200">
            {templates.map((t) => (
              <div key={t.id} className="py-4 first:pt-0">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900">{t.templateName}</h3>
                    {t.diagnosisPattern && (
                      <p className="text-sm text-gray-600 mt-0.5">Diagnosis: {t.diagnosisPattern}</p>
                    )}
                    {t.treatmentApproach && (
                      <p className="text-sm text-gray-500 mt-1 line-clamp-2">{t.treatmentApproach}</p>
                    )}
                    {t.estimatedDuration && (
                      <p className="text-xs text-gray-400 mt-1">Duration: {t.estimatedDuration}</p>
                    )}
                  </div>
                  <Button
                    onClick={() => openUseTemplate(t.id)}
                    className="shrink-0 flex items-center gap-1"
                  >
                    <PlusIcon className="h-4 w-4" />
                    Use template
                  </Button>
                </div>
                {expandedId === t.id && (
                  <div className="mt-3 pl-4 border-l-2 border-gray-200 text-sm text-gray-600 space-y-1">
                    {t.treatmentGoals && <p><span className="font-medium">Goals:</span> {t.treatmentGoals}</p>}
                    {t.proceduresPlanned && <p><span className="font-medium">Procedures:</span> {t.proceduresPlanned}</p>}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setExpandedId(expandedId === t.id ? null : t.id)}
                  className="mt-2 text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
                >
                  {expandedId === t.id ? <ChevronUpIcon className="h-4 w-4" /> : <ChevronDownIcon className="h-4 w-4" />}
                  {expandedId === t.id ? 'Less' : 'More'}
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>

      <div className="flex items-center gap-2 text-sm text-gray-500">
        <UserGroupIcon className="h-4 w-4" />
        <span>To create or customize a plan for a specific patient, go to</span>
        <Link to="/doctor/patients" className="text-primary-600 hover:text-primary-700 font-medium">
          My Patients
        </Link>
        <span>and open the patient profile → Treatment Plans tab.</span>
      </div>

      {/* Patient selection modal for "Use template" */}
      {showPatientModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="fixed inset-0 bg-black/40" onClick={() => { setShowPatientModal(false); setSelectedTemplateId(null); }} aria-hidden="true" />
            <div className="relative bg-white rounded-xl shadow-xl max-w-md w-full max-h-[80vh] overflow-hidden flex flex-col">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Select patient</h3>
                <p className="text-sm text-gray-500 mt-1">Create treatment plan from template for:</p>
              </div>
              <div className="flex-1 overflow-y-auto p-4">
                {patients.length === 0 ? (
                  <p className="text-gray-500">No patients found. Assign patients via appointments or list.</p>
                ) : (
                  <ul className="space-y-2">
                    {patients.map((p) => (
                      <li key={p.id}>
                        <button
                          type="button"
                          onClick={() => handleUseTemplate(p.id)}
                          disabled={submitting}
                          className="w-full text-left rounded-lg border border-gray-200 px-4 py-3 hover:bg-gray-50 hover:border-primary-200 disabled:opacity-50"
                        >
                          <span className="font-medium text-gray-900">{p.firstName} {p.lastName}</span>
                          {p.medicalRecordNumber && (
                            <span className="text-gray-500 text-sm ml-2">MRN: {p.medicalRecordNumber}</span>
                          )}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="px-6 py-4 border-t border-gray-200 flex justify-end">
                <Button variant="outline" onClick={() => { setShowPatientModal(false); setSelectedTemplateId(null); }}>
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
