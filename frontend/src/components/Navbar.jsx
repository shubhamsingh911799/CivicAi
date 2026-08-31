import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getUnreadCount } from '../services/notificationService';
import civicaiLogo from '../assets/civicai-logo.webp';
import './Navbar.css';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, role, department, logout, clearSessionData } = useAuth();
  const isLoginPage = location.pathname === '/login';

  const [theme, setTheme] = React.useState(() => localStorage.getItem('civic_theme') || 'dark');
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [unreadCount, setUnreadCount] = React.useState(0);

  // Notification Polling Optimization with Tab Visibility & Value Comparison Guard
  React.useEffect(() => {
    if (!isAuthenticated) {
      setUnreadCount(0);
      return;
    }

    const checkAndSetUnread = () => {
      if (document.visibilityState === 'hidden') return;
      const latestCount = getUnreadCount();
      setUnreadCount(prev => (prev !== latestCount ? latestCount : prev));
    };

    checkAndSetUnread();

    const intervalId = setInterval(checkAndSetUnread, 3000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        const latestCount = getUnreadCount();
        setUnreadCount(prev => (prev !== latestCount ? latestCount : prev));
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isAuthenticated, location.pathname]);

  React.useEffect(() => {
    if (theme === 'light') {
      document.body.classList.add('light-theme-active');
      document.body.classList.remove('dark-theme-active');
    } else {
      document.body.classList.add('dark-theme-active');
      document.body.classList.remove('light-theme-active');
    }
    localStorage.setItem('civic_theme', theme);
  }, [theme]);

  // Close mobile menu on route change
  React.useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Lock background scroll when mobile menu is open
  React.useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleLogout = () => {
    setMobileMenuOpen(false);
    logout();
    navigate('/login');
  };

  const getBrandDestination = () => {
    if (!isAuthenticated) return '/login';
    if (role === 'authority') return '/authority/dashboard';
    if (role === 'admin') return '/admin/dashboard';
    return '/dashboard';
  };

  const getInitials = (name) => {
    if (!name) return 'C';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  if (isLoginPage) return null;

  return (
    <header className="civic-glass-navbar">
      <div className="navbar-container">
        {/* BRAND LEFT */}
        <div className="navbar-brand-section">
          <Link to={getBrandDestination()} className="navbar-logo-link" onClick={() => setMobileMenuOpen(false)}>
            <img src={civicaiLogo} alt="CivicAI Logo" className="navbar-logo-img" />
          </Link>
          <div className="navbar-system-status">
            <span className="system-status-dot" />
            <span className="system-status-text">AI System Online</span>
          </div>
        </div>

        {/* NAVIGATION CENTER (DESKTOP) */}
        {isAuthenticated && (
          <nav className="navbar-nav-menu desktop-nav-only">
            {role === 'citizen' && (
              <>
                <Link
                  to="/dashboard"
                  className={`nav-menu-item ${location.pathname === '/dashboard' ? 'active' : ''}`}
                >
                  <svg className="nav-menu-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="3" width="7" height="7" rx="1" />
                    <rect x="14" y="3" width="7" height="7" rx="1" />
                    <rect x="14" y="14" width="7" height="7" rx="1" />
                    <rect x="3" y="14" width="7" height="7" rx="1" />
                  </svg>
                  <span>Dashboard</span>
                </Link>

                <Link
                  to="/report"
                  className={`nav-menu-item ${location.pathname === '/report' ? 'active' : ''}`}
                >
                  <svg className="nav-menu-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Report Issue</span>
                </Link>

                <Link
                  to="/complaints"
                  className={`nav-menu-item ${location.pathname === '/complaints' ? 'active' : ''}`}
                >
                  <svg className="nav-menu-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  <span>My Reports</span>
                </Link>

                <Link
                  to="/notifications"
                  className={`nav-menu-item ${location.pathname === '/notifications' ? 'active' : ''}`}
                >
                  <div className="nav-icon-relative">
                    <svg className="nav-menu-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                    {unreadCount > 0 && <span className="notification-unread-dot" />}
                  </div>
                  <span>Notifications</span>
                </Link>
              </>
            )}

            {role === 'authority' && (
              <>
                <a href="#dashboard" className={`nav-menu-item ${!location.hash || location.hash === '#dashboard' ? 'active' : ''}`}>
                  <span>Dashboard</span>
                </a>
                <a href="#reports" className={`nav-menu-item ${location.hash === '#reports' ? 'active' : ''}`}>
                  <span>Reports</span>
                </a>
                <a href="#queue" className={`nav-menu-item ${location.hash === '#queue' ? 'active' : ''}`}>
                  <span>Priority Queue</span>
                </a>
                <a href="#map" className={`nav-menu-item ${location.hash === '#map' ? 'active' : ''}`}>
                  <span>Map</span>
                </a>
                <a href="#analytics" className={`nav-menu-item ${location.hash === '#analytics' ? 'active' : ''}`}>
                  <span>Analytics</span>
                </a>
              </>
            )}

            {role === 'admin' && (
              <>
                <a href="#overview" className={`nav-menu-item ${!location.hash || location.hash === '#overview' ? 'active' : ''}`}>
                  <span>Overview</span>
                </a>
                <a href="#reports" className={`nav-menu-item ${location.hash === '#reports' ? 'active' : ''}`}>
                  <span>Reports</span>
                </a>
                <a href="#authorities" className={`nav-menu-item ${location.hash === '#authorities' ? 'active' : ''}`}>
                  <span>Authorities</span>
                </a>
                <a href="#citizens" className={`nav-menu-item ${location.hash === '#citizens' ? 'active' : ''}`}>
                  <span>Citizens</span>
                </a>
                <a href="#aisystems" className={`nav-menu-item ${location.hash === '#aisystems' ? 'active' : ''}`}>
                  <span>AI Systems</span>
                </a>
                <a href="#analytics" className={`nav-menu-item ${location.hash === '#analytics' ? 'active' : ''}`}>
                  <span>Analytics</span>
                </a>
              </>
            )}
          </nav>
        )}

        {/* USER PROFILE & ACTIONS RIGHT */}
        <div className="navbar-right-section">
          {/* Notification Icon visible on Mobile header bar for citizen */}
          {isAuthenticated && role === 'citizen' && (
            <Link
              to="/notifications"
              className="mobile-header-notification-btn"
              title="Notifications"
              onClick={() => setMobileMenuOpen(false)}
            >
              <div className="nav-icon-relative">
                <svg className="nav-menu-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                {unreadCount > 0 && <span className="notification-unread-dot" />}
              </div>
            </Link>
          )}

          {isAuthenticated ? (
            <div
              className="navbar-user-profile clickable-mobile-profile"
              onClick={() => setMobileMenuOpen(prev => !prev)}
              title="User Profile Menu"
            >
              <div className="user-avatar-circle">
                {getInitials(user?.name)}
              </div>
              <div className="user-info-text">
                <span className="user-name-label">{user?.name || 'Demo Citizen'}</span>
                <span className="user-role-badge">
                  {role === 'authority' ? (department || 'Authority') : role === 'admin' ? 'Admin' : 'Citizen'}
                </span>
              </div>
              <button
                type="button"
                className="navbar-logout-btn desktop-logout-btn"
                onClick={(e) => { e.stopPropagation(); clearSessionData(); }}
                title="Reset active complaints store to 0"
                style={{ background: 'rgba(239, 68, 68, 0.1)', borderColor: 'rgba(239, 68, 68, 0.3)', color: '#f87171' }}
              >
                <span>Reset (0)</span>
              </button>
              <button
                type="button"
                className="navbar-logout-btn desktop-logout-btn"
                onClick={(e) => { e.stopPropagation(); handleLogout(); }}
                title="Logout"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <Link to="/login" className="navbar-login-btn">
              Sign In
            </Link>
          )}

          {/* Hamburger Menu Toggle Button (Mobile Only) */}
          {isAuthenticated && (
            <button
              type="button"
              className={`mobile-hamburger-btn ${mobileMenuOpen ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(prev => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              <span className="hamburger-line line-1"></span>
              <span className="hamburger-line line-2"></span>
              <span className="hamburger-line line-3"></span>
            </button>
          )}
        </div>
      </div>

      {/* MOBILE NAVIGATION SLIDE OVER DRAWER */}
      {isAuthenticated && (
        <div className={`mobile-nav-drawer-overlay ${mobileMenuOpen ? 'open' : ''}`} onClick={() => setMobileMenuOpen(false)}>
          <div className="mobile-nav-drawer-content" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-drawer-header">
              <div className="user-avatar-circle large">
                {getInitials(user?.name)}
              </div>
              <div className="mobile-drawer-user-info">
                <span className="mobile-user-name">{user?.name || 'Demo Citizen'}</span>
                <span className="mobile-user-role">
                  {role === 'authority' ? (department || 'Authority') : role === 'admin' ? 'Admin' : 'Citizen'}
                </span>
              </div>
              <button
                type="button"
                className="mobile-header-logout-btn"
                onClick={() => { setMobileMenuOpen(false); handleLogout(); }}
                title="Logout"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span>Logout</span>
              </button>
              <button
                type="button"
                className="mobile-drawer-close-btn"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
              >
                ✕
              </button>
            </div>

            <nav className="mobile-drawer-links">
              {role === 'citizen' && (
                <>
                  <Link
                    to="/dashboard"
                    className={`mobile-drawer-link ${location.pathname === '/dashboard' ? 'active' : ''}`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <svg className="nav-menu-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="3" width="7" height="7" rx="1" />
                      <rect x="14" y="3" width="7" height="7" rx="1" />
                      <rect x="14" y="14" width="7" height="7" rx="1" />
                      <rect x="3" y="14" width="7" height="7" rx="1" />
                    </svg>
                    <span>Dashboard</span>
                  </Link>

                  <Link
                    to="/report"
                    className={`mobile-drawer-link ${location.pathname === '/report' ? 'active' : ''}`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <svg className="nav-menu-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>Report Issue</span>
                  </Link>

                  <Link
                    to="/complaints"
                    className={`mobile-drawer-link ${location.pathname === '/complaints' ? 'active' : ''}`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <svg className="nav-menu-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    <span>My Reports</span>
                  </Link>

                  <Link
                    to="/notifications"
                    className={`mobile-drawer-link ${location.pathname === '/notifications' ? 'active' : ''}`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <div className="nav-icon-relative">
                      <svg className="nav-menu-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                      </svg>
                      <span className="notification-unread-dot" />
                    </div>
                    <span>Notifications</span>
                  </Link>
                </>
              )}

              {role === 'authority' && (
                <>
                  <a href="#dashboard" className="mobile-drawer-link" onClick={() => setMobileMenuOpen(false)}>
                    <span>Dashboard</span>
                  </a>
                  <a href="#reports" className="mobile-drawer-link" onClick={() => setMobileMenuOpen(false)}>
                    <span>Reports</span>
                  </a>
                  <a href="#queue" className="mobile-drawer-link" onClick={() => setMobileMenuOpen(false)}>
                    <span>Priority Queue</span>
                  </a>
                  <a href="#map" className="mobile-drawer-link" onClick={() => setMobileMenuOpen(false)}>
                    <span>Map</span>
                  </a>
                  <a href="#analytics" className="mobile-drawer-link" onClick={() => setMobileMenuOpen(false)}>
                    <span>Analytics</span>
                  </a>
                </>
              )}

              {role === 'admin' && (
                <>
                  <a href="#overview" className="mobile-drawer-link" onClick={() => setMobileMenuOpen(false)}>
                    <span>Overview</span>
                  </a>
                  <a href="#reports" className="mobile-drawer-link" onClick={() => setMobileMenuOpen(false)}>
                    <span>Reports</span>
                  </a>
                  <a href="#authorities" className="mobile-drawer-link" onClick={() => setMobileMenuOpen(false)}>
                    <span>Authorities</span>
                  </a>
                  <a href="#citizens" className="mobile-drawer-link" onClick={() => setMobileMenuOpen(false)}>
                    <span>Citizens</span>
                  </a>
                  <a href="#aisystems" className="mobile-drawer-link" onClick={() => setMobileMenuOpen(false)}>
                    <span>AI Systems</span>
                  </a>
                  <a href="#analytics" className="mobile-drawer-link" onClick={() => setMobileMenuOpen(false)}>
                    <span>Analytics</span>
                  </a>
                </>
              )}
            </nav>

            <div className="mobile-drawer-footer">
              <button
                type="button"
                className="mobile-drawer-logout-btn"
                onClick={handleLogout}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
