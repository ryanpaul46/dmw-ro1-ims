import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  const navItems = [
    { to: '/dashboard', icon: 'bi-speedometer2', label: 'Dashboard' },
    { to: '/clients', icon: 'bi-people-fill', label: 'Client Records' },
    { to: '/transactions', icon: 'bi-file-earmark-text-fill', label: 'Transactions' },
    ...(user?.role === 'admin' ? [{ to: '/users', icon: 'bi-person-gear', label: 'User Management' }] : []),
  ];

  return (
    <div className="d-flex flex-column bg-primary text-white" style={{ width: 260, minHeight: '100vh' }}>
      {/* Logo Area */}
      <div className="p-3 border-bottom border-primary-subtle">
        <div className="d-flex align-items-center gap-2 mb-1">
          <img
            src="/dmw-logo.png"
            alt="DMW Logo"
            style={{ width: 48, height: 48, objectFit: 'contain', background: 'white', borderRadius: '50%', padding: 2 }}
          />
          <div>
            <div className="fw-bold lh-sm" style={{ fontSize: 13 }}>Department of</div>
            <div className="fw-bold lh-sm" style={{ fontSize: 13 }}>Migrant Workers</div>
            <div className="text-warning fw-semibold" style={{ fontSize: 11 }}>Regional Office 1</div>
          </div>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-grow-1 p-2 pt-3">
        {navItems.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `d-flex align-items-center gap-2 px-3 py-2 mb-1 rounded text-decoration-none fw-medium transition
               ${isActive ? 'bg-white text-primary' : 'text-white hover-sidebar'}`
            }
            style={{ fontSize: 14 }}
          >
            <i className={`bi ${icon} fs-5`}></i>
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User Info & Logout */}
      <div className="p-3 border-top border-primary-subtle">
        <div className="d-flex align-items-center gap-2 mb-2">
          <div className="rounded-circle bg-warning d-flex align-items-center justify-content-center"
            style={{ width: 36, height: 36 }}>
            <i className="bi bi-person-fill text-dark"></i>
          </div>
          <div>
            <div className="fw-semibold lh-sm" style={{ fontSize: 13 }}>{user?.name}</div>
            <span className={`badge ${user?.role === 'admin' ? 'bg-warning text-dark' : 'bg-light text-dark'}`}
              style={{ fontSize: 10 }}>
              {user?.role?.toUpperCase()}
            </span>
          </div>
        </div>
        <button className="btn btn-outline-light btn-sm w-100" onClick={handleLogout}>
          <i className="bi bi-box-arrow-right me-1"></i> Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
