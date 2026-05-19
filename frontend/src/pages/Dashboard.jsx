import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const statusBadge = {
  pending: 'warning',
  processing: 'info',
  completed: 'success',
  cancelled: 'danger',
};

const PROVINCE_COLORS = {
  'Ilocos Norte': '#0d6efd',
  'Ilocos Sur':   '#6610f2',
  'La Union':     '#198754',
  'Pangasinan':   '#fd7e14',
  'Other':        '#6c757d',
};

const StatCard = ({ icon, label, value, color }) => (
  <div className="col-sm-6 col-xl-3">
    <div className={`card border-0 shadow-sm rounded-4 border-start border-4 border-${color}`}>
      <div className="card-body d-flex align-items-center gap-3 py-3">
        <div className={`rounded-3 bg-${color} bg-opacity-10 p-3`}>
          <i className={`bi ${icon} fs-4 text-${color}`}></i>
        </div>
        <div>
          <div className="text-muted small">{label}</div>
          <div className="fw-bold fs-4">{value ?? '—'}</div>
        </div>
      </div>
    </div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/transactions/stats').then(r => setStats(r.data)).catch(() => {});
  }, []);

  const male = stats?.genderStats?.find(g => g.gender?.toLowerCase() === 'male');
  const female = stats?.genderStats?.find(g => g.gender?.toLowerCase() === 'female');
  const totalGendered = (parseInt(male?.count || 0) + parseInt(female?.count || 0)) || 1;
  const malePct = Math.round((parseInt(male?.count || 0) / totalGendered) * 100);
  const femalePct = 100 - malePct;

  const totalOfw = stats?.provinceStats?.reduce((s, p) => s + parseInt(p.count), 0) || 1;
  const allProvinces = ['Ilocos Norte', 'Ilocos Sur', 'La Union', 'Pangasinan'];
  const provinceMap = Object.fromEntries((stats?.provinceStats || []).map(p => [p.province, parseInt(p.count)]));
  const mergedProvinces = allProvinces.map(name => ({ province: name, count: provinceMap[name] || 0 }));

  return (
    <div className="p-4">
      <div className="mb-4">
        <h4 className="fw-bold mb-0">Dashboard</h4>
        <p className="text-muted small mb-0">Welcome back, <strong>{user?.name}</strong></p>
      </div>

      {/* Stat Cards */}
      <div className="row g-3 mb-4">
        <StatCard icon="bi-people-fill" label="Total Clients" value={stats?.totalClients} color="primary" />
        <StatCard icon="bi-file-earmark-text-fill" label="Total Transactions" value={stats?.totalTransactions} color="info" />
        <StatCard icon="bi-hourglass-split" label="Pending" value={stats?.pendingTransactions} color="warning" />
        <StatCard icon="bi-check-circle-fill" label="Completed" value={stats?.completedTransactions} color="success" />
      </div>

      {/* Demographics Row */}
      <div className="row g-3 mb-4">

        {/* Gender */}
        <div className="col-md-4">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body">
              <h6 className="fw-bold mb-3">
                <i className="bi bi-gender-ambiguous me-2 text-primary"></i>Gender Distribution
              </h6>

              <div className="d-flex justify-content-around mb-3">
                <div className="text-center">
                  <div className="rounded-circle bg-primary bg-opacity-10 d-flex align-items-center justify-content-center mx-auto mb-1"
                    style={{ width: 56, height: 56 }}>
                    <i className="bi bi-gender-male fs-4 text-primary"></i>
                  </div>
                  <div className="fw-bold fs-5">{male?.count ?? 0}</div>
                  <div className="text-muted small">Male</div>
                </div>
                <div className="vr"></div>
                <div className="text-center">
                  <div className="rounded-circle bg-danger bg-opacity-10 d-flex align-items-center justify-content-center mx-auto mb-1"
                    style={{ width: 56, height: 56 }}>
                    <i className="bi bi-gender-female fs-4 text-danger"></i>
                  </div>
                  <div className="fw-bold fs-5">{female?.count ?? 0}</div>
                  <div className="text-muted small">Female</div>
                </div>
              </div>

              {/* Progress bar */}
              <div className="mb-1" style={{ fontSize: 12 }} >
                <div className="d-flex justify-content-between text-muted mb-1">
                  <span>Male {malePct}%</span>
                  <span>Female {femalePct}%</span>
                </div>
                <div className="progress rounded-pill" style={{ height: 10 }}>
                  <div className="progress-bar bg-primary" style={{ width: `${malePct}%` }}></div>
                  <div className="progress-bar bg-danger" style={{ width: `${femalePct}%` }}></div>
                </div>
              </div>

              {/* Other genders */}
              {stats?.genderStats?.filter(g => !['male','female'].includes(g.gender?.toLowerCase())).map(g => (
                <div key={g.gender} className="d-flex justify-content-between mt-2 small text-muted">
                  <span>{g.gender}</span><span className="fw-semibold">{g.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* OFWs per Province */}
        <div className="col-md-8">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-body">
              <h6 className="fw-bold mb-3">
                <i className="bi bi-geo-alt-fill me-2 text-primary"></i>OFWs per Province — Region 1
              </h6>

              {(!stats?.provinceStats || stats.provinceStats.length === 0) && (
                <p className="text-muted small">No OFW data yet. Add clients with Province and OFW employment status.</p>
              )}

              {mergedProvinces.map(p => {
                const pct = totalOfw > 0 ? Math.round((p.count / totalOfw) * 100) : 0;
                const color = PROVINCE_COLORS[p.province] || '#6c757d';
                return (
                  <div key={p.province} className="mb-3">
                    <div className="d-flex justify-content-between mb-1">
                      <span className="fw-semibold small">{p.province}</span>
                      <span className="small text-muted">{p.count} OFW{p.count !== 1 ? 's' : ''} ({pct}%)</span>
                    </div>
                    <div className="progress rounded-pill" style={{ height: 12 }}>
                      <div
                        className="progress-bar"
                        style={{ width: `${pct}%`, backgroundColor: color, minWidth: p.count > 0 ? 4 : 0 }}
                      ></div>
                    </div>
                  </div>
                );
              })}

              {/* Legend */}
              <div className="d-flex flex-wrap gap-2 mt-3">
                {allProvinces.map(name => (
                  <span key={name} className="badge rounded-pill"
                    style={{ backgroundColor: PROVINCE_COLORS[name], fontSize: 11 }}>
                    {name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="card border-0 shadow-sm rounded-4">
        <div className="card-header bg-white border-0 pt-3 pb-0">
          <h6 className="fw-bold mb-0"><i className="bi bi-clock-history me-2 text-primary"></i>Recent Transactions</h6>
        </div>
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th className="ps-4">Reference No.</th>
                  <th>Client</th>
                  <th>Service</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {stats?.recentTransactions?.length === 0 && (
                  <tr><td colSpan={5} className="text-center text-muted py-4">No transactions yet</td></tr>
                )}
                {stats?.recentTransactions?.map((t, i) => (
                  <tr key={i}>
                    <td className="ps-4"><span className="badge bg-light text-dark border">{t.reference_no}</span></td>
                    <td>{t.first_name} {t.last_name}</td>
                    <td>{t.service_type}</td>
                    <td><span className={`badge bg-${statusBadge[t.status]}`}>{t.status}</span></td>
                    <td className="text-muted small">{new Date(t.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
