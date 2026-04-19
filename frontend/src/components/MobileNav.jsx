import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

const navByRole = {
  student: [{ label: 'Rate Areas', to: '/student' }],
  mgs_worker: [
    { label: 'My Tasks', to: '/worker' },
    { label: 'My Profile', to: '/worker/profile' },
  ],
  admin: [
    { label: 'Dashboard', to: '/admin' },
    { label: 'Locations', to: '/admin/locations' },
    { label: 'Analytics', to: '/admin/analytics' },
    { label: 'Users', to: '/admin/users' },
    { label: 'Tasks', to: '/admin/tasks' },
  ],
  faculty: [
    { label: 'Report Issue', to: '/faculty' },
    { label: 'Analytics', to: '/admin/analytics' },
  ],
};

export default function MobileNav() {
  const { user, logout } = useAuth();
  const { pendingCount } = useSocket();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const nav = navByRole[user?.role] || [];

  return (
    <>
      <div style={{
        display: 'none',
        position: 'fixed', top: 0, left: 0, right: 0,
        height: 52, background: 'white',
        borderBottom: '1px solid var(--border)',
        alignItems: 'center', justifyContent: 'space-between',
        padding: '0 16px', zIndex: 50,
      }} className="mobile-topbar">
        <span style={{ fontWeight: 600, fontSize: 14 }}>CampusClean</span>
        <button onClick={() => setOpen(true)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
          {pendingCount > 0 && <span className="notif-dot" />}
          <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
          </svg>
        </button>
      </div>

      {open && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100 }}>
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.3)' }} onClick={() => setOpen(false)} />
          <div style={{
            position: 'absolute', top: 0, right: 0, bottom: 0,
            width: 240, background: 'white', padding: '24px 0',
            display: 'flex', flexDirection: 'column',
            boxShadow: '-4px 0 20px rgba(0,0,0,0.1)',
          }}>
            <div style={{ padding: '0 20px 20px', borderBottom: '1px solid var(--border)', marginBottom: 12 }}>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{user?.name}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'capitalize' }}>{user?.role?.replace('_', ' ')}</div>
            </div>
            {nav.map(item => (
              <NavLink key={item.to} to={item.to} end
                className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                onClick={() => setOpen(false)}>
                {item.label}
                {item.label === 'My Tasks' && pendingCount > 0 && <span className="notif-dot" />}
              </NavLink>
            ))}
            <div style={{ marginTop: 'auto', borderTop: '1px solid var(--border)', paddingTop: 12 }}>
              <button className="nav-item" style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer' }}
                onClick={() => { logout(); navigate('/login'); }}>
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
