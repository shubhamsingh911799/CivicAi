import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import civicaiLogo from '../assets/civicai-logo.webp';
import './LoginPage.css';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login, register, isAuthenticated, role, loading: authLoading } = useAuth();

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('citizen@civic.ai');
  const [password, setPassword] = useState('CivicAI@2026');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Automatically redirect already authenticated users to their portal
  useEffect(() => {
    if (!authLoading && isAuthenticated && role) {
      if (role === 'citizen') navigate('/dashboard', { replace: true });
      else if (role === 'authority') navigate('/authority/dashboard', { replace: true });
      else if (role === 'admin') navigate('/admin/dashboard', { replace: true });
    }
  }, [isAuthenticated, role, authLoading, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      let user;
      if (isRegisterMode) {
        user = await register(name, email, password);
      } else {
        user = await login(email, password);
      }

      setSubmitting(false);

      // Role-Based Post-Login Navigation Redirection
      if (user.role === 'authority') {
        navigate('/authority/dashboard', { replace: true });
      } else if (user.role === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      setSubmitting(false);
      setErrorMsg(err.message || 'Authentication failed. Please check your credentials.');
    }
  };

  const setDemoAccount = async (demoEmail) => {
    setEmail(demoEmail);
    setPassword('CivicAI@2026');
    setIsRegisterMode(false);
    setErrorMsg('');
    setSubmitting(true);

    try {
      const user = await login(demoEmail, 'CivicAI@2026');
      setSubmitting(false);

      if (user.role === 'authority') {
        navigate('/authority/dashboard', { replace: true });
      } else if (user.role === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      setSubmitting(false);
      setErrorMsg(err.message || 'Authentication failed. Please check your credentials.');
    }
  };

  return (
    <div className="login-page-container">
      {/* Layer 1: Ambient Glows */}
      <div className="login-bg-glow-primary" />
      <div className="login-bg-glow-secondary" />

      {/* Layer 2: Grid Matrix */}
      <div className="login-bg-grid" />

      {/* Layer 3: Floating Data Particles */}
      <div className="login-bg-particles" />

      {/* TOP HEADER - Integrated Official Logo & Team Attribution */}
      <header className="login-top-header">
        <div className="login-official-logo-pill">
          <img src={civicaiLogo} alt="CivicAI Logo" className="login-logo-img" />
          <div className="login-brand-tag">
            <span className="tag-dot" />
            <span>SMART CIVIC PLATFORM</span>
          </div>
        </div>

        <div className="login-team-attribution">
          <div className="login-team-text">MADSH X &bull; SIH 2026</div>
          <div className="login-team-sub">Prototype</div>
        </div>
      </header>

      {/* MAIN ASYMMETRIC VIEWPORT CONTENT */}
      <main className="login-main-content">
        {/* LEFT HERO EXPERIENCE */}
        <div className="login-hero-container">
          <h1 className="login-hero-headline">
            Smarter Civic Services.<br />
            <span className="login-headline-accent">Powered by AI.</span>
          </h1>

          <p className="login-hero-copy">
            Connecting citizens, intelligence, and authorities to resolve civic issues faster.
          </p>

          {/* Floating Product Signal Panels */}
          <div className="login-floating-signals">
            <div className="login-signal-card">
              <div className="login-signal-icon-box">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div className="login-signal-info">
                <span className="login-signal-title">AI Issue Detection</span>
                <div className="login-signal-status-row">
                  <span className="status-dot-pulse" />
                  <span className="login-signal-status">Active</span>
                </div>
              </div>
            </div>

            <div className="login-signal-card">
              <div className="login-signal-icon-box">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="9" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18M3 12h18" />
                </svg>
              </div>
              <div className="login-signal-info">
                <span className="login-signal-title">Smart Department Routing</span>
                <div className="login-signal-status-row">
                  <span className="status-dot-pulse" />
                  <span className="login-signal-status">Connected</span>
                </div>
              </div>
            </div>

            <div className="login-signal-card">
              <div className="login-signal-icon-box">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <div className="login-signal-info">
                <span className="login-signal-title">Duplicate Detection</span>
                <div className="login-signal-status-row">
                  <span className="status-dot-pulse" />
                  <span className="login-signal-status">AI Ready</span>
                </div>
              </div>
            </div>
          </div>

          {/* Integrated City Vector Visual */}
          <div className="login-visual-box">
            <svg className="login-city-svg" viewBox="0 0 480 165" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Animated Data Route Path: Citizen -> AI -> Department -> Resolution */}
              <path d="M40 125 L120 65 L210 95 L310 45 L410 95" stroke="url(#dataLineGrad)" strokeWidth="2.5" />
              <path d="M40 125 L120 65 L210 95 L310 45 L410 95" stroke="#38BDF8" strokeWidth="2.5" className="animated-data-path" opacity="0.9" />

              {/* Ground Grid Line */}
              <path d="M30 135 H430" stroke="rgba(56, 189, 248, 0.3)" strokeWidth="1.5" />

              {/* City Skyline Structures */}
              <rect x="65" y="70" width="32" height="65" rx="3" fill="rgba(56, 189, 248, 0.16)" stroke="rgba(56, 189, 248, 0.4)" strokeWidth="1" />
              <rect x="73" y="80" width="5" height="7" fill="#38BDF8" opacity="0.8" />
              <rect x="84" y="80" width="5" height="7" fill="#38BDF8" opacity="0.8" />
              <rect x="73" y="95" width="5" height="7" fill="#38BDF8" opacity="0.8" />
              <rect x="84" y="95" width="5" height="7" fill="#38BDF8" opacity="0.8" />

              {/* Government Capitol Building */}
              <path d="M130 135 V65 H195 V135 H130 Z" fill="rgba(15, 23, 42, 0.8)" stroke="rgba(56, 189, 248, 0.4)" strokeWidth="1" />
              <path d="M125 65 L162.5 40 L200 65 H125 Z" fill="rgba(56, 189, 248, 0.25)" stroke="#38BDF8" strokeWidth="1" />
              <line x1="142" y1="75" x2="142" y2="125" stroke="rgba(255, 255, 255, 0.35)" strokeWidth="2" />
              <line x1="162" y1="75" x2="162" y2="125" stroke="rgba(255, 255, 255, 0.35)" strokeWidth="2" />
              <line x1="182" y1="75" x2="182" y2="125" stroke="rgba(255, 255, 255, 0.35)" strokeWidth="2" />

              {/* Tech Command Center Tower */}
              <rect x="225" y="50" width="40" height="85" rx="3" fill="rgba(15, 23, 42, 0.9)" stroke="rgba(45, 212, 191, 0.6)" strokeWidth="1" />
              <line x1="245" y1="12" x2="245" y2="50" stroke="#2DD4BF" strokeWidth="1.5" />
              <circle cx="245" cy="10" r="5" fill="#2DD4BF" />
              <circle cx="245" cy="10" r="10" stroke="#2DD4BF" strokeWidth="1" opacity="0.5" />

              {/* Data Nodes */}
              <circle cx="120" cy="65" r="4.5" fill="#38BDF8" />
              <circle cx="210" cy="95" r="4.5" fill="#2DD4BF" />
              <circle cx="310" cy="45" r="4.5" fill="#38BDF8" />

              <defs>
                <linearGradient id="dataLineGrad" x1="40" y1="125" x2="410" y2="95" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#38BDF8" />
                  <stop offset="0.5" stopColor="#2DD4BF" />
                  <stop offset="1" stopColor="#818CF8" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

        {/* RIGHT FLOATING GLASS LOGIN PANEL */}
        <div className="login-panel-container">
          <div className="login-glass-panel">
            {/* Small Official Logo Header inside Login Panel */}
            <div className="login-card-logo-header">
              <img src={civicaiLogo} alt="CivicAI Official Logo" className="login-card-logo-img" />
            </div>

            <div className="login-form-header">
              <h2 className="login-welcome-title">
                {isRegisterMode ? 'Create Citizen Account' : 'Welcome Back'}
              </h2>
              <p className="login-welcome-sub">
                {isRegisterMode
                  ? 'Register to report issues and track resolution progress'
                  : 'Sign in to continue to CivicAI'}
              </p>
            </div>

            {/* Error Message State */}
            {errorMsg && (
              <div className="login-error-alert" role="alert">
                <svg className="login-error-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <div>
                  <strong>Authentication Error:</strong> {errorMsg}
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {/* Full Name field when registering */}
              {isRegisterMode && (
                <div className="login-field-group">
                  <label className="login-field-label" htmlFor="name">Full Name</label>
                  <div className="login-input-wrapper">
                    <svg className="login-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <input
                      id="name"
                      type="text"
                      className="login-text-input"
                      placeholder="Enter your full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required={isRegisterMode}
                    />
                  </div>
                </div>
              )}

              {/* Email Address */}
              <div className="login-field-group">
                <label className="login-field-label" htmlFor="email">Email Address</label>
                <div className="login-input-wrapper">
                  <svg className="login-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <input
                    id="email"
                    type="email"
                    className="login-text-input"
                    placeholder="user@civic.ai"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div className="login-field-group">
                <label className="login-field-label" htmlFor="password">Password</label>
                <div className="login-input-wrapper">
                  <svg className="login-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    className="login-text-input"
                    style={{ paddingRight: '2.5rem' }}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    title={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <svg className="password-toggle-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
                        <line x1="1" y1="1" x2="23" y2="23" strokeLinecap="round" />
                      </svg>
                    ) : (
                      <svg className="password-toggle-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* Primary Submit Button */}
              <button
                type="submit"
                className="login-primary-btn"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <div className="login-btn-spinner" />
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <span>{isRegisterMode ? 'Register Account' : 'Login'}</span>
                )}
              </button>
            </form>

            {/* Mode Switcher */}
            <div className="login-mode-switch">
              <button
                type="button"
                className="login-mode-switch-btn"
                onClick={() => {
                  setErrorMsg('');
                  setIsRegisterMode(!isRegisterMode);
                }}
              >
                {isRegisterMode
                  ? 'Already have an account? Sign In'
                  : "Don't have an account? Register as Citizen"}
              </button>
            </div>

            {/* Polished Demo Access Section (Clean SVG Icons, NO Emojis) */}
            <div className="login-demo-box">
              <div className="login-demo-header">
                <div className="login-demo-title">
                  Explore CivicAI
                </div>
                <div className="login-demo-sub">
                  Choose a role to continue with demo access.
                </div>
              </div>
              <div className="login-demo-grid">
                <button
                  type="button"
                  className="login-demo-card"
                  onClick={() => setDemoAccount('citizen@civic.ai')}
                >
                  <svg className="login-demo-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span>Citizen</span>
                </button>
                <button
                  type="button"
                  className="login-demo-card"
                  onClick={() => setDemoAccount('roads.authority@civic.ai')}
                >
                  <svg className="login-demo-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5m0 0v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  <span>Roads Authority</span>
                </button>
                <button
                  type="button"
                  className="login-demo-card"
                  onClick={() => setDemoAccount('sanitation.authority@civic.ai')}
                >
                  <svg className="login-demo-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z" />
                  </svg>
                  <span>Sanitation Authority</span>
                </button>
                <button
                  type="button"
                  className="login-demo-card"
                  onClick={() => setDemoAccount('admin@civic.ai')}
                >
                  <svg className="login-demo-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <span>System Admin</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default LoginPage;
