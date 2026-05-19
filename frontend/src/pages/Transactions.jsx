import { useEffect, useState, useCallback } from 'react';
import api from '../api/axios';

const statusBadge = { pending: 'warning', processing: 'info', completed: 'success', cancelled: 'danger' };

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/transactions');
      setTransactions(data);
    } catch {
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/transactions/${id}`, { status });
      setTransactions(prev => prev.map(t => t.id === id ? { ...t, status } : t));
    } catch {}
  };

  const filtered = filter === 'all' ? transactions : transactions.filter(t => t.status === filter);

  return (
    <div className="p-4">
      <div className="mb-4">
        <h4 className="fw-bold mb-0">Transactions</h4>
        <p className="text-muted small mb-0">All service transactions across clients</p>
      </div>

      <div className="card border-0 shadow-sm rounded-4">
        <div className="card-body">
          <div className="d-flex gap-2 mb-3 flex-wrap">
            {['all', 'pending', 'processing', 'completed', 'cancelled'].map(s => (
              <button key={s} onClick={() => setFilter(s)}
                className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-outline-secondary'}`}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
                <span className="badge bg-white text-dark ms-1">
                  {s === 'all' ? transactions.length : transactions.filter(t => t.status === s).length}
                </span>
              </button>
            ))}
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" />
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Reference No.</th>
                    <th>Client</th>
                    <th>Service</th>
                    <th>Remarks</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Update Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 && (
                    <tr><td colSpan={7} className="text-center text-muted py-4">No transactions found</td></tr>
                  )}
                  {filtered.map(t => (
                    <tr key={t.id}>
                      <td><span className="badge bg-light text-dark border">{t.reference_no}</span></td>
                      <td className="fw-semibold small">{t.last_name}, {t.first_name}</td>
                      <td className="small">{t.service_type}</td>
                      <td className="small text-muted">{t.remarks || '—'}</td>
                      <td><span className={`badge bg-${statusBadge[t.status]}`}>{t.status}</span></td>
                      <td className="small text-muted">{new Date(t.created_at).toLocaleDateString()}</td>
                      <td>
                        <select className="form-select form-select-sm" style={{ width: 130 }}
                          value={t.status} onChange={e => updateStatus(t.id, e.target.value)}>
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Transactions;
