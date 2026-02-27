import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  setupService,
  BranchInfoDTO,
  DepartmentInputDTO,
  ChiefComplaintInputDTO,
} from '../../services/setupService';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const STEPS = [
  'Hospital Identity',
  'Branches',
  'Registration Policy',
  'Fee Structure',
  'Clinical Definitions',
];

export default function AdminSetupWizard() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Step 1
  const [hospitalType, setHospitalType] = useState('DENTAL');
  const [hospitalName, setHospitalName] = useState('');
  const [totalBranches, setTotalBranches] = useState(1);

  // Step 2
  const [branches, setBranches] = useState<BranchInfoDTO[]>([{ name: '', address: '', contact: '' }]);

  // Step 3
  const [revisitWaiverDays, setRevisitWaiverDays] = useState(30);
  const [registrationFields, setRegistrationFields] = useState<string[]>(['NAME', 'DOB', 'PHONE', 'CHIEF_COMPLAINTS']);

  // Step 4
  const [newRegistrationFee, setNewRegistrationFee] = useState(500);
  const [revisitFee, setRevisitFee] = useState(300);
  const [emergencyFee, setEmergencyFee] = useState(1000);
  const [priorityFee, setPriorityFee] = useState(400);

  // Step 5
  const [departments, setDepartments] = useState<DepartmentInputDTO[]>([{ name: '', description: '' }]);
  const [chiefComplaints, setChiefComplaints] = useState<ChiefComplaintInputDTO[]>([{ name: '' }]);

  useEffect(() => {
    setupService
      .getStatus()
      .then((s) => {
        if (s.setupCompleted) {
          navigate('/admin', { replace: true });
          return;
        }
        if (s.currentStep) setStep(s.currentStep);
      })
      .catch(() => setError('Failed to load setup status'))
      .finally(() => setLoading(false));
  }, [navigate]);

  const handleNext = async () => {
    setError(null);
    setSubmitting(true);
    try {
      if (step === 1) {
        await setupService.submitStep1({
          hospitalType,
          hospitalName,
          totalBranches,
        });
      } else if (step === 2) {
        await setupService.submitStep2({ branches });
      } else if (step === 3) {
        await setupService.submitStep3({ revisitWaiverDays, registrationFields });
      } else if (step === 4) {
        await setupService.submitStep4({
          newRegistrationFee,
          revisitFee,
          emergencyFee,
          priorityFee,
        });
      } else if (step === 5) {
        const validDepts = departments.filter((d) => d.name.trim());
        const validComplaintsRaw = chiefComplaints.filter((c) => c.name.trim());
        if (validDepts.length === 0) {
          setError('Add at least one department');
          setSubmitting(false);
          return;
        }
        const validComplaints = validComplaintsRaw.map((c) => ({
          ...c,
          departmentIndex:
            c.departmentIndex != null && c.departmentIndex >= 0 && c.departmentIndex < validDepts.length
              ? c.departmentIndex
              : 0,
        }));
        const complaintsWithoutDept = validComplaintsRaw.filter(
          (c) => c.name.trim() && (c.departmentIndex == null || c.departmentIndex < 0 || c.departmentIndex >= validDepts.length)
        );
        if (complaintsWithoutDept.length > 0) {
          setError('Please select a department for every chief complaint.');
          setSubmitting(false);
          return;
        }
        await setupService.submitStep5({
          departments: validDepts,
          chiefComplaints: validComplaints,
        });
        await setupService.complete();
        navigate('/admin', { replace: true });
        return;
      }
      setStep((s) => Math.min(s + 1, 5));
    } catch (e: unknown) {
      setError((e as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Request failed');
    } finally {
      setSubmitting(false);
    }
  };

  const addBranch = () => setBranches((b) => [...b, { name: '', address: '', contact: '' }]);
  const removeBranch = (i: number) => setBranches((b) => b.filter((_, idx) => idx !== i));
  const updateBranch = (i: number, field: keyof BranchInfoDTO, value: string) => {
    setBranches((b) => b.map((x, idx) => (idx === i ? { ...x, [field]: value } : x)));
  };

  const addDepartment = () => setDepartments((d) => [...d, { name: '', description: '' }]);
  const removeDepartment = (i: number) => setDepartments((d) => d.filter((_, idx) => idx !== i));
  const updateDepartment = (i: number, field: keyof DepartmentInputDTO, value: string | number | undefined) => {
    setDepartments((d) => d.map((x, idx) => (idx === i ? { ...x, [field]: value } : x)));
  };

  const addChiefComplaint = () =>
    setChiefComplaints((c) => [...c, { name: '', departmentIndex: departments.some((d) => d.name.trim()) ? 0 : undefined }]);
  const removeChiefComplaint = (i: number) => setChiefComplaints((c) => c.filter((_, idx) => idx !== i));
  const updateChiefComplaint = (i: number, field: keyof ChiefComplaintInputDTO, value: string | number | undefined) => {
    setChiefComplaints((c) => c.map((x, idx) => (idx === i ? { ...x, [field]: value } : x)));
  };

  const validDepartments = departments.filter((d) => d.name.trim());

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Initial Setup Wizard</h1>
      <p className="text-gray-600 mb-6">Complete these steps to configure your clinic.</p>

      {/* Stepper */}
      <div className="flex justify-between mb-8">
        {STEPS.map((label, i) => (
          <div key={i} className="flex flex-col items-center flex-1">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                i + 1 === step ? 'bg-primary-600 text-white' : i + 1 < step ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-600'
              }`}
            >
              {i + 1}
            </div>
            <span className="mt-1 text-xs text-gray-600 text-center">{label}</span>
          </div>
        ))}
      </div>

      <Card>
        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-md text-sm">{error}</div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Hospital type</label>
              <select
                value={hospitalType}
                onChange={(e) => setHospitalType(e.target.value)}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
              >
                <option value="DENTAL">Dental</option>
                <option value="GENERAL">General</option>
                <option value="SPECIALTY">Specialty</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Hospital name</label>
              <input
                type="text"
                value={hospitalName}
                onChange={(e) => setHospitalName(e.target.value)}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                placeholder="e.g. Sri Rama Dental Clinic"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Total branches</label>
              <input
                type="number"
                min={1}
                value={totalBranches}
                onChange={(e) => setTotalBranches(parseInt(e.target.value, 10) || 1)}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            {branches.map((b, i) => (
              <div key={i} className="p-3 border rounded-md space-y-2">
                <div className="flex justify-between">
                  <span className="font-medium text-gray-700">Branch {i + 1}</span>
                  {branches.length > 1 && (
                    <button type="button" onClick={() => removeBranch(i)} className="text-red-600 text-sm">
                      Remove
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={b.name}
                  onChange={(e) => updateBranch(i, 'name', e.target.value)}
                  placeholder="Branch name"
                  className="block w-full rounded-md border border-gray-300 px-3 py-2"
                />
                <input
                  type="text"
                  value={b.address ?? ''}
                  onChange={(e) => updateBranch(i, 'address', e.target.value)}
                  placeholder="Address"
                  className="block w-full rounded-md border border-gray-300 px-3 py-2"
                />
                <input
                  type="text"
                  value={b.contact ?? ''}
                  onChange={(e) => updateBranch(i, 'contact', e.target.value)}
                  placeholder="Contact"
                  className="block w-full rounded-md border border-gray-300 px-3 py-2"
                />
              </div>
            ))}
            <Button type="button" variant="secondary" onClick={addBranch}>
              Add branch
            </Button>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Revisit waiver (days)</label>
              <p className="text-xs text-gray-500">Within this many days after first visit, no new consultation fee.</p>
              <input
                type="number"
                min={0}
                value={revisitWaiverDays}
                onChange={(e) => setRevisitWaiverDays(parseInt(e.target.value, 10) || 0)}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Registration fields</label>
              <p className="text-xs text-gray-500">Fields to capture on registration (stored for reference).</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {['NAME', 'DOB', 'PHONE', 'CHIEF_COMPLAINTS'].map((f) => (
                  <label key={f} className="inline-flex items-center">
                    <input
                      type="checkbox"
                      checked={registrationFields.includes(f)}
                      onChange={(e) =>
                        setRegistrationFields((prev) =>
                          e.target.checked ? [...prev, f] : prev.filter((x) => x !== f)
                        )
                      }
                      className="rounded border-gray-300"
                    />
                    <span className="ml-1 text-sm">{f}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">New registration fee (₹)</label>
              <input
                type="number"
                min={0}
                step={0.01}
                value={newRegistrationFee}
                onChange={(e) => setNewRegistrationFee(parseFloat(e.target.value) || 0)}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Revisit fee (₹)</label>
              <input
                type="number"
                min={0}
                step={0.01}
                value={revisitFee}
                onChange={(e) => setRevisitFee(parseFloat(e.target.value) || 0)}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Emergency fee (₹)</label>
              <input
                type="number"
                min={0}
                step={0.01}
                value={emergencyFee}
                onChange={(e) => setEmergencyFee(parseFloat(e.target.value) || 0)}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Priority fee (₹)</label>
              <input
                type="number"
                min={0}
                step={0.01}
                value={priorityFee}
                onChange={(e) => setPriorityFee(parseFloat(e.target.value) || 0)}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
              />
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-6">
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Departments</h3>
              {departments.map((d, i) => (
                <div key={i} className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={d.name}
                    onChange={(e) => updateDepartment(i, 'name', e.target.value)}
                    placeholder="Department name"
                    className="flex-1 rounded-md border border-gray-300 px-3 py-2"
                  />
                  <input
                    type="text"
                    value={d.description ?? ''}
                    onChange={(e) => updateDepartment(i, 'description', e.target.value)}
                    placeholder="Description"
                    className="flex-1 rounded-md border border-gray-300 px-3 py-2"
                  />
                  {departments.length > 1 && (
                    <button type="button" onClick={() => removeDepartment(i)} className="text-red-600 px-2">
                      Remove
                    </button>
                  )}
                </div>
              ))}
              <Button type="button" variant="secondary" onClick={addDepartment} className="mt-2">
                Add department
              </Button>
            </div>
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Chief complaints</h3>
              <p className="text-sm text-gray-500 mb-3">
                Add complaints and assign each to a department. They will appear in walk-in registration when that department is selected.
              </p>
              {chiefComplaints.map((c, i) => (
                <div key={i} className="flex flex-wrap items-center gap-2 mb-2">
                  <input
                    type="text"
                    value={c.name}
                    onChange={(e) => updateChiefComplaint(i, 'name', e.target.value)}
                    placeholder="Complaint name (e.g. Fever, Chest pain)"
                    className="flex-1 min-w-[160px] rounded-md border border-gray-300 px-3 py-2"
                  />
                  <select
                    value={c.departmentIndex ?? ''}
                    onChange={(e) =>
                      updateChiefComplaint(
                        i,
                        'departmentIndex',
                        e.target.value === '' ? undefined : parseInt(e.target.value, 10)
                      )
                    }
                    className="rounded-md border border-gray-300 px-3 py-2 min-w-[180px]"
                    title="Department for this complaint"
                  >
                    <option value="">Select department</option>
                    {validDepartments.map((d, idx) => (
                      <option key={idx} value={idx}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                  {chiefComplaints.length > 1 && (
                    <button type="button" onClick={() => removeChiefComplaint(i)} className="text-red-600 px-2 py-1 hover:bg-red-50 rounded">
                      Remove
                    </button>
                  )}
                </div>
              ))}
              <Button type="button" variant="secondary" onClick={addChiefComplaint} className="mt-2">
                Add chief complaint
              </Button>
            </div>
          </div>
        )}

        <div className="mt-6 flex justify-between">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            disabled={step === 1}
          >
            Previous
          </Button>
          <Button type="button" onClick={handleNext} disabled={submitting}>
            {submitting ? 'Saving...' : step === 5 ? 'Complete setup' : 'Next'}
          </Button>
        </div>
      </Card>
    </div>
  );
}
