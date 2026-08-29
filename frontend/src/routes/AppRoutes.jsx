import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';
import { useAuth } from '../context/AuthContext';

// Pages
import LoginPage from '../pages/LoginPage';
import DashboardPage from '../pages/DashboardPage';
import ReportIssuePage from '../pages/ReportIssuePage';
import ComplaintsPage from '../pages/ComplaintsPage';
import AuthorityDashboardPage from '../pages/AuthorityDashboardPage';
import AuthorityComplaintDetailsPage from '../pages/AuthorityComplaintDetailsPage';
import AdminDashboardPage from '../pages/AdminDashboardPage';
import AdminComplaintDetailsPage from '../pages/AdminComplaintDetailsPage';

/**
 * Smart Root Redirect Component
 * Redirects "/" based on user authentication status and role
 */
const RootRedirect = () => {
  const { user, isAuthenticated, loading, role } = useAuth();

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--accent-blue)' }}>Loading CivicAI...</div>;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (role === 'authority') {
    return <Navigate to="/authority/dashboard" replace />;
  } else if (role === 'admin') {
    return <Navigate to="/admin/dashboard" replace />;
  }
  return <Navigate to="/dashboard" replace />;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Root Smart Redirect */}
      <Route path="/" element={<RootRedirect />} />

      {/* Public Login Route */}
      <Route path="/login" element={<LoginPage />} />

      {/* Citizen Portal Routes (Restricted to role === 'citizen') */}
      <Route element={<ProtectedRoute allowedRoles={['citizen']} />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/report" element={<ReportIssuePage />} />
        <Route path="/complaints" element={<ComplaintsPage />} />
        <Route path="/complaints/:id" element={<ComplaintsPage />} />
      </Route>

      {/* Authority Portal Routes (Restricted to role === 'authority') */}
      <Route element={<ProtectedRoute allowedRoles={['authority']} />}>
        <Route path="/authority" element={<Navigate to="/authority/dashboard" replace />} />
        <Route path="/authority/dashboard" element={<AuthorityDashboardPage />} />
        <Route path="/authority/complaints/:id" element={<AuthorityComplaintDetailsPage />} />
      </Route>

      {/* Admin Portal Routes (Restricted to role === 'admin') */}
      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
        <Route path="/admin/complaints/:id" element={<AdminComplaintDetailsPage />} />
      </Route>

      {/* Fallback Wildcard */}
      <Route path="*" element={<RootRedirect />} />
    </Routes>
  );
};

export default AppRoutes;
