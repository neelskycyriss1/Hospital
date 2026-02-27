import { useEffect, useState } from 'react';
import { PlusIcon, PencilIcon, TrashIcon, StarIcon, MagnifyingGlassIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';
import { doctorService } from '../../services/doctorService';
import { departmentService } from '../../services/departmentService';
import { adminService, CreateDoctorRequest } from '../../services/adminService';
import { Department, Doctor } from '../../types';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import PatientProfile from '../doctor/PatientProfile';
import toast from 'react-hot-toast';
import api from '../../services/api';

interface DoctorPatientInfo {
  patientId: string;
  patientName: string;
  mrn?: string;
}

export default function DoctorManagement() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
  const [formData, setFormData] = useState<CreateDoctorRequest>({
    email: '', phone: '', firstName: '', lastName: '', departmentId: '',
    specialization: '', qualification: '', licenseNumber: '',
    yearsOfExperience: undefined, consultationFee: undefined, bio: '', isChief: false,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [expandedDoctorId, setExpandedDoctorId] = useState<string | null>(null);
  const [doctorPatients, setDoctorPatients] = useState<DoctorPatientInfo[]>([]);
  const [loadingPatients, setLoadingPatients] = useState(false);

  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      const [doctorsResponse, deptsData] = await Promise.all([
        doctorService.getAllDoctors(0, 100),
        departmentService.getAllDepartments(),
      ]);
      setDoctors(doctorsResponse.content || []);
      setDepartments(deptsData);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const openCreateModal = () => {
    setEditingDoctor(null);
    setFormData({
      email: '', phone: '', firstName: '', lastName: '',
      departmentId: departments[0]?.id || '', specialization: '',
      qualification: '', licenseNumber: '', yearsOfExperience: undefined,
      consultationFee: undefined, bio: '', isChief: false,
    });
    setError('');
    setShowModal(true);
  };

  const openEditModal = (doctor: Doctor) => {
    setEditingDoctor(doctor);
    setFormData({
      email: doctor.email, phone: doctor.phone,
      firstName: doctor.firstName, lastName: doctor.lastName,
      departmentId: doctor.departmentId, specialization: doctor.specialization,
      qualification: doctor.qualification || '', licenseNumber: doctor.licenseNumber,
      yearsOfExperience: doctor.yearsOfExperience, consultationFee: doctor.consultationFee,
      bio: doctor.bio || '', isChief: doctor.isChief,
    });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editingDoctor) {
        await adminService.updateDoctor(editingDoctor.id, formData);
        toast.success('Doctor updated');
      } else {
        await adminService.createDoctor(formData);
        toast.success('Doctor created (default password: doctor@123)');
      }
      setShowModal(false);
      await fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save doctor');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (doctor: Doctor) => {
    if (!confirm(`Are you sure you want to delete Dr. ${doctor.firstName} ${doctor.lastName}?`)) return;
    try {
      await adminService.deleteDoctor(doctor.id);
      toast.success(`Dr. ${doctor.firstName} ${doctor.lastName} deleted`);
      await fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete doctor');
    }
  };

  const handleToggleChief = async (doctor: Doctor) => {
    try {
      await adminService.assignChiefDoctor(doctor.id, !doctor.isChief);
      toast.success(doctor.isChief ? 'Chief role removed' : 'Chief role assigned');
      await fetchData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update chief status');
    }
  };

  const toggleDoctorExpand = async (doctorId: string) => {
    if (expandedDoctorId === doctorId) {
      setExpandedDoctorId(null);
      return;
    }
    setExpandedDoctorId(doctorId);
    setLoadingPatients(true);
    try {
      const resp = await api.get(`/doctor/patients/by-doctor/${doctorId}`);
      const list: DoctorPatientInfo[] = (resp.data.data || []).map((p: any) => ({
        patientId: p.patientId || p.id,
        patientName: p.patientName || `${p.firstName || ''} ${p.lastName || ''}`.trim(),
        mrn: p.medicalRecordNumber || p.mrn,
      }));
      setDoctorPatients(list);
    } catch {
      setDoctorPatients([]);
    } finally {
      setLoadingPatients(false);
    }
  };

  const filteredDoctors = doctors.filter((d) => {
    const s = searchTerm.toLowerCase();
    return (
      d.firstName.toLowerCase().includes(s) ||
      d.lastName.toLowerCase().includes(s) ||
      d.specialization.toLowerCase().includes(s) ||
      d.departmentName?.toLowerCase().includes(s) ||
      d.email?.toLowerCase().includes(s) ||
      d.phone?.includes(s)
    );
  });

  if (selectedPatientId) {
    return (
      <PatientProfile
        patientIdOverride={selectedPatientId}
        embedInTab
        onClose={() => setSelectedPatientId(null)}
      />
    );
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64"><LoadingSpinner size="lg" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Doctor Management</h1>
        <Button onClick={openCreateModal}>
          <PlusIcon className="h-5 w-5 mr-2" />
          Add Doctor
        </Button>
      </div>

      <Card>
        <div className="mb-4">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, specialization, department, email, phone..."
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
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Specialization</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Chief</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredDoctors.map((doctor) => (
                <>
                  <tr key={doctor.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => toggleDoctorExpand(doctor.id)}
                        className="flex items-center gap-2 font-medium text-primary-600 hover:text-primary-800"
                      >
                        <ChevronRightIcon
                          className={`h-4 w-4 transition-transform ${expandedDoctorId === doctor.id ? 'rotate-90' : ''}`}
                        />
                        Dr. {doctor.firstName} {doctor.lastName}
                      </button>
                      <div className="text-xs text-gray-500 ml-6">{doctor.licenseNumber}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{doctor.email}</div>
                      <div className="text-xs text-gray-500">{doctor.phone}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{doctor.departmentName}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{doctor.specialization}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button onClick={() => handleToggleChief(doctor)} className="focus:outline-none"
                        title={doctor.isChief ? 'Remove Chief Role' : 'Assign Chief Role'}>
                        {doctor.isChief
                          ? <StarIconSolid className="h-5 w-5 text-yellow-500" />
                          : <StarIcon className="h-5 w-5 text-gray-400 hover:text-yellow-500" />}
                      </button>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        doctor.isAvailable ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>{doctor.isAvailable ? 'Available' : 'Unavailable'}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button onClick={() => openEditModal(doctor)} className="text-primary-600 hover:text-primary-900 mr-4">
                        <PencilIcon className="h-5 w-5" />
                      </button>
                      <button onClick={() => handleDelete(doctor)} className="text-red-600 hover:text-red-900">
                        <TrashIcon className="h-5 w-5" />
                      </button>
                    </td>
                  </tr>
                  {expandedDoctorId === doctor.id && (
                    <tr key={`${doctor.id}-expand`}>
                      <td colSpan={7} className="px-6 py-4 bg-green-50">
                        {loadingPatients ? (
                          <div className="flex justify-center py-4"><LoadingSpinner /></div>
                        ) : doctorPatients.length === 0 ? (
                          <p className="text-sm text-gray-500">No patients assigned to this doctor.</p>
                        ) : (
                          <div>
                            <h4 className="text-sm font-semibold text-gray-800 mb-2">
                              Patients assigned to Dr. {doctor.firstName} {doctor.lastName}
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                              {doctorPatients.map((p) => (
                                <button
                                  key={p.patientId}
                                  onClick={() => setSelectedPatientId(p.patientId)}
                                  className="text-left p-2 bg-white border rounded-lg hover:border-primary-400 hover:bg-primary-50 transition-colors"
                                >
                                  <p className="text-sm font-medium text-primary-700">{p.patientName}</p>
                                  {p.mrn && <p className="text-xs text-gray-500">MRN: {p.mrn}</p>}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </>
              ))}
              {filteredDoctors.length === 0 && (
                <tr><td colSpan={7} className="px-6 py-4 text-center text-gray-500">
                  {searchTerm ? 'No doctors match your search' : 'No doctors found'}
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl my-8">
            <h2 className="text-xl font-bold mb-4">{editingDoctor ? 'Edit Doctor' : 'Add Doctor'}</h2>
            {!editingDoctor && (
              <div className="bg-blue-50 text-blue-700 p-3 rounded-lg text-sm mb-4">
                Default password will be: <strong>doctor@123</strong>
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">{error}</div>}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
                  <input type="text" value={formData.firstName} onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
                  <input type="text" value={formData.lastName} onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                  <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                  <input type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500" required pattern="[6-9][0-9]{9}" title="Enter a valid 10-digit phone number" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Department *</label>
                  <select value={formData.departmentId} onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500" required>
                    <option value="">Select Department</option>
                    {departments.map((dept) => <option key={dept.id} value={dept.id}>{dept.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Specialization *</label>
                  <input type="text" value={formData.specialization} onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">License Number *</label>
                  <input type="text" value={formData.licenseNumber} onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Qualification</label>
                  <input type="text" value={formData.qualification} onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Years of Experience</label>
                  <input type="number" value={formData.yearsOfExperience || ''} onChange={(e) => setFormData({ ...formData, yearsOfExperience: e.target.value ? parseInt(e.target.value) : undefined })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500" min="0" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Consultation Fee</label>
                  <input type="number" value={formData.consultationFee || ''} onChange={(e) => setFormData({ ...formData, consultationFee: e.target.value ? parseFloat(e.target.value) : undefined })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500" min="0" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                <textarea value={formData.bio} onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500" rows={2} />
              </div>
              <div className="flex items-center">
                <input type="checkbox" id="isChief" checked={formData.isChief} onChange={(e) => setFormData({ ...formData, isChief: e.target.checked })}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded" />
                <label htmlFor="isChief" className="ml-2 text-sm text-gray-700">Chief Doctor (Head of Department)</label>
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
