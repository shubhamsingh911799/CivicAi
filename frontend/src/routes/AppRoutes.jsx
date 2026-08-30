import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';
import { useAuth } from '../context/AuthContext';

// Eagerly loaded entry page
import LoginPage from '../pages/LoginPage';

// Route-level Code Splitting: Lazy-loaded pages
const DashboardPage = lazy(() => import('../pages/DashboardPage'));
const ReportIssuePage = lazy(() => import('../pages/ReportIssuePage'));
const ComplaintsPage = lazy(() => import('../pages/ComplaintsPage'));
const NotificationsPage = lazy(() => import('../pages/NotificationsPage'));
const AuthorityDashboardPage = lazy(() => import('../pages/AuthorityDashboardPage'));
const AuthorityComplaintDetailsPage = lazy(() => import('../pages/AuthorityComplaintDetailsPage'));
const AdminDashboardPage = lazy(() => import('../pages/AdminDashboardPage'));
const AdminComplaintDetailsPage = lazy(() => import('../pages/AdminComplaintDetailsPage'));

/**
 * Lightweight Page Fallback matching CivicAI visual identity
 */
const PageLoadingFallback = () => (
  <div style={{
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 'calc(100vh - 120px)',
    padding: '2rem',
    color: '#38bdf8',
    fontFamily: 'inherit'
  }}>
    <div style={{
      width: '42px',
      height: '42px',
      borderRadius: '50%',
      border: '3px solid rgba(56, 189, 248, 0.2)',
      borderTopColor: '#38bdf8',
      animation: 'civicSpin 0.8s linear infinite',
      marginBottom: '1rem'
    }} />
    <span style={{ fontSize: '0.875rem', fontWeight: 700, letterSpacing: '0.04em', color: '#94a3b8' }}>
      Loading CivicAI...
    </span>
    <style>{`
      @keyframes civicSpin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    `}</style>
  </div>
);

/**
 * Smart Root Redirect Component
 * Redirects "/" based on user authentication status and role
 */
const RootRedirect = () => {
  const { user, isAuthenticated, loading, role } = useAuth();

  if (loading) {
    return <PageLoadingFallback />;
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
    <Suspense fallback={<PageLoadingFallback />}>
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
          <Route path="/notifications" element={<NotificationsPage />} />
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
    </Suspense>
  );
};

export default AppRoutes;
