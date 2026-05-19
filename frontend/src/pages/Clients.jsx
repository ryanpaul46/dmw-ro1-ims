import { useEffect, useState, useCallback } from 'react';
import api from '../api/axios';
import { usePSGC } from '../api/usePSGC';

const EMPTY = {
  first_name: '', last_name: '', middle_name: '', birthdate: '', gender: '',
  civil_status: '', nationality: 'Filipino', barangay: '', municipality: '', province: '',
  contact_no: '', email: '', passport_no: '', destination_country: '',
  employment_status: '', employer_name: '', notes: '',
};

const Clients = () => {
  const [clients, setClients] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [viewClient, setViewClient] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [txForm, setTxForm] = useState({ service_type: '', remarks: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const limit = 10;

  const fetchClients = useCallback(async () => {
    try {
      const { data } = await api.get('/clients', { params: { search, page, limit } });
      setClients(data.data);
      setTotal(data.total);
    } catch {}
  }, [search, page]);

  useEffect(() => { fetchClients(); }, [fetchClients]);

  const openAdd = () => { setForm(EMPTY); setEditId(null); setError(''); };
  const openEdit = (c) => {
    setForm({
      ...c,
      birthdate: c.birthdate ? c.birthdate.split('T')[0] : '',
      barangay: c.barangay || '',
      municipality: c.municipality || '',
      province: c.province || '',
    });
    setEditId(c.id);
    setError('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (editId) await api.put(`/clients/${editId}`, form);
      else await api.post('/clients', form);
      fetchClients();
      document.getElementById('clientModalClose').click();
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving client');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this client record?')) return;
    await api.delete(`/clients/${id}`);
    fetchClients();
  };

  const openView = async (c) => {
    setViewClient(c);
    setTxForm({ service_type: '', remarks: '' });
    const { data } = await api.get(`/transactions/client/${c.id}`);
    setTransactions(data);
  };

  const addTransaction = async (e) => {
    e.preventDefault();
    await api.post('/transactions', { client_id: viewClient.id, ...txForm });
    setTxForm({ service_type: '', remarks: '' });
    const { data } = await api.get(`/transactions/client/${viewClient.id}`);
    setTransactions(data);
  };

  const updateTxStatus = async (id, status) => {
    await api.put(`/transactions/${id}`, { status });
    const { data } = await api.get(`/transactions/client/${viewClient.id}`);
    setTransactions(data);
  };

  const totalPages = Math.ceil(total / limit);
  const f = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const { municipalities, barangays, loadingMun, loadingBrgy } = usePSGC(form.province, form.municipality);

  const handleProvinceChange = (e) => {
    setForm({ ...form, province: e.target.value, municipality: '', barangay: '' });
  };

  const handleMunicipalityChange = (e) => {
    setForm({ ...form, municipality: e.target.value, barangay: '' });
  };

  const statusBadge = { pending: 'warning', processing: 'info', completed: 'success', cancelled: 'danger' };

  const services = [
    'OEC Processing', 'OWWA Membership', 'Pre-Departure Orientation Seminar',
    'Legal Assistance', 'Reintegration Program', 'Document Verification',
    'Complaint Filing', 'Other Services',
  ];

  return (
    <div className="p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-0">Client Records</h4>
          <p className="text-muted small mb-0">{total} total records</p>
        </div>
        <button className="btn btn-primary" data-bs-toggle="modal" data-bs-target="#clientModal" onClick={openAdd}>
          <i className="bi bi-plus-lg me-1"></i> Add Client
        </button>
      </div>

      <div className="card border-0 shadow-sm rounded-4">
        <div className="card-body">
          <div className="row mb-3">
            <div className="col-md-5">
              <div className="input-group">
                <span className="input-group-text"><i className="bi bi-search"></i></span>
                <input className="form-control" placeholder="Search by name or reference no..."
                  value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
              </div>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead className="table-light">
                <tr>
                  <th>Reference No.</th>
                  <th>Full Name</th>
                  <th>Contact</th>
                  <th>Destination</th>
                  <th>Status</th>
                  <th>Registered</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {clients.length === 0 && (
                  <tr><td colSpan={7} className="text-center text-muted py-4">No records found</td></tr>
                )}
                {clients.map(c => (
                  <tr key={c.id}>
                    <td><span className="badge bg-light text-dark border">{c.reference_no}</span></td>
                    <td className="fw-semibold">{c.last_name}, {c.first_name} {c.middle_name}</td>
                    <td className="small text-muted">{c.contact_no}</td>
                    <td>{c.destination_country}</td>
                    <td><span className="badge bg-success-subtle text-success">{c.employment_status}</span></td>
                    <td className="small text-muted">{new Date(c.date_registered).toLocaleDateString()}</td>
                    <td>
                      <button className="btn btn-sm btn-outline-info me-1"
                        data-bs-toggle="modal" data-bs-target="#viewModal" onClick={() => openView(c)}>
                        <i className="bi bi-eye"></i>
                      </button>
                      <button className="btn btn-sm btn-outline-primary me-1"
                        data-bs-toggle="modal" data-bs-target="#clientModal" onClick={() => openEdit(c)}>
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(c.id)}>
                        <i className="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <nav className="d-flex justify-content-end">
              <ul className="pagination pagination-sm mb-0">
                <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
                  <button className="page-link" onClick={() => setPage(p => p - 1)}>‹</button>
                </li>
                {[...Array(totalPages)].map((_, i) => (
                  <li key={i} className={`page-item ${page === i + 1 ? 'active' : ''}`}>
                    <button className="page-link" onClick={() => setPage(i + 1)}>{i + 1}</button>
                  </li>
                ))}
                <li className={`page-item ${page === totalPages ? 'disabled' : ''}`}>
                  <button className="page-link" onClick={() => setPage(p => p + 1)}>›</button>
                </li>
              </ul>
            </nav>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      <div className="modal fade" id="clientModal" tabIndex="-1">
        <div className="modal-dialog modal-xl modal-dialog-scrollable" style={{ maxHeight: '90vh' }}>
          <div className="modal-content rounded-4">
            <div className="modal-header bg-primary text-white rounded-top-4">
              <h5 className="modal-title"><i className="bi bi-person-fill me-2"></i>{editId ? 'Edit Client' : 'Add New Client'}</h5>
              <button id="clientModalClose" type="button" className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body" style={{ overflowY: 'auto', maxHeight: 'calc(90vh - 130px)' }}>
                {error && <div className="alert alert-danger py-2 small">{error}</div>}
                <h6 className="fw-bold text-primary mb-3">Personal Information</h6>
                <div className="row g-3 mb-3">
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">First Name *</label>
                    <input className="form-control" value={form.first_name} onChange={f('first_name')} required />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Last Name *</label>
                    <input className="form-control" value={form.last_name} onChange={f('last_name')} required />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Middle Name</label>
                    <input className="form-control" value={form.middle_name} onChange={f('middle_name')} />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label small fw-semibold">Birthdate</label>
                    <input type="date" className="form-control" value={form.birthdate} onChange={f('birthdate')} />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label small fw-semibold">Gender</label>
                    <select className="form-select" value={form.gender} onChange={f('gender')}>
                      <option value="">Select</option>
                      <option>Male</option><option>Female</option><option>Other</option>
                    </select>
                  </div>
                  <div className="col-md-3">
                    <label className="form-label small fw-semibold">Civil Status</label>
                    <select className="form-select" value={form.civil_status} onChange={f('civil_status')}>
                      <option value="">Select</option>
                      <option>Single</option><option>Married</option><option>Widowed</option><option>Separated</option>
                    </select>
                  </div>
                  <div className="col-md-3">
                    <label className="form-label small fw-semibold">Nationality</label>
                    <input className="form-control" value={form.nationality} onChange={f('nationality')} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Province</label>
                    <select className="form-select" value={form.province} onChange={handleProvinceChange}>
                      <option value="">Select Province</option>
                      <option>Ilocos Norte</option>
                      <option>Ilocos Sur</option>
                      <option>La Union</option>
                      <option>Pangasinan</option>
                    </select>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Municipality / City</label>
                    <select className="form-select" value={form.municipality} onChange={handleMunicipalityChange}
                      disabled={!form.province || loadingMun}>
                      <option value="">
                        {loadingMun ? 'Loading...' : form.province ? 'Select Municipality/City' : 'Select province first'}
                      </option>
                      {municipalities.map(m => (
                        <option key={m.code} value={m.name}>{m.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Barangay</label>
                    <select className="form-select" value={form.barangay} onChange={f('barangay')}
                      disabled={!form.municipality || loadingBrgy}>
                      <option value="">
                        {loadingBrgy ? 'Loading...' : form.municipality ? 'Select Barangay' : 'Select municipality first'}
                      </option>
                      {barangays.map(b => (
                        <option key={b.code} value={b.name}>{b.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-3">
                    <label className="form-label small fw-semibold">Contact No.</label>
                    <input className="form-control" value={form.contact_no} onChange={f('contact_no')} />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label small fw-semibold">Email</label>
                    <input type="email" className="form-control" value={form.email} onChange={f('email')} />
                  </div>
                </div>

                <h6 className="fw-bold text-primary mb-3 mt-2">Employment Information</h6>
                <div className="row g-3">
                  <div className="col-md-3">
                    <label className="form-label small fw-semibold">Passport No.</label>
                    <input className="form-control" value={form.passport_no} onChange={f('passport_no')} />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label small fw-semibold">Destination Country</label>
                    <input className="form-control" value={form.destination_country} onChange={f('destination_country')} />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label small fw-semibold">Employment Status</label>
                    <select className="form-select" value={form.employment_status} onChange={f('employment_status')}>
                      <option value="">Select</option>
                      <option>OFW</option><option>Returning OFW</option><option>Applicant</option><option>Other</option>
                    </select>
                  </div>
                  <div className="col-md-3">
                    <label className="form-label small fw-semibold">Employer Name</label>
                    <input className="form-control" value={form.employer_name} onChange={f('employer_name')} />
                  </div>
                  <div className="col-12">
                    <label className="form-label small fw-semibold">Notes</label>
                    <textarea className="form-control" rows={2} value={form.notes} onChange={f('notes')} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? <span className="spinner-border spinner-border-sm me-1" /> : null}
                  {editId ? 'Update Client' : 'Save Client'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* View / Transactions Modal */}
      <div className="modal fade" id="viewModal" tabIndex="-1">
        <div className="modal-dialog modal-lg modal-dialog-scrollable" style={{ maxHeight: '90vh' }}>
          <div className="modal-content rounded-4">
            <div className="modal-header bg-info text-white rounded-top-4">
              <h5 className="modal-title"><i className="bi bi-person-lines-fill me-2"></i>Client Details</h5>
              <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
            </div>
            <div className="modal-body" style={{ overflowY: 'auto', maxHeight: 'calc(90vh - 60px)' }}>
              {viewClient && (
                <>
                  <div className="row g-2 mb-3">
                    <div className="col-12">
                      <span className="badge bg-primary fs-6">{viewClient.reference_no}</span>
                    </div>
                    {[
                      ['Full Name', `${viewClient.last_name}, ${viewClient.first_name} ${viewClient.middle_name || ''}`],
                      ['Gender', viewClient.gender], ['Civil Status', viewClient.civil_status],
                      ['Birthdate', viewClient.birthdate ? new Date(viewClient.birthdate).toLocaleDateString() : '—'],
                      ['Contact', viewClient.contact_no], ['Email', viewClient.email],
                      ['Barangay', viewClient.barangay],
                      ['Municipality / City', viewClient.municipality],
                      ['Province', viewClient.province],
                      ['Full Address', viewClient.address], ['Passport No.', viewClient.passport_no],
                      ['Destination', viewClient.destination_country], ['Employment', viewClient.employment_status],
                      ['Employer', viewClient.employer_name],
                    ].map(([label, val]) => (
                      <div key={label} className="col-md-6">
                        <small className="text-muted">{label}</small>
                        <div className="fw-semibold small">{val || '—'}</div>
                      </div>
                    ))}
                  </div>

                  <hr />
                  <h6 className="fw-bold text-primary mb-3">Transactions</h6>

                  <form onSubmit={addTransaction} className="row g-2 mb-3">
                    <div className="col-md-5">
                      <select className="form-select form-select-sm" value={txForm.service_type}
                        onChange={e => setTxForm({ ...txForm, service_type: e.target.value })} required>
                        <option value="">Select Service</option>
                        {services.map(s => <option key={s}>{s}</option>)}
                      </select>
                    </div>
                    <div className="col-md-5">
                      <input className="form-control form-control-sm" placeholder="Remarks (optional)"
                        value={txForm.remarks} onChange={e => setTxForm({ ...txForm, remarks: e.target.value })} />
                    </div>
                    <div className="col-md-2">
                      <button className="btn btn-primary btn-sm w-100" type="submit">Add</button>
                    </div>
                  </form>

                  {transactions.length === 0 && <p className="text-muted small">No transactions yet.</p>}
                  {transactions.map(t => (
                    <div key={t.id} className="card border-0 bg-light rounded-3 mb-2 p-2">
                      <div className="d-flex justify-content-between align-items-start">
                        <div>
                          <div className="fw-semibold small">{t.service_type}</div>
                          {t.remarks && <div className="text-muted" style={{ fontSize: 12 }}>{t.remarks}</div>}
                          <div className="text-muted" style={{ fontSize: 11 }}>{new Date(t.created_at).toLocaleString()}</div>
                        </div>
                        <div className="d-flex align-items-center gap-1">
                          <span className={`badge bg-${statusBadge[t.status]}`}>{t.status}</span>
                          <select className="form-select form-select-sm" style={{ width: 120 }}
                            value={t.status} onChange={e => updateTxStatus(t.id, e.target.value)}>
                            <option value="pending">Pending</option>
                            <option value="processing">Processing</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Clients;
