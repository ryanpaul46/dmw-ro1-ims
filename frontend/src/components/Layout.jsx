import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

const Layout = () => (
  <div className="d-flex" style={{ minHeight: '100vh' }}>
    <Sidebar />
    <main className="flex-grow-1 bg-light overflow-auto">
      <Outlet />
    </main>
  </div>
);

export default Layout;
