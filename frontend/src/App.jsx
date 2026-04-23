import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import './index.css';

import Login from './pages/Login';
import Register from './pages/Register';
import RatePage from './pages/RatePage';
import HomePage from './pages/HomePage';
import AppShell from './components/AppShell';

import StudentHome from './dashboards/StudentHome';
import WorkerDashboard from './dashboards/WorkerDashboard';
import WorkerProfile from './dashboards/WorkerProfile';
import AdminDashboard from './dashboards/AdminDashboard';
import FacultyDashboard from './dashboards/FacultyDashboard';
import LocationsPage from './pages/LocationsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import UsersPage from './pages/UsersPage';
import AdminTasksPage from './pages/AdminTasksPage';

const RoleRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="auth-page"><p style={{color:'var(--text-muted)'}}>Loading...</p></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
};

const HomeRedirect = () => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/home" replace />;
  const map = { student: '/student', mgs_worker: '/worker', admin: '/admin', faculty: '/faculty' };
  return <Navigate to={map[user.role] || '/home'} replace />;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/home" element={<HomePage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/rate/:locationId" element={<RatePage />} />
      <Route path="/" element={<HomeRedirect />} />

      <Route path="/student" element={
        <RoleRoute roles={['student']}>
          <AppShell><StudentHome /></AppShell>
        </RoleRoute>
      } />

      <Route path="/worker" element={
        <RoleRoute roles={['mgs_worker']}>
          <AppShell><WorkerDashboard /></AppShell>
        </RoleRoute>
      } />

      <Route path="/worker/profile" element={
        <RoleRoute roles={['mgs_worker']}>
          <AppShell><WorkerProfile /></AppShell>
        </RoleRoute>
      } />

      <Route path="/admin" element={
        <RoleRoute roles={['admin']}>
          <AppShell><AdminDashboard /></AppShell>
        </RoleRoute>
      } />

      <Route path="/admin/locations" element={
        <RoleRoute roles={['admin']}>
          <AppShell><LocationsPage /></AppShell>
        </RoleRoute>
      } />

      <Route path="/admin/analytics" element={
        <RoleRoute roles={['admin', 'faculty']}>
          <AppShell><AnalyticsPage /></AppShell>
        </RoleRoute>
      } />

      <Route path="/admin/users" element={
        <RoleRoute roles={['admin']}>
          <AppShell><UsersPage /></AppShell>
        </RoleRoute>
      } />

      <Route path="/admin/tasks" element={
        <RoleRoute roles={['admin']}>
          <AppShell><AdminTasksPage /></AppShell>
        </RoleRoute>
      } />

      <Route path="/faculty" element={
        <RoleRoute roles={['faculty']}>
          <AppShell><FacultyDashboard /></AppShell>
        </RoleRoute>
      } />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              fontFamily: 'Sora, sans-serif',
              fontSize: '13px',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              boxShadow: 'var(--shadow-md)',
            },
          }}
        />
        <SocketProvider>
          <AppRoutes />
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
