import { useState, useEffect, useCallback } from 'react';
import { format } from 'date-fns';
import {
  PlusIcon,
  ClipboardDocumentListIcon,
  XMarkIcon,
  TrashIcon,
  ChevronDownIcon,
  ChevronUpIcon,
} from '@heroicons/react/24/outline';
import { patientMedicalRecordService } from '../../../services/patientMedicalRecordService';
import {
  Prescription,
  CreatePrescriptionRequest,
  PrescriptionItemRequest,
  PageResponse,
} from '../../../types';
import Card from '../../../components/common/Card';
import LoadingSpinner from '../../../components/common/LoadingSpinner';
import Badge from '../../../components/common/Badge';

interface Props {
  patientId: string;
}

const emptyItem: PrescriptionItemRequest = {
  medicineName: '',
  genericName: '',
  dosage: '',
  frequency: '',
  duration: '',
  route: 'Oral',
  instructions: '',
  quantity: undefined,
};

export default function PatientPrescriptionsTab({ patientId }: Props) {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [formData, setFormData] = useState<CreatePrescriptionRequest>({
    patientId,
    diagnosis: '',
    chiefComplaint: '',
    bloodPressure: '',
    pulseRate: undefined,
    temperature: undefined,
    weight: undefined,
    height: undefined,
    spo2: undefined,
    clinicalNotes: '',
    advice: '',
    followUpDate: '',
    followUpInstructions: '',
    items: [{ ...emptyItem }],
  });

  const fetchPrescriptions = useCallback(async () => {
    try {
      setLoading(true);
      const response: PageResponse<Prescription> = await patientMedicalRecordService.getPatientPrescriptions(patientId);
      setPrescriptions(response.content);
    } catch (error) {
      console.error('Error fetching prescriptions:', error);
    } finally {
      setLoading(false);
    }
  }, [patientId]);

  useEffect(() => {
    fetchPrescriptions();
  }, [fetchPrescriptions]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validItems = formData.items.filter(item => item.medicineName && item.dosage && item.frequency && item.duration);
    if (validItems.length === 0) {
      alert('Please add at least one medicine');
      return;
    }

    try {
      setSaving(true);
      await patientMedicalRecordService.createPrescription({
        ...formData,
        items: validItems,
      });
      await fetchPrescriptions();
      resetForm();
    } catch (error) {
      console.error('Error creating prescription:', error);
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setShowForm(false);
    setFormData({
      patientId,
      diagnosis: '',
      chiefComplaint: '',
      bloodPressure: '',
      pulseRate: undefined,
      temperature: undefined,
      weight: undefined,
      height: undefined,
      spo2: undefined,
      clinicalNotes: '',
      advice: '',
      followUpDate: '',
      followUpInstructions: '',
      items: [{ ...emptyItem }],
    });
  };

  const addMedicineItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { ...emptyItem }],
    });
  };

  const removeMedicineItem = (index: number) => {
    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index),
    });
  };

  const updateMedicineItem = (index: number, field: keyof PrescriptionItemRequest, value: any) => {
    const newItems = [...formData.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setFormData({ ...formData, items: newItems });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <PlusIcon className="h-5 w-5" />
          New Prescription
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <Card className="border-2 border-blue-200">
          <form onSubmit={handleSubmit}>
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-semibold text-gray-900">New Prescription</h4>
              <button type="button" onClick={resetForm} className="text-gray-500 hover:text-gray-700">
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-6">
              {/* Chief Complaint & Diagnosis */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Chief Complaint</label>
                  <textarea
                    value={formData.chiefComplaint}
                    onChange={(e) => setFormData({ ...formData, chiefComplaint: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    rows={2}
                    placeholder="Patient's main complaint..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Diagnosis</label>
                  <textarea
                    value={formData.diagnosis}
                    onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    rows={2}
                    placeholder="Diagnosis..."
                  />
                </div>
              </div>

              {/* Vitals */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Vitals</label>
                <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                  <input
                    type="text"
                    placeholder="BP (e.g., 120/80)"
                    value={formData.bloodPressure || ''}
                    onChange={(e) => setFormData({ ...formData, bloodPressure: e.target.value })}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Pulse"
                    value={formData.pulseRate || ''}
                    onChange={(e) => setFormData({ ...formData, pulseRate: parseInt(e.target.value) || undefined })}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                  <input
                    type="number"
                    step="0.1"
                    placeholder="Temp °F"
                    value={formData.temperature || ''}
                    onChange={(e) => setFormData({ ...formData, temperature: parseFloat(e.target.value) || undefined })}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                  <input
                    type="number"
                    step="0.1"
                    placeholder="Weight kg"
                    value={formData.weight || ''}
                    onChange={(e) => setFormData({ ...formData, weight: parseFloat(e.target.value) || undefined })}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                  <input
                    type="number"
                    step="0.1"
                    placeholder="Height cm"
                    value={formData.height || ''}
                    onChange={(e) => setFormData({ ...formData, height: parseFloat(e.target.value) || undefined })}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                  <input
                    type="number"
                    placeholder="SpO2 %"
                    value={formData.spo2 || ''}
                    onChange={(e) => setFormData({ ...formData, spo2: parseInt(e.target.value) || undefined })}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              {/* Medicines */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700">Medicines *</label>
                  <button
                    type="button"
                    onClick={addMedicineItem}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    + Add Medicine
                  </button>
                </div>
                <div className="space-y-3">
                  {formData.items.map((item, index) => (
                    <div key={index} className="p-3 bg-gray-50 rounded-lg">
                      <div className="grid grid-cols-6 gap-2">
                        <div className="col-span-2">
                          <input
                            type="text"
                            placeholder="Medicine Name *"
                            value={item.medicineName}
                            onChange={(e) => updateMedicineItem(index, 'medicineName', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                          />
                        </div>
                        <input
                          type="text"
                          placeholder="Dosage *"
                          value={item.dosage}
                          onChange={(e) => updateMedicineItem(index, 'dosage', e.target.value)}
                          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        />
                        <input
                          type="text"
                          placeholder="Frequency *"
                          value={item.frequency}
                          onChange={(e) => updateMedicineItem(index, 'frequency', e.target.value)}
                          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        />
                        <input
                          type="text"
                          placeholder="Duration *"
                          value={item.duration}
                          onChange={(e) => updateMedicineItem(index, 'duration', e.target.value)}
                          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        />
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            placeholder="Instructions"
                            value={item.instructions || ''}
                            onChange={(e) => updateMedicineItem(index, 'instructions', e.target.value)}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                          />
                          {formData.items.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeMedicineItem(index)}
                              className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Advice & Follow-up */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Advice</label>
                  <textarea
                    value={formData.advice}
                    onChange={(e) => setFormData({ ...formData, advice: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    rows={2}
                    placeholder="General advice..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Follow-up Date</label>
                  <input
                    type="date"
                    value={formData.followUpDate}
                    onChange={(e) => setFormData({ ...formData, followUpDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  <textarea
                    value={formData.followUpInstructions}
                    onChange={(e) => setFormData({ ...formData, followUpInstructions: e.target.value })}
                    className="w-full mt-2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    rows={1}
                    placeholder="Follow-up instructions..."
                  />
                </div>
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
                  {saving ? 'Creating...' : 'Create Prescription'}
                </button>
              </div>
            </div>
          </form>
        </Card>
      )}

      {/* Prescriptions List */}
      {loading ? (
        <div className="flex justify-center py-8">
          <LoadingSpinner />
        </div>
      ) : prescriptions.length === 0 ? (
        <Card>
          <div className="text-center py-8">
            <ClipboardDocumentListIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No prescriptions yet</h3>
            <p className="mt-1 text-sm text-gray-500">Create a new prescription for this patient</p>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {prescriptions.map((rx) => (
            <Card key={rx.id}>
              <div
                className="flex items-center justify-between cursor-pointer"
                onClick={() => setExpandedId(expandedId === rx.id ? null : rx.id)}
              >
                <div className="flex items-center gap-4">
                  <div>
                    <h4 className="font-semibold text-gray-900">{rx.prescriptionNumber}</h4>
                    <p className="text-sm text-gray-500">
                      {format(new Date(rx.prescriptionDate), 'MMM dd, yyyy')} • {rx.items.length} medication(s)
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={rx.status === 'ACTIVE' ? 'success' : 'secondary'}>
                    {rx.status}
                  </Badge>
                  {expandedId === rx.id ? (
                    <ChevronUpIcon className="h-5 w-5 text-gray-400" />
                  ) : (
                    <ChevronDownIcon className="h-5 w-5 text-gray-400" />
                  )}
                </div>
              </div>

              {expandedId === rx.id && (
                <div className="mt-4 pt-4 border-t">
                  {/* Diagnosis */}
                  {rx.diagnosis && (
                    <div className="mb-4">
                      <h5 className="text-sm font-medium text-gray-700">Diagnosis</h5>
                      <p className="text-sm text-gray-600">{rx.diagnosis}</p>
                    </div>
                  )}

                  {/* Vitals */}
                  {(rx.bloodPressure || rx.pulseRate || rx.temperature) && (
                    <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                      <h5 className="text-sm font-medium text-gray-700 mb-2">Vitals</h5>
                      <div className="flex flex-wrap gap-4 text-sm">
                        {rx.bloodPressure && <span>BP: {rx.bloodPressure}</span>}
                        {rx.pulseRate && <span>Pulse: {rx.pulseRate} bpm</span>}
                        {rx.temperature && <span>Temp: {rx.temperature}°F</span>}
                        {rx.weight && <span>Weight: {rx.weight} kg</span>}
                        {rx.spo2 && <span>SpO2: {rx.spo2}%</span>}
                      </div>
                    </div>
                  )}

                  {/* Medicines */}
                  <div className="mb-4">
                    <h5 className="text-sm font-medium text-gray-700 mb-2">Medicines</h5>
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Medicine</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Dosage</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Frequency</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Duration</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Instructions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {rx.items.map((item) => (
                            <tr key={item.id}>
                              <td className="px-4 py-2 text-sm text-gray-900">{item.medicineName}</td>
                              <td className="px-4 py-2 text-sm text-gray-600">{item.dosage}</td>
                              <td className="px-4 py-2 text-sm text-gray-600">{item.frequency}</td>
                              <td className="px-4 py-2 text-sm text-gray-600">{item.duration}</td>
                              <td className="px-4 py-2 text-sm text-gray-600">{item.instructions || '-'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Advice & Follow-up */}
                  {(rx.advice || rx.followUpDate) && (
                    <div className="grid grid-cols-2 gap-4">
                      {rx.advice && (
                        <div>
                          <h5 className="text-sm font-medium text-gray-700">Advice</h5>
                          <p className="text-sm text-gray-600">{rx.advice}</p>
                        </div>
                      )}
                      {rx.followUpDate && (
                        <div>
                          <h5 className="text-sm font-medium text-gray-700">Follow-up</h5>
                          <p className="text-sm text-gray-600">
                            {format(new Date(rx.followUpDate), 'MMM dd, yyyy')}
                          </p>
                          {rx.followUpInstructions && (
                            <p className="text-xs text-gray-500">{rx.followUpInstructions}</p>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  <p className="mt-4 text-xs text-gray-500">
                    Prescribed by: Dr. {rx.doctorName} • {format(new Date(rx.createdAt), 'MMM dd, yyyy HH:mm')}
                  </p>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
