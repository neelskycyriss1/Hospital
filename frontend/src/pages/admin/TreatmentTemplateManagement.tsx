import { useEffect, useState } from 'react';
import { PlusIcon, PencilIcon, TrashIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import {
  adminService,
  TreatmentTemplate,
  CreateTreatmentTemplateRequest,
  Department,
} from '../../services/adminService';
import { departmentService } from '../../services/departmentService';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
interface TemplateStage {
  milestoneName: string;
  description: string;
  durationDays: number;
}
type TreatmentTemplateFormData = CreateTreatmentTemplateRequest & { stages: TemplateStage[] };

export default function TreatmentTemplateManagement() {
  const [templates, setTemplates] = useState<TreatmentTemplate[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<TreatmentTemplate | null>(null);
  const [formData, setFormData] = useState<TreatmentTemplateFormData>({
    departmentId: '',
    templateName: '',
    treatmentApproach: '',
    stages: [],
  });
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [templatesData, deptsData] = await Promise.all([
        adminService.getAllTreatmentTemplates(),
        departmentService.getAllDepartments(),
      ]);
      setTemplates(templatesData);
      setDepartments(deptsData);
    } catch (error) {
      console.error('Failed to fetch data:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (template?: TreatmentTemplate) => {
    if (template) {
      setEditingTemplate(template);
      setFormData({
        departmentId: template.departmentId,
        templateName: template.templateName,
        diagnosisPattern: template.diagnosisPattern,
        treatmentApproach: template.treatmentApproach,
        treatmentGoals: template.treatmentGoals,
        proceduresPlanned: template.proceduresPlanned,
        estimatedDuration: template.estimatedDuration,
        description: template.description,
        basePrice: template.basePrice,
        pricePerSession: template.pricePerSession,
        totalSessions: template.totalSessions,
        stages: Array.isArray((template as any).defaultMilestones?.stages)
          ? ((template as any).defaultMilestones.stages as any[]).map((s: any) => ({
              milestoneName: s.milestoneName ?? '',
              description: s.description ?? '',
              durationDays: typeof s.durationDays === 'number' ? s.durationDays : 0,
            }))
          : [],
        });
    } else {
      setEditingTemplate(null);
      setFormData({
        departmentId: departments[0]?.id || '',
        templateName: '',
        treatmentApproach: '',
        stages: [],
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingTemplate(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { stages, ...rest } = formData;
    const payload: CreateTreatmentTemplateRequest = {
      ...rest,
      defaultMilestones: stages?.length ? stages : undefined,
    };
    try {
      if (editingTemplate) {
        await adminService.updateTreatmentTemplate(editingTemplate.id, payload);
        toast.success('Template updated successfully');
      } else {
        await adminService.createTreatmentTemplate(payload);
        toast.success('Template created successfully');
      }
      handleCloseModal();
      fetchData();
    } catch (error) {
      console.error('Failed to save template:', error);
      toast.error('Failed to save template');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this template?')) return;
    try {
      await adminService.deleteTreatmentTemplate(id);
      toast.success('Template deleted successfully');
      fetchData();
    } catch (error) {
      console.error('Failed to delete template:', error);
      toast.error('Failed to delete template');
    }
  };

  const filteredTemplates = templates.filter((t) => {
    if (!searchTerm) return true;
    const q = searchTerm.toLowerCase();
    return (
      t.templateName.toLowerCase().includes(q) ||
      (t.departmentName || '').toLowerCase().includes(q) ||
      (t.diagnosisPattern || '').toLowerCase().includes(q) ||
      (t.treatmentApproach || '').toLowerCase().includes(q)
    );
  });

  const formatCurrency = (amount?: number) => {
    if (!amount) return '-';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Treatment Plan Templates</h1>
        <Button onClick={() => handleOpenModal()}>
          <PlusIcon className="h-5 w-5 mr-2" />
          Add Template
        </Button>
      </div>

      <Card>
        <div className="mb-4">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search templates by name, department, or diagnosis..."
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
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Template Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Department
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Duration
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Base Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Per Session
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Sessions
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredTemplates.map((template) => (
                <tr key={template.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{template.templateName}</div>
                    {template.diagnosisPattern && (
                      <div className="text-xs text-gray-500">{template.diagnosisPattern}</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {template.departmentName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {template.estimatedDuration || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatCurrency(template.basePrice)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatCurrency(template.pricePerSession)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {template.totalSessions || 1}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-1 text-xs rounded-full ${
                        template.isActive
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {template.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleOpenModal(template)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <PencilIcon className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(template.id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <TrashIcon className="h-5 w-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={handleCloseModal}
        title={editingTemplate ? 'Edit Treatment Template' : 'Add Treatment Template'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Department</label>
            <select
              value={formData.departmentId}
              onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
              required
            >
              <option value="">Select Department</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Template Name</label>
            <input
              type="text"
              value={formData.templateName}
              onChange={(e) => setFormData({ ...formData, templateName: e.target.value })}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Diagnosis Pattern</label>
            <input
              type="text"
              value={formData.diagnosisPattern || ''}
              onChange={(e) => setFormData({ ...formData, diagnosisPattern: e.target.value })}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
              placeholder="e.g., Dental Cavity, Root Canal"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Treatment Approach</label>
            <textarea
              value={formData.treatmentApproach}
              onChange={(e) => setFormData({ ...formData, treatmentApproach: e.target.value })}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
              rows={3}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Treatment Goals</label>
            <textarea
              value={formData.treatmentGoals || ''}
              onChange={(e) => setFormData({ ...formData, treatmentGoals: e.target.value })}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
              rows={2}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Estimated Duration</label>
            <input
              type="text"
              value={formData.estimatedDuration || ''}
              onChange={(e) => setFormData({ ...formData, estimatedDuration: e.target.value })}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
              placeholder="e.g., 2-3 weeks, 1 month"
            />
          </div>
                   {/* Stages: name, description, duration (days) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Stages (e.g. Cleaning, Remove cavity, Filling, Follow-up)
            </label>
            <p className="text-xs text-gray-500 mb-2">
              Add one row per stage. Duration is in days from plan start.
            </p>
            {(formData.stages || []).map((stage, idx) => (
              <div key={idx} className="flex gap-2 items-start mb-2 p-2 bg-gray-50 rounded">
                <input
                  type="text"
                  placeholder="Stage name"
                  value={stage.milestoneName}
                  onChange={(e) => {
                    const s = [...(formData.stages || [])];
                    s[idx] = { ...s[idx], milestoneName: e.target.value };
                    setFormData({ ...formData, stages: s });
                  }}
                  className="flex-1 min-w-0 px-3 py-2 border border-gray-300 rounded-md text-sm"
                />
                <input
                  type="text"
                  placeholder="Description"
                  value={stage.description}
                  onChange={(e) => {
                    const s = [...(formData.stages || [])];
                    s[idx] = { ...s[idx], description: e.target.value };
                    setFormData({ ...formData, stages: s });
                  }}
                  className="flex-1 min-w-0 px-3 py-2 border border-gray-300 rounded-md text-sm"
                />
                <input
                  type="number"
                  placeholder="Days"
                  min={0}
                  value={stage.durationDays || ''}
                  onChange={(e) => {
                    const s = [...(formData.stages || [])];
                    s[idx] = { ...s[idx], durationDays: parseInt(e.target.value, 10) || 0 };
                    setFormData({ ...formData, stages: s });
                  }}
                  className="w-20 px-3 py-2 border border-gray-300 rounded-md text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    const s = (formData.stages || []).filter((_, i) => i !== idx);
                    setFormData({ ...formData, stages: s });
                  }}
                  className="text-red-500 hover:text-red-700 text-sm"
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                setFormData({
                  ...formData,
                  stages: [...(formData.stages || []), { milestoneName: '', description: '', durationDays: 0 }],
                })
              }
              className="text-sm text-blue-600 hover:underline"
            >
              + Add stage
            </button>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Base Price (INR)</label>
              <input
                type="number"
                value={formData.basePrice || ''}
                onChange={(e) =>
                  setFormData({ ...formData, basePrice: parseFloat(e.target.value) || 0 })
                }
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Per Session (INR)</label>
              <input
                type="number"
                value={formData.pricePerSession || ''}
                onChange={(e) =>
                  setFormData({ ...formData, pricePerSession: parseFloat(e.target.value) || 0 })
                }
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Total Sessions</label>
              <input
                type="number"
                value={formData.totalSessions || ''}
                onChange={(e) =>
                  setFormData({ ...formData, totalSessions: parseInt(e.target.value) || 1 })
                }
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                min="1"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
              rows={2}
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button type="button" variant="secondary" onClick={handleCloseModal}>
              Cancel
            </Button>
            <Button type="submit">{editingTemplate ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
