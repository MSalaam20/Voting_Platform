import React, { useEffect, useState } from 'react';
import api from '../api';
import Alert from './Alert';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'election_officer',
    organizationId: '',
  });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/users');
      setUsers(res.data);
      setError(null);
    } catch (err) {
      setError('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    try {
      if (editingId) {
        await api.patch(`/admin/users/${editingId}`, {
          name: formData.name,
          email: formData.email,
          password: formData.password || undefined,
          role: formData.role,
        });
      } else {
        await api.post('/admin/users', {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: formData.role,
          organization_id: formData.organizationId || null,
        });
      }

      loadUsers();
      setShowForm(false);
      setEditingId(null);
      setFormData({
        name: '',
        email: '',
        password: '',
        role: 'election_officer',
        organizationId: '',
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save user');
    }
  };

  const handleEdit = (user) => {
    setFormData({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      organizationId: user.organization_id || '',
    });
    setEditingId(user.id);
    setShowForm(true);
  };

  const handleDelete = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;

    try {
      await api.delete(`/admin/users/${userId}`);
      loadUsers();
    } catch (err) {
      setError('Failed to delete user');
    }
  };

  const handleDeactivate = async (userId) => {
    try {
      await api.patch(`/admin/users/${userId}/deactivate`);
      loadUsers();
    } catch (err) {
      setError('Failed to deactivate user');
    }
  };

  const handleReactivate = async (userId) => {
    try {
      await api.patch(`/admin/users/${userId}/reactivate`);
      loadUsers();
    } catch (err) {
      setError('Failed to reactivate user');
    }
  };

  if (loading) return <p>Loading users...</p>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>User Management</h2>
        <button onClick={() => { setShowForm(!showForm); setEditingId(null); setFormData({ name: '', email: '', password: '', role: 'election_officer', organizationId: '' }); }}>
          {showForm ? 'Cancel' : 'Add User'}
        </button>
      </div>

      {error && <Alert type="error" message={error} />}

      {showForm && (
        <div className="card" style={{ marginBottom: '20px' }}>
          <h3>{editingId ? 'Edit User' : 'Create New User'}</h3>
          <form onSubmit={handleSubmit}>

            <label>Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              title="Full name of the admin user."
            />

            <label>Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
              title="Admin user's email address (must be unique)."
            />

            <label>Password {editingId && '(leave blank to keep current)'}</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required={!editingId}
              title={editingId ? "Enter a new password to change it, or leave blank to keep the current password." : "Set a secure password for the admin user."}
            />

            <label>Role</label>
            <select
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              title="Assign the user's role. Super Admins have full access; Org Admins manage their organization; Election Officers manage elections; Observers have read-only access."
            >
              <option value="superadmin">Super Admin</option>
              <option value="orgadmin">Org Admin</option>
              <option value="election_officer">Election Officer</option>
              <option value="observer">Observer</option>
            </select>

            <label>Organization ID (optional)</label>
            <input
              type="number"
              value={formData.organizationId}
              onChange={(e) => setFormData({ ...formData, organizationId: e.target.value })}
              placeholder="Leave blank for super admin"
              title="ID of the organization this admin belongs to. Leave blank for superadmin/global users."
            />

            <button type="submit">Save User</button>
          </form>
        </div>
      )}

      <div className="list">
        {users.map((user) => (
          <div key={user.id} className="list-item">
            <div style={{ flex: 1 }}>
              <strong>{user.name}</strong>
              <div className="muted">{user.email}</div>
              <div className="muted">Role: {user.role} | Active: {user.active ? '✓' : '✗'}</div>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => handleEdit(user)} style={{ padding: '8px 12px', fontSize: '12px' }}>Edit</button>
              {user.active ? (
                <button onClick={() => handleDeactivate(user.id)} style={{ padding: '8px 12px', fontSize: '12px', backgroundColor: '#f59e0b' }}>Deactivate</button>
              ) : (
                <button onClick={() => handleReactivate(user.id)} style={{ padding: '8px 12px', fontSize: '12px', backgroundColor: '#10b981' }}>Reactivate</button>
              )}
              <button onClick={() => handleDelete(user.id)} style={{ padding: '8px 12px', fontSize: '12px', backgroundColor: '#ef4444' }}>Delete</button>
            </div>
          </div>
        ))}
      </div>

      {users.length === 0 && <p>No users found. Create one to get started.</p>}
    </div>
  );
}
