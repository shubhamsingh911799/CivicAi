import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import MapView from '../components/MapView';
import { getSharedComplaints } from '../services/complaintService';
import { LoadingSkeleton, EmptyState, ErrorAlert } from '../components/UIState';
import './ComplaintsPage.css';

const ComplaintsPage = () => {
  const [filter, setFilter] = useState('ALL');
  const [showMap, setShowMap] = useState(true);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (document.body.classList.contains('light-theme-active')) return false;
    document.body.classList.add('dark-theme-active');
    return true;
  });

  const toggleThemeMode = () => {
    setIsDarkMode(prev => {
      const next = !prev;
      if (next) {
        document.body.classList.remove('light-theme-active');
        document.body.classList.add('dark-theme-active');
      } else {
        document.body.classList.remove('dark-theme-active');
        document.body.classList.add('light-theme-active');
      }
      return next;
    });
  };

  useEffect(() => {
    const controller = new AbortController();
    const fetchComplaintsData = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const data = await getSharedComplaints({ signal: controller.signal });
        setComplaints(data);
      } catch (err) {
        if (err.name === 'AbortError' || err.message?.includes('aborted')) return;
        setErrorMsg('Failed to load complaints data.');
      } finally {
        setLoading(false);
      }
    };

    fetchComplaintsData();
    return () => controller.abort();
  }, []);

  const filteredComplaints = filter === 'ALL'
    ? complaints
    : complaints.filter(item => (item.status || '').toUpperCase().includes(filter));

  return (
    <div className={`complaints-page-viewport ${isDarkMode ? 'dark-theme-active' : 'light-theme-active'}`}>
      {/* Background Matrix & Subtle Glow Orbs */}
      <div className="complaints-bg-matrix" />
      <div className="complaints-ambient-teal" />
      <div className="complaints-ambient-blue" />

      <div className="complaints-page-container">
        {/* Top Header Row with Title & Theme Switcher */}
        <div className="complaints-header-row">
          <div>
            <h1 className="complaints-main-title">My Reported Complaints</h1>
            <p className="complaints-main-subtitle">
              Track real-time status updates, OpenStreetMap markers, and SLA resolution details.
            </p>
          </div>

          <div className="complaints-actions-bar">
            <button
              type="button"
              className="mode-toggle-switch-btn"
              onClick={toggleThemeMode}
              title="Toggle Light / Dark Mode"
            >
              {isDarkMode ? (
                <>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="5" />
                    <path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
                  </svg>
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
                  </svg>
                  <span>Dark Mode</span>
                </>
              )}
            </button>

            <button
              type="button"
              className="btn-map-toggle-action"
              onClick={() => setShowMap(!showMap)}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" />
                <line x1="8" y1="2" x2="8" y2="18" />
                <line x1="16" y1="6" x2="16" y2="22" />
              </svg>
              <span>{showMap ? 'Hide GIS Map' : 'Show GIS Map'}</span>
            </button>

            <Link to="/report" className="btn-action-teal" style={{ textDecoration: 'none' }}>
              + Report New Issue
            </Link>
          </div>
        </div>

        {errorMsg && <ErrorAlert message={errorMsg} onRetry={fetchComplaintsData} />}

        {/* GIS OpenStreetMap View Container */}
        {showMap && (
          <div className="complaints-gis-map-frame" style={{ marginBottom: '2rem' }}>
            <MapView complaints={filteredComplaints} />
          </div>
        )}

        {/* Filter Capsule Tabs */}
        <div className="complaints-filter-pills-bar">
          {['ALL', 'SUBMITTED', 'IN_PROGRESS', 'RESOLVED', 'DUPLICATE', 'ESCALATED'].map((cat) => (
            <button
              key={cat}
              type="button"
              className={`complaint-filter-pill ${filter === cat ? 'active' : ''}`}
              onClick={() => setFilter(cat)}
            >
              {cat === 'ALL' ? 'ALL COMPLAINTS' : cat.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Complaints Table / Cards View */}
        <div className="complaints-glass-card">
          {loading ? (
            <LoadingSkeleton />
          ) : filteredComplaints.length === 0 ? (
            <EmptyState message="No complaints found matching this filter state." />
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="recent-reports-table">
                <thead>
                  <tr>
                    <th>TICKET ID</th>
                    <th>CATEGORY &amp; DESCRIPTION</th>
                    <th>LOCATION &amp; GPS</th>
                    <th>PRIORITY</th>
                    <th>DEPARTMENT</th>
                    <th>STATUS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredComplaints.map((item) => (
                    <tr key={item.id}>
                      <td style={{ fontWeight: 800, color: '#0284c7' }}>{item.complaintId || item.id}</td>
                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{item.category}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{item.description}</div>
                      </td>
                      <td>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-primary)', fontWeight: 600 }}>
                          {item.location?.address || 'GPS Location'}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          Lat {item.location?.latitude}, Lng {item.location?.longitude}
                        </div>
                      </td>
                      <td>
                        <span className={`badge-status-pill ${item.priority?.toLowerCase() === 'high' ? 'in-progress' : 'assigned'}`}>
                          {item.priority}
                        </span>
                      </td>
                      <td style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.825rem' }}>
                        {item.assignedDepartment}
                      </td>
                      <td>
                        <span className={`badge-status-pill ${item.status?.toLowerCase().replace('_', '-')}`}>
                          {item.statusLabel || item.status?.toUpperCase()}
                        </span>
                      </td>
                      <td>
                        <button type="button" className="mode-toggle-switch-btn" style={{ fontSize: '0.75rem', padding: '0.25rem 0.65rem' }}>
                          View SLA →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ComplaintsPage;
