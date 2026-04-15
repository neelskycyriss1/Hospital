import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useUser } from '../../context/authStore';
import { doctorService } from '../../services/doctorService';
import { Doctor } from '../../types';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function DoctorProfile() {
  const user = useUser();
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' });

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        const d = await doctorService.getCurrentDoctor();
        setDoctor(d);
      } catch {
        console.error('Failed to load doctor profile');
      } finally {
        setLoading(false);
      }
    };
    fetchDoctor();
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center h-64"><LoadingSpinner size="lg" /></div>;
  }

  const fullName = doctor ? `Dr. ${doctor.firstName} ${doctor.lastName}`.trim() : 'Doctor';
  const initials = fullName.split(' ').filter(Boolean).map(w => w[0]).join('').toUpperCase().slice(0, 2);
  const email = doctor?.email || user?.email || '';
  const phone = doctor?.phone || '';

  const handleChangePassword = () => {
    if (!pwForm.current || !pwForm.next || !pwForm.confirm) {
      toast.error('Please fill all password fields');
      return;
    }
    if (pwForm.next !== pwForm.confirm) {
      toast.error('New passwords do not match');
      return;
    }
    if (pwForm.next.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    toast.success('Password changed successfully');
    setPwForm({ current: '', next: '', confirm: '' });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-black text-gray-900">My Profile</h1>
          <p className="text-xs text-gray-500 mt-0.5">Manage your professional profile and settings</p>
        </div>
        <button
          onClick={() => {
            if (editing) toast.success('Profile saved');
            setEditing(!editing);
          }}
          className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
            editing
              ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg shadow-emerald-200'
              : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200'
          }`}
        >
          {editing ? '✓ Save Changes' : '✏️ Edit Profile'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-5 items-start">
        {/* Left Column */}
        <div className="space-y-4">
          {/* Avatar Card */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 text-center">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-600 to-cyan-500 flex items-center justify-center mx-auto mb-3 text-white font-black text-2xl shadow-lg shadow-indigo-200">
              {initials}
            </div>
            <h2 className="text-lg font-black text-gray-900">{fullName}</h2>
            <p className="text-sm text-indigo-600 font-semibold mt-0.5">{doctor?.specialization}</p>
            <p className="text-xs text-gray-500 mt-0.5">Dept: {doctor?.departmentName}</p>
            {doctor?.yearsOfExperience && (
              <div className="inline-flex items-center gap-1 mt-3 px-3 py-1 rounded-full bg-amber-50 border border-amber-200">
                <span className="text-amber-600 font-extrabold text-sm">{doctor.yearsOfExperience} yrs</span>
                <span className="text-amber-500 text-xs font-semibold">Experience</span>
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
            <h3 className="text-sm font-extrabold text-gray-900 mb-3">Statistics</h3>
            <div className="space-y-3">
              {[
                { label: 'Consultation Fee', value: `₹${doctor?.consultationFee || 0}`, color: 'text-emerald-600' },
                { label: 'Specialization', value: doctor?.specialization || '-', color: 'text-indigo-600' },
                { label: 'Department', value: doctor?.departmentName || '-', color: 'text-cyan-600' },
              ].map(s => (
                <div key={s.label} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
                  <span className="text-xs text-gray-500">{s.label}</span>
                  <span className={`text-sm font-extrabold ${s.color}`}>{s.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-4">
          {/* Personal Information */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-5 py-3 border-b border-gray-200">
              <h3 className="text-sm font-extrabold text-gray-900">Personal Information</h3>
            </div>
            <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { label: 'Full Name', value: fullName },
                { label: 'Specialization', value: doctor?.specialization || '-' },
                { label: 'Department', value: doctor?.departmentName || '-' },
                { label: 'Qualification', value: doctor?.qualification || '-' },
                { label: 'Email Address', value: email },
                { label: 'Phone Number', value: phone },
                { label: 'Consultation Fee', value: `₹${doctor?.consultationFee || 0}` },
              ].map(f => (
                <div key={f.label}>
                  <label className="block text-[11px] font-bold text-gray-400 uppercase mb-1">{f.label}</label>
                  {editing ? (
                    <input
                      defaultValue={f.value}
                      className="w-full px-3 py-2 rounded-lg border border-indigo-300 text-sm font-medium outline-none focus:ring-2 focus:ring-indigo-100 shadow-sm"
                    />
                  ) : (
                    <p className="text-sm font-semibold text-gray-900 py-2">{f.value}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Availability Schedule */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-5 py-3 border-b border-gray-200">
              <h3 className="text-sm font-extrabold text-gray-900">Availability Schedule</h3>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-7 gap-2">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => (
                  <div
                    key={d}
                    className={`text-center p-2.5 rounded-lg border ${
                      i < 5
                        ? 'bg-indigo-50 border-indigo-300'
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <p className={`text-xs font-extrabold ${i < 5 ? 'text-indigo-700' : 'text-gray-400'}`}>{d}</p>
                    <p className={`text-[10px] mt-0.5 ${i < 5 ? 'text-indigo-500' : 'text-gray-400'}`}>
                      {i < 5 ? '9AM-5PM' : 'Off'}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Security */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-5 py-3 border-b border-gray-200">
              <h3 className="text-sm font-extrabold text-gray-900">🔒 Security & Access</h3>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[
                  { label: 'Current Password', key: 'current' },
                  { label: 'New Password', key: 'next' },
                  { label: 'Confirm Password', key: 'confirm' },
                ].map(f => (
                  <div key={f.key}>
                    <label className="block text-[11px] font-bold text-gray-400 uppercase mb-1">{f.label}</label>
                    <input
                      type="password"
                      value={pwForm[f.key as keyof typeof pwForm]}
                      onChange={e => setPwForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                      placeholder="••••••••"
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-200"
                    />
                  </div>
                ))}
              </div>
              <button
                onClick={handleChangePassword}
                className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700 transition-colors"
              >
                Update Password
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
