import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const EMPTY = { name: '', username: '', password: '', role: 'staff', is_active: true };

const Users = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchUsers = async () => {
    const { data } = await api.get('/users');
    setUsers(data);
  };

  useEffect(() => { fetchUsers(); }, []);

  const openAdd = () => { setForm(EMPTY); setEditId(null); setError(''); };
  const openEdit = (u) => {
    setForm({ name: u.name, username: u.username, password: '', role: u.role, is_active: u.is_active });
    setEditId(u.id);
    setError('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (editId) await api.put(`/users/${editId}`, form);
      else await api.post('/users', form);
      fetchUsers();
      document.getElementById('userModalClose').click();
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving user');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (id === currentUser.id) return alert('Cannot delete your own account');
    if (!confirm('Delete this user?')) return;
    await api.delete(`/users/${id}`);
    fetchUsers();
  };

  const f = (k) => (e) => setForm({ ...form, [k]: k === 'is_active' ? e.target.checked : e.target.value });

  return (
    <div className="p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-0">User Management</h4>
          <p className="text-muted small mb-0">Manage system users and access levels</p>
        </div>
        <button className="btn btn-primary" data-bs-toggle="modal" data-bs-target="#userModal" onClick={openAdd}>
          <i className="bi bi-person-plus-fill me-1"></i> Add User
        </button>
      </div>

      <div className="card border-0 shadow-sm rounded-4">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th className="ps-4">Name</th>
                  <th>Username</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td className="ps-4 fw-semibold">
                      <div className="d-flex align-items-center gap-2">
                        <div className="rounded-circle bg-primary bg-opacity-10 d-flex align-items-center justify-content-center"
                          style={{ width: 34, height: 34 }}>
                          <i className="bi bi-person-fill text-primary"></i>
                        </div>
                        {u.name}
                        {u.id === currentUser.id && <span className="badge bg-info-subtle text-info ms-1">You</span>}
                      </div>
                    </td>
                    <td className="text-muted">{u.username}</td>
                    <td>
                      <span className={`badge ${u.role === 'admin' ? 'bg-warning text-dark' : 'bg-secondary'}`}>
                        {u.role.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${u.is_active ? 'bg-success' : 'bg-danger'}`}>
                        {u.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="small text-muted">{new Date(u.created_at).toLocaleDateString()}</td>
                    <td>
                      <button className="btn btn-sm btn-outline-primary me-1"
                        data-bs-toggle="modal" data-bs-target="#userModal" onClick={() => openEdit(u)}>
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(u.id)}
                        disabled={u.id === currentUser.id}>
                        <i className="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal */}
      <div className="modal fade" id="userModal" tabIndex="-1">
        <div className="modal-dialog modal-dialog-scrollable" style={{ maxHeight: '90vh' }}>
          <div className="modal-content rounded-4">
            <div className="modal-header bg-primary text-white rounded-top-4">
              <h5 className="modal-title"><i className="bi bi-person-gear me-2"></i>{editId ? 'Edit User' : 'Add User'}</h5>
              <button id="userModalClose" type="button" className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body" style={{ overflowY: 'auto', maxHeight: 'calc(90vh - 130px)' }}>
                {error && <div className="alert alert-danger py-2 small">{error}</div>}
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Full Name *</label>
                  <input className="form-control" value={form.name} onChange={f('name')} required />
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Username *</label>
                  <input className="form-control" value={form.username} onChange={f('username')}
                    required disabled={!!editId} />
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">
                    Password {editId && <span className="text-muted">(leave blank to keep current)</span>}
                  </label>
                  <input type="password" className="form-control" value={form.password}
                    onChange={f('password')} {...(!editId && { required: true })} />
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Role *</label>
                  <select className="form-select" value={form.role} onChange={f('role')}>
                    <option value="staff">Staff</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                {editId && (
                  <div className="form-check form-switch">
                    <input className="form-check-input" type="checkbox" checked={form.is_active} onChange={f('is_active')} />
                    <label className="form-check-label small">Active Account</label>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? <span className="spinner-border spinner-border-sm me-1" /> : null}
                  {editId ? 'Update User' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Users;
