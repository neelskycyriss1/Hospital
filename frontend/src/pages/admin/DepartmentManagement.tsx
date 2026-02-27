import { useEffect, useState, useCallback } from 'react';
import { PlusIcon, PencilIcon, TrashIcon, MagnifyingGlassIcon, ChevronRightIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { departmentService } from '../../services/departmentService';
import { adminService, CreateDepartmentRequest } from '../../services/adminService';
import { doctorService } from '../../services/doctorService';
import api from '../../services/api';
import { Department, Doctor } from '../../types';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import PatientProfile from '../doctor/PatientProfile';
import toast from 'react-hot-toast';

interface DoctorPatient {
  patientId: string;
  patientName: string;
  assignedDate?: string;
}

function DoctorWithPatients({ doctor, onSelectPatient }: { doctor: Doctor; onSelectPatient: (id: string) => void }) {
  const [expanded, setExpanded] = useState(false);
  const [patients, setPatients] = useState<DoctorPatient[]>([]);
  const [loading, setLoading] = useState(false);

  const toggleExpand = async () => {
    if (expanded) {
      setExpanded(false);
      return;
    }
    setExpanded(true);
    setLoading(true);
    try {
      const resp = await api.get(`/doctor/patients/by-doctor/${doctor.id}`);
      const list: DoctorPatient[] = (resp.data.data || []).map((p: any) => ({
        patientId: p.patientId || p.id,
        patientName: p.patientName || `${p.firstName || ''} ${p.lastName || ''}`.trim(),
        assignedDate: p.assignedDate,
      }));
      setPatients(list);
    } catch {
      setPatients([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg border p-3">
      <button
        onClick={toggleExpand}
        className="flex items-center gap-2 font-medium text-gray-900 hover:text-primary-700 w-full text-left"
      >
        <ChevronRightIcon className={`h-4 w-4 transition-transform ${expanded ? 'rotate-90' : ''}`} />
        Dr. {doctor.firstName} {doctor.lastName}
        <span className="ml-2 text-xs text-gray-500">({doctor.specialization})</span>
      </button>
      {expanded && (
        <div className="mt-2 ml-6">
          {loading ? (
            <LoadingSpinner />
          ) : patients.length === 0 ? (
            <p className="text-sm text-gray-500">No patients assigned.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
              {patients.map((p) => (
                <button
                  key={p.patientId}
                  onClick={() => onSelectPatient(p.patientId)}
                  className="text-left p-2 bg-gray-50 border rounded hover:border-primary-400 hover:bg-primary-50 transition-colors"
                >
                  <p className="text-sm font-medium text-primary-700">{p.patientName}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function DepartmentManagement() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(null);
  const [formData, setFormData] = useState<CreateDepartmentRequest>({
    name: '',
    description: '',
    floorNumber: undefined,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [expandedDeptId, setExpandedDeptId] = useState<string | null>(null);
  const [deptDoctors, setDeptDoctors] = useState<Doctor[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);

  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);

  const fetchDepartments = useCallback(async () => {
    try {
      const data = await departmentService.getAllDepartments();
      setDepartments(data);
    } catch (err) {
      console.error('Failed to fetch departments:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  const openCreateModal = () => {
    setEditingDepartment(null);
    setFormData({ name: '', description: '', floorNumber: undefined });
    setError('');
    setShowModal(true);
  };

  const openEditModal = (dept: Department) => {
    setEditingDepartment(dept);
    setFormData({
      name: dept.name,
      description: dept.description || '',
      floorNumber: dept.floorNumber,
    });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('Department name is required');
      return;
    }
    setSaving(true);
    setError('');
    try {
      if (editingDepartment) {
        await adminService.updateDepartment(editingDepartment.id, formData);
        toast.success('Department updated');
      } else {
        await adminService.createDepartment(formData);
        toast.success('Department created');
      }
      setShowModal(false);
      await fetchDepartments();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save department');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (dept: Department) => {
    if (!confirm(`Are you sure you want to delete "${dept.name}"?`)) return;
    try {
      await adminService.deleteDepartment(dept.id);
      toast.success(`Department "${dept.name}" deleted`);
      await fetchDepartments();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete department');
    }
  };

  const toggleDeptExpand = async (deptId: string) => {
    if (expandedDeptId === deptId) {
      setExpandedDeptId(null);
      return;
    }
    setExpandedDeptId(deptId);
    setLoadingDoctors(true);
    try {
      const doctors = await doctorService.getDoctorsByDepartment(deptId);
      setDeptDoctors(doctors);
    } catch {
      setDeptDoctors([]);
    } finally {
      setLoadingDoctors(false);
    }
  };

  const filteredDepartments = departments.filter((d) => {
    const s = searchTerm.toLowerCase();
    return (
      d.name.toLowerCase().includes(s) ||
      (d.description || '').toLowerCase().includes(s)
    );
  });

  if (selectedPatientId) {
    return (
      <div className="space-y-4">
        <PatientProfile
          patientIdOverride={selectedPatientId}
          embedInTab
          onClose={() => setSelectedPatientId(null)}
        />
      </div>
    );
  }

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
        <h1 className="text-2xl font-bold text-gray-900">Department Management</h1>
        <Button onClick={openCreateModal}>
          <PlusIcon className="h-5 w-5 mr-2" />
          Add Department
        </Button>
      </div>

      <Card>
        <div className="mb-4">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search departments..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full md:w-96 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Floor</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Doctors</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredDepartments.map((dept) => (
                <>
                  <tr key={dept.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => toggleDeptExpand(dept.id)}
                        className="flex items-center gap-2 font-medium text-primary-600 hover:text-primary-800"
                      >
                        <ChevronRightIcon
                          className={`h-4 w-4 transition-transform ${expandedDeptId === dept.id ? 'rotate-90' : ''}`}
                        />
                        {dept.name}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">{dept.description || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {dept.floorNumber ? `Floor ${dept.floorNumber}` : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{dept.doctorCount || 0}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        dept.isActive !== false ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {dept.isActive !== false ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button onClick={() => openEditModal(dept)} className="text-primary-600 hover:text-primary-900 mr-4">
                        <PencilIcon className="h-5 w-5" />
                      </button>
                      <button onClick={() => handleDelete(dept)} className="text-red-600 hover:text-red-900">
                        <TrashIcon className="h-5 w-5" />
                      </button>
                    </td>
                  </tr>
                  {expandedDeptId === dept.id && (
                    <tr key={`${dept.id}-expand`}>
                      <td colSpan={6} className="px-6 py-4 bg-blue-50">
                        {loadingDoctors ? (
                          <div className="flex justify-center py-4"><LoadingSpinner /></div>
                        ) : deptDoctors.length === 0 ? (
                          <p className="text-sm text-gray-500">No doctors assigned to this department.</p>
                        ) : (
                          <div className="space-y-3">
                            <h4 className="text-sm font-semibold text-gray-800">Doctors in {dept.name}</h4>
                            {deptDoctors.map((doc) => (
                              <DoctorWithPatients
                                key={doc.id}
                                doctor={doc}
                                onSelectPatient={(id) => setSelectedPatientId(id)}
                              />
                            ))}
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </>
              ))}
              {filteredDepartments.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                    {searchTerm ? 'No departments match your search' : 'No departments found'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">
              {editingDepartment ? 'Edit Department' : 'Add Department'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">{error}</div>}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  rows={3}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Floor Number</label>
                <input
                  type="number"
                  value={formData.floorNumber || ''}
                  onChange={(e) => setFormData({ ...formData, floorNumber: e.target.value ? parseInt(e.target.value) : undefined })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <Button variant="outline" type="button" onClick={() => setShowModal(false)}>Cancel</Button>
                <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
