import { useEffect, useState } from 'react';
import {
  ShieldCheckIcon,
  ChevronRightIcon,
  MagnifyingGlassIcon,
  UserGroupIcon,
  PencilIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import Card from '../../components/common/Card';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import api from '../../services/api';

interface RoleInfo {
  role: string;
  displayName?: string;
  description: string;
  userCount: number;
}

interface RoleUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  isActive: boolean;
  createdAt: string;
}

const ROLE_COLORS: Record<string, string> = {
  ADMIN: 'bg-red-100 text-red-800',
  DOCTOR: 'bg-blue-100 text-blue-800',
  PATIENT: 'bg-green-100 text-green-800',
  LAB_TECHNICIAN: 'bg-purple-100 text-purple-800',
  PHARMACY_STAFF: 'bg-orange-100 text-orange-800',
};

const ROLE_ICONS: Record<string, string> = {
  ADMIN: '🔑',
  DOCTOR: '🩺',
  PATIENT: '👤',
  LAB_TECHNICIAN: '🔬',
  PHARMACY_STAFF: '💊',
};

export default function RoleManagement() {
  const [roles, setRoles] = useState<RoleInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedRole, setExpandedRole] = useState<string | null>(null);
  const [roleUsers, setRoleUsers] = useState<RoleUser[]>([]);
  const [roleUsersLoading, setRoleUsersLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [changingRole, setChangingRole] = useState<{ userId: string; currentRole: string } | null>(null);
  const [newRole, setNewRole] = useState('');
  const [editingRole, setEditingRole] = useState<RoleInfo | null>(null);
  const [editDisplayName, setEditDisplayName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [savingRole, setSavingRole] = useState(false);

  useEffect(() => {
    loadRoles();
  }, []);

  const loadRoles = async () => {
    try {
      const resp = await api.get('/admin/roles');
      setRoles(resp.data.data || []);
    } catch {
      setRoles([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleRole = async (roleName: string) => {
    if (expandedRole === roleName) {
      setExpandedRole(null);
      setRoleUsers([]);
      return;
    }
    setExpandedRole(roleName);
    setRoleUsersLoading(true);
    try {
      const resp = await api.get(`/admin/roles/${roleName}/users`);
      setRoleUsers(resp.data.data || []);
    } catch {
      setRoleUsers([]);
    } finally {
      setRoleUsersLoading(false);
    }
  };

  const openEditRole = (r: RoleInfo) => {
    setEditingRole(r);
    setEditDisplayName(r.displayName ?? r.role.replace(/_/g, ' '));
    setEditDescription(r.description ?? '');
  };

  const handleSaveRole = async () => {
    if (!editingRole) return;
    setSavingRole(true);
    try {
      await api.put(`/admin/roles/${editingRole.role}`, {
        displayName: editDisplayName,
        description: editDescription,
      });
      await loadRoles();
      setEditingRole(null);
    } catch {
      alert('Failed to update role');
    } finally {
      setSavingRole(false);
    }
  };

  const handleChangeRole = async () => {
    if (!changingRole || !newRole) return;
    try {
      await api.patch(`/admin/roles/${changingRole.userId}/change`, { role: newRole });
      setChangingRole(null);
      setNewRole('');
      await loadRoles();
      if (expandedRole) {
        const resp = await api.get(`/admin/roles/${expandedRole}/users`);
        setRoleUsers(resp.data.data || []);
      }
    } catch {
      alert('Failed to change role');
    }
  };

  const filteredUsers = roleUsers.filter((u) => {
    if (!searchTerm) return true;
    const q = searchTerm.toLowerCase();
    return (
      u.firstName.toLowerCase().includes(q) ||
      u.lastName.toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.phone || '').includes(q)
    );
  });

  const totalUsers = roles.reduce((sum, r) => sum + r.userCount, 0);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <ShieldCheckIcon className="h-7 w-7 text-primary-600" />
            Role Management
          </h1>
          <p className="text-gray-500 mt-1">
            {roles.length} roles configured &middot; {totalUsers} total users
          </p>
          <p className="text-xs text-gray-400 mt-0.5">
            System roles are predefined. You can update display name and description only.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {roles.map((r) => (
          <div
            key={r.role}
            className={`p-4 rounded-xl border-2 text-left transition-all ${
              expandedRole === r.role
                ? 'border-primary-500 bg-primary-50'
                : 'border-gray-200 bg-white hover:border-gray-300'
            }`}
          >
            <div className="flex items-start justify-between gap-1">
              <button
                type="button"
                onClick={() => toggleRole(r.role)}
                className="flex-1 min-w-0 text-left"
              >
                <div className="text-2xl mb-1">{ROLE_ICONS[r.role] || '👤'}</div>
                <div className="font-semibold text-gray-900 text-sm">
                  {r.displayName ?? r.role.replace(/_/g, ' ')}
                </div>
                <div className="flex items-center gap-1 mt-1">
                  <UserGroupIcon className="h-4 w-4 text-gray-400" />
                  <span className="text-lg font-bold text-primary-700">{r.userCount}</span>
                </div>
              </button>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); openEditRole(r); }}
                className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded"
                title="Edit role"
              >
                <PencilIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Role Modal */}
      {editingRole && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Edit Role</h3>
              <button type="button" onClick={() => setEditingRole(null)} className="p-1 rounded hover:bg-gray-100">
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>
            <p className="text-sm text-gray-500 mb-3">Role key: <span className="font-mono">{editingRole.role}</span></p>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Display name</label>
                <input
                  type="text"
                  value={editDisplayName}
                  onChange={(e) => setEditDisplayName(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500"
                  placeholder="e.g. Administrator"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  rows={3}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500"
                  placeholder="Brief description of this role"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button
                type="button"
                onClick={() => setEditingRole(null)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveRole}
                disabled={savingRole}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
              >
                {savingRole ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}

      {expandedRole && (
        <Card>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <span className={`px-2 py-1 rounded text-xs font-bold ${ROLE_COLORS[expandedRole] || 'bg-gray-100 text-gray-700'}`}>
                  {roles.find((r) => r.role === expandedRole)?.displayName ?? expandedRole.replace(/_/g, ' ')}
                </span>
                Users
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {roles.find((r) => r.role === expandedRole)?.description}
              </p>
            </div>
          </div>

          <div className="relative mb-4">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search users by name, email, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full md:w-96 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {roleUsersLoading ? (
            <LoadingSpinner />
          ) : filteredUsers.length === 0 ? (
            <p className="text-gray-500 text-center py-6">No users found in this role.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">
                        {u.firstName} {u.lastName}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">{u.email}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{u.phone}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          u.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {changingRole?.userId === u.id ? (
                          <div className="flex items-center gap-2">
                            <select
                              value={newRole}
                              onChange={(e) => setNewRole(e.target.value)}
                              className="border border-gray-300 rounded px-2 py-1 text-sm"
                            >
                              <option value="">Select role...</option>
                              {roles
                                .filter((r) => r.role !== expandedRole)
                                .map((r) => (
                                  <option key={r.role} value={r.role}>
                                    {r.role.replace(/_/g, ' ')}
                                  </option>
                                ))}
                            </select>
                            <button
                              onClick={handleChangeRole}
                              disabled={!newRole}
                              className="text-xs px-2 py-1 bg-primary-600 text-white rounded hover:bg-primary-700 disabled:opacity-50"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => { setChangingRole(null); setNewRole(''); }}
                              className="text-xs px-2 py-1 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setChangingRole({ userId: u.id, currentRole: expandedRole })}
                            className="text-xs text-primary-600 hover:text-primary-800 hover:underline flex items-center gap-1"
                          >
                            <ChevronRightIcon className="h-3 w-3" />
                            Change Role
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
