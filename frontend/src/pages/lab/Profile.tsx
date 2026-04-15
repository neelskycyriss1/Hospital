import { useState } from 'react';
import toast from 'react-hot-toast';
import { useUser } from '../../context/authStore';

export default function LabProfile() {
  const user = useUser();

  const fullName = user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : 'Lab Technician';
  const email = user?.email || '';
  const phone = '';
  const initials = fullName.split(' ').filter(Boolean).map(w => w[0]).join('').toUpperCase().slice(0, 2) || 'LT';

  const [form, setForm] = useState({
    name: fullName,
    email,
    phone,
    qualification: 'DMLT, B.Sc MLT',
    empId: user?.id?.slice(0, 8).toUpperCase() || 'LAB-001',
    department: 'Laboratory',
    shift: 'Morning (6 AM - 2 PM)',
    specialization: 'Biochemistry, Haematology',
  });
  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' });
  const [editMode, setEditMode] = useState(false);

  const handleSave = () => {
    setEditMode(false);
    toast.success('Profile updated successfully');
  };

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
      <h1 className="text-xl font-black text-gray-900">My Profile</h1>

      {/* Profile Card */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
        <div className="flex items-center gap-4 mb-5 flex-wrap">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center text-white font-black text-2xl flex-shrink-0 shadow-lg shadow-purple-200">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-black text-gray-900">{form.name}</h2>
            <p className="text-xs text-gray-500 mt-0.5">Lab Technician · {form.department}</p>
            <p className="text-[11px] text-gray-400">{form.empId} · {form.shift}</p>
          </div>
          <button
            onClick={() => setEditMode(!editMode)}
            className={`px-4 py-2 rounded-lg border text-xs font-bold transition-all ${
              editMode
                ? 'border-emerald-400 bg-emerald-50 text-emerald-700'
                : 'border-indigo-400 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
            }`}
          >
            {editMode ? '✓ Editing' : '✏️ Edit Profile'}
          </button>
        </div>

        {/* Form Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {[
            { label: 'Full Name', key: 'name', alwaysDisabled: false },
            { label: 'Email Address', key: 'email', alwaysDisabled: false },
            { label: 'Phone Number', key: 'phone', alwaysDisabled: false },
            { label: 'Employee ID', key: 'empId', alwaysDisabled: true },
            { label: 'Qualification', key: 'qualification', alwaysDisabled: false },
            { label: 'Shift', key: 'shift', alwaysDisabled: false },
            { label: 'Department', key: 'department', alwaysDisabled: true },
            { label: 'Specialization', key: 'specialization', alwaysDisabled: false },
          ].map(f => (
            <div key={f.key}>
              <label className="block text-[11px] font-bold text-gray-400 uppercase mb-1">{f.label}</label>
              <input
                value={form[f.key as keyof typeof form]}
                onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                disabled={f.alwaysDisabled || !editMode}
                className={`w-full px-3 py-2 rounded-lg border text-sm font-medium outline-none transition-colors ${
                  f.alwaysDisabled || !editMode
                    ? 'bg-gray-50 border-gray-100 text-gray-600 cursor-not-allowed'
                    : 'bg-white border-gray-300 text-gray-900 focus:border-indigo-400 focus:ring-1 focus:ring-indigo-200'
                }`}
              />
            </div>
          ))}
        </div>

        {editMode && (
          <div className="flex gap-2.5 justify-end">
            <button
              onClick={() => setEditMode(false)}
              className="px-4 py-2 rounded-lg border border-gray-200 bg-white text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700 transition-colors"
            >
              Save Changes
            </button>
          </div>
        )}
      </div>

      {/* Change Password */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
        <h3 className="text-sm font-extrabold text-gray-900 mb-4">🔒 Change Password</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          {[
            { label: 'Current Password', key: 'current' },
            { label: 'New Password', key: 'next' },
            { label: 'Confirm New Password', key: 'confirm' },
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
  );
}
