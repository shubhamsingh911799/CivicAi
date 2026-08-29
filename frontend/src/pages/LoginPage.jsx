import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login, register, isAuthenticated, role, loading: authLoading } = useAuth();

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('citizen@civic.ai');
  const [password, setPassword] = useState('CivicAI@2026');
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

  const setDemoAccount = (demoEmail, demoRole) => {
    setEmail(demoEmail);
    setPassword('CivicAI@2026');
    setIsRegisterMode(false);
  };

  return (
    <div style={{ maxWidth: '440px', margin: '3rem auto' }}>
      <div className="card" style={{ padding: '2.25rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '0.5rem' }}>
            {isRegisterMode ? 'Create Citizen Account' : 'CivicAI Portal Sign In'}
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            {isRegisterMode
              ? 'Register to report issues and track resolution progress'
              : 'Enter your credentials to access your designated portal'}
          </p>
        </div>

        {errorMsg && (
          <div style={{
            padding: '0.75rem 1rem',
            marginBottom: '1.25rem',
            borderRadius: 'var(--radius-md)',
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            color: 'var(--accent-rose)',
            fontSize: '0.85rem'
          }}>
            ❌ {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {isRegisterMode && (
            <div className="form-group">
              <label className="form-label" htmlFor="name">Full Name</label>
              <input
                id="name"
                type="text"
                className="form-input"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required={isRegisterMode}
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              className="form-input"
              placeholder="user@civic.ai"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '0.5rem' }}
            disabled={submitting}
          >
            {submitting ? 'Authenticating...' : (isRegisterMode ? 'Register Account' : 'Sign In')}
          </button>
        </form>

        {/* Demo Account Fast Selectors */}
        <div style={{ marginTop: '1.75rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border-color)' }}>
          <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-subtle)', marginBottom: '0.75rem', textAlign: 'center' }}>
            QUICK SIH DEMO ACCOUNTS (CLICK TO AUTOFILL)
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ fontSize: '0.75rem', padding: '0.4rem' }}
              onClick={() => setDemoAccount('citizen@civic.ai', 'citizen')}
            >
              👤 Citizen
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ fontSize: '0.75rem', padding: '0.4rem' }}
              onClick={() => setDemoAccount('roads.authority@civic.ai', 'authority')}
            >
              🏛️ Roads Authority
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ fontSize: '0.75rem', padding: '0.4rem' }}
              onClick={() => setDemoAccount('sanitation.authority@civic.ai', 'authority')}
            >
              🧹 Sanitation Auth
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ fontSize: '0.75rem', padding: '0.4rem' }}
              onClick={() => setDemoAccount('admin@civic.ai', 'admin')}
            >
              ⚡ System Admin
            </button>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.85rem' }}>
          <button
            type="button"
            style={{ background: 'none', border: 'none', color: 'var(--accent-blue)', cursor: 'pointer' }}
            onClick={() => setIsRegisterMode(!isRegisterMode)}
          >
            {isRegisterMode ? 'Already have an account? Sign In' : 'Need an account? Register as Citizen'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
