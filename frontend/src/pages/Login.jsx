import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const Login = () => {
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', form);
      login(data.token, data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-5 col-lg-4">
            <div className="card shadow-lg border-0 rounded-4">
              <div className="card-body p-5">
                {/* Logo */}
                <div className="d-flex justify-content-center mb-3">
                  <img
                    src="/dmw-logo.png"
                    alt="DMW Logo"
                    style={{ width: 110, objectFit: 'contain' }}
                  />
                </div>

                <div className="text-center mb-4">
                  <h5 className="fw-bold text-primary mb-0">Department of Migrant Workers</h5>
                  <p className="text-muted mb-0" style={{ fontSize: 13 }}>Regional Office 1 — Ilocos Region</p>
                  <hr />
                  <h6 className="fw-semibold text-dark">Information Management System</h6>
                </div>

                {error && <div className="alert alert-danger py-2 small">{error}</div>}

                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label fw-semibold small">Username</label>
                    <div className="input-group">
                      <span className="input-group-text"><i className="bi bi-person-fill"></i></span>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Enter username"
                        value={form.username}
                        onChange={e => setForm({ ...form, username: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div className="mb-4">
                    <label className="form-label fw-semibold small">Password</label>
                    <div className="input-group">
                      <span className="input-group-text"><i className="bi bi-lock-fill"></i></span>
                      <input
                        type="password"
                        className="form-control"
                        placeholder="Enter password"
                        value={form.password}
                        onChange={e => setForm({ ...form, password: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <button className="btn btn-primary w-100 fw-semibold" disabled={loading}>
                    {loading ? <span className="spinner-border spinner-border-sm me-2" /> : <i className="bi bi-box-arrow-in-right me-2"></i>}
                    {loading ? 'Signing in...' : 'Sign In'}
                  </button>
                </form>

                <p className="text-center text-muted mt-4 mb-0" style={{ fontSize: 11 }}>
                  © {new Date().getFullYear()} DMW Regional Office 1
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
