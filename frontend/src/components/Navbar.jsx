import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, role, department, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getPortalBrand = () => {
    if (!isAuthenticated) return 'CivicAI';
    if (role === 'authority') return 'CivicAI Authority Portal';
    if (role === 'admin') return 'CivicAI Admin Control';
    return 'CivicAI';
  };

  const getBrandDestination = () => {
    if (!isAuthenticated) return '/login';
    if (role === 'authority') return '/authority/dashboard';
    if (role === 'admin') return '/admin/dashboard';
    return '/dashboard';
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to={getBrandDestination()} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', textDecoration: 'none', color: 'inherit' }}>
          <span style={{
            fontSize: '1.4rem',
            fontWeight: 800,
            background: 'linear-gradient(135deg, var(--accent-blue) 0%, var(--accent-teal) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            {getPortalBrand()}
          </span>
        </Link>
      </div>

      {/* Role-Specific Nav Links */}
      <div className="navbar-links" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
        {isAuthenticated ? (
          <>
            {/* Citizen Links */}
            {role === 'citizen' && (
              <>
                <Link to="/dashboard" className="nav-link">Dashboard</Link>
                <Link to="/report" className="nav-link">Report Issue</Link>
                <Link to="/complaints" className="nav-link">My Complaints</Link>
              </>
            )}

            {/* Authority Links */}
            {role === 'authority' && (
              <>
                <Link to="/authority/dashboard" className="nav-link">Dashboard</Link>
                <Link to="/authority/dashboard" className="nav-link">Assigned Complaints</Link>
              </>
            )}

            {/* Admin Links */}
            {role === 'admin' && (
              <>
                <Link to="/admin/dashboard" className="nav-link">Dashboard</Link>
                <Link to="/admin/dashboard" className="nav-link">System Complaints</Link>
              </>
            )}

            {/* User Profile Pill & Logout */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginLeft: '1rem', paddingLeft: '1rem', borderLeft: '1px solid var(--border-color)' }}>
              {role === 'authority' && department && (
                <span className="badge badge-warning" style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}>
                  🏛️ {department}
                </span>
              )}
              {role === 'admin' && (
                <span className="badge badge-danger" style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}>
                  ⚡ ADMIN
                </span>
              )}

              <div style={{ textAlign: 'right', fontSize: '0.85rem' }}>
                <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{user.name}</div>
                <div style={{ color: 'var(--text-subtle)', fontSize: '0.75rem' }}>{user.email}</div>
              </div>

              <button
                className="btn btn-secondary"
                style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          </>
        ) : (
          <Link to="/login" className="btn btn-primary" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}>
            Sign In
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
