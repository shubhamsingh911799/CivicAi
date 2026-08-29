import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Reusable ProtectedRoute Guard Component
 * @param {Array<string>} allowedRoles - Roles allowed to access this route
 */
const ProtectedRoute = ({ allowedRoles = [] }) => {
  const { user, isAuthenticated, loading, role } = useAuth();

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
        color: 'var(--accent-blue)',
        fontSize: '1.1rem',
        fontWeight: 600
      }}>
        Authenticating session...
      </div>
    );
  }

  // 1. Unauthenticated users -> Redirect to /login
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  // 2. Role Authorization Check: If user role is not allowed -> Redirect to their authorized home portal
  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    if (role === 'citizen') {
      return <Navigate to="/dashboard" replace />;
    } else if (role === 'authority') {
      return <Navigate to="/authority/dashboard" replace />;
    } else if (role === 'admin') {
      return <Navigate to="/admin/dashboard" replace />;
    }
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
