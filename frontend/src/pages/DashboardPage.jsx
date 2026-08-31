import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useAuth } from '../context/AuthContext';
import { getSharedComplaints } from '../services/complaintService';
import 'leaflet/dist/leaflet.css';
import './DashboardPage.css';

// Leaflet default icon bundle fix
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Helper component to programmatically pan/zoom map
function MapViewController({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center && Array.isArray(center) && center.length === 2) {
      map.setView(center, zoom, { animate: true });
    }
  }, [center, zoom, map]);
  return null;
}

const DashboardPage = () => {
  const { user } = useAuth();
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (document.body.classList.contains('light-theme-active')) return false;
    document.body.classList.add('dark-theme-active');
    return true;
  });

  const [mapFilter, setMapFilter] = useState('ALL');
  const [complaints, setComplaints] = useState([]);
  const defaultDemoCenter = [26.266656, 78.216141];
  const [mapCenter, setMapCenter] = useState(defaultDemoCenter);
  const [mapZoom, setMapZoom] = useState(14);
  const [userLocation, setUserLocation] = useState(null);
  const [locating, setLocating] = useState(false);

  const [stats, setStats] = useState({
    totalSubmitted: 0,
    resolved: 0,
    inProgress: 0,
    avgTime: '0 Days'
  });

  useEffect(() => {
    const controller = new AbortController();
    async function loadDashboardData() {
      try {
        const data = await getSharedComplaints({ signal: controller.signal });
        setComplaints(data || []);

        if (data && data.length > 0) {
          // Set map center to first report coordinates
          const firstReport = data[0];
          if (firstReport.latitude && firstReport.longitude) {
            setMapCenter([firstReport.latitude, firstReport.longitude]);
          }

          const resolved = data.filter(c => (c.status || '').toLowerCase() === 'resolved').length;
          const inProgress = data.filter(c => (c.status || '').toLowerCase() === 'in_progress' || (c.status || '').toLowerCase() === 'under_review').length;
          const submitted = data.filter(c => (c.status || '').toLowerCase() === 'submitted' || (c.status || '').toLowerCase() === 'reported' || (c.status || '').toLowerCase() === 'assigned').length;

          setStats({
            totalSubmitted: data.length,
            submitted,
            resolved,
            inProgress,
            avgTime: '2.4 Days'
          });
        } else {
          setStats({
            totalSubmitted: 0,
            submitted: 0,
            resolved: 0,
            inProgress: 0,
            avgTime: '0 Days'
          });
        }
      } catch (err) {
        if (err.name === 'AbortError' || err.message?.includes('aborted')) return;
        console.warn('Dashboard load warning:', err.message);
      }
    }
    loadDashboardData();
    return () => controller.abort();
  }, []);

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

  const createMarkerPinIcon = (color) => L.divIcon({
    className: 'custom-gis-leaflet-pin',
    html: `<div style="width:24px;height:24px;border-radius:50%;background:${color};border:2.5px solid #ffffff;box-shadow:0 0 14px ${color}, 0 4px 10px rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;cursor:pointer;">
      <div style="width:7px;height:7px;border-radius:50%;background:#ffffff;"></div>
    </div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12]
  });

  const userLocationPinIcon = L.divIcon({
    className: 'user-location-pin',
    html: `<div style="width:22px;height:22px;border-radius:50%;background:#0284c7;border:3px solid #ffffff;box-shadow:0 0 16px #0284c7;display:flex;align-items:center;justify-content:center;">
      <div style="width:6px;height:6px;border-radius:50%;background:#ffffff;"></div>
    </div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11]
  });

  const handleLocateMe = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = [pos.coords.latitude, pos.coords.longitude];
        setUserLocation(coords);
        setMapCenter(coords);
        setMapZoom(15);
        setLocating(false);
      },
      () => {
        setMapCenter(defaultDemoCenter);
        setLocating(false);
      },
      { timeout: 8000 }
    );
  };

  const handleResetView = () => {
    if (complaints.length > 0 && complaints[0].latitude && complaints[0].longitude) {
      setMapCenter([complaints[0].latitude, complaints[0].longitude]);
    } else {
      setMapCenter(defaultDemoCenter);
    }
    setMapZoom(14);
  };

  const filteredMapMarkers = mapFilter === 'ALL'
    ? complaints
    : complaints.filter(item => (item.category || '').toLowerCase().includes(mapFilter.toLowerCase()));

  return (
    <div className={`dashboard-full-viewport ${isDarkMode ? 'dark-theme-active' : 'light-theme-active'}`}>
      {/* Background Matrix Layer & Ambient Lighting */}
      <div className="dashboard-bg-matrix" />
      <div className="dashboard-ambient-teal" />
      <div className="dashboard-ambient-blue" />

      {/* Main Content Wrapper */}
      <div className="dashboard-content-container">
        {/* TOP THEME MODE TOGGLE & STATUS BAR */}
        <div className="theme-toggle-bar">
          <div className="hero-eyebrow-chip">
            <span className="chip-dot-green" />
            <span>AI CIVIC INTELLIGENCE &bull; ONLINE</span>
          </div>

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
        </div>

        {/* 1. OPEN CANVAS HERO */}
        <section className="hero-open-canvas">
          <div>
            <h1 className="hero-editorial-headline">
              Good morning, <span className="hero-gradient-accent">{user?.name || 'Demo Citizen'}</span>
            </h1>

            <p className="hero-supporting-copy">
              Report civic issues, track resolutions, and help make your city better.
            </p>

            {/* 3 Floating Status Nodes */}
            <div className="hero-floating-nodes-row">
              <div className="status-node-pill">
                <span className="chip-dot-green" />
                <span>AI Detection &bull; <strong className="node-active">Active</strong></span>
              </div>

              <div className="status-node-pill">
                <span className="chip-dot-green" style={{ backgroundColor: '#0d9488' }} />
                <span>Smart Routing &bull; <strong className="node-connected">Connected</strong></span>
              </div>

              <div className="status-node-pill">
                <span className="chip-dot-green" style={{ backgroundColor: '#0284c7' }} />
                <span>Duplicate Detection &bull; <strong className="node-ready">Ready</strong></span>
              </div>
            </div>
          </div>

          {/* Abstract City Intelligence Network Visual */}
          <div className="hero-network-visual-box">
            <svg className="civic-network-hub-svg" viewBox="0 0 440 165" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M35 125 L110 60 L220 95 L320 45 L395 95" stroke="url(#heroGrad)" strokeWidth="2.5" />
              <path d="M35 125 L110 60 L220 95 L320 45 L395 95" stroke="#0D9488" strokeWidth="2.5" className="animated-data-particles" opacity="0.9" />

              <rect x="55" y="70" width="34" height="55" rx="3" fill="var(--card-bg)" stroke="var(--card-border)" strokeWidth="1.5" />
              <rect x="63" y="80" width="5" height="7" fill="#0D9488" opacity="0.6" />
              <rect x="75" y="80" width="5" height="7" fill="#0D9488" opacity="0.6" />

              <rect x="125" y="48" width="44" height="77" rx="3" fill="var(--card-bg)" stroke="#0D9488" strokeWidth="1.5" />
              <polygon points="125,48 147,25 169,48" fill="rgba(13, 148, 136, 0.15)" stroke="#0D9488" strokeWidth="1.5" />

              <rect x="230" y="35" width="38" height="90" rx="3" fill="var(--card-bg)" stroke="#0284C7" strokeWidth="1.5" />
              <line x1="249" y1="8" x2="249" y2="35" stroke="#0284C7" strokeWidth="1.5" />
              <circle cx="249" cy="8" r="4.5" fill="#0284C7" />
              <circle cx="249" cy="8" r="9" stroke="#0284C7" strokeWidth="1" opacity="0.5" />

              <circle cx="110" cy="60" r="5.5" fill="#0D9488" />
              <circle cx="220" cy="95" r="5.5" fill="#0284C7" />
              <circle cx="320" cy="45" r="5.5" fill="#0D9488" />

              <text x="95" y="48" fill="#0D9488" fontSize="10" fontWeight="700">CITIZEN</text>
              <text x="210" y="115" fill="#0284C7" fontSize="10" fontWeight="700">AI HUB</text>
              <text x="300" y="32" fill="#0D9488" fontSize="10" fontWeight="700">AUTHORITY</text>

              <defs>
                <linearGradient id="heroGrad" x1="35" y1="125" x2="395" y2="95" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#0D9488" />
                  <stop offset="0.5" stopColor="#0284C7" />
                  <stop offset="1" stopColor="#10B981" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </section>

        {/* 2. ASYMMETRIC PRIMARY ACTION AREA */}
        <div className="section-title-bar">
          <h2 className="section-title-heading">Civic Actions</h2>
        </div>

        <section className="asymmetric-action-grid">
          {/* Featured dominant "REPORT AN ISSUE" Experience */}
          <Link to="/report" className="featured-report-experience">
            <div>
              <div className="featured-icon-badge">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <circle cx="12" cy="13" r="3" />
                </svg>
              </div>

              <h3 className="featured-title-text">Report a Civic Issue</h3>
              <p className="featured-desc-copy">
                Snap a photo. AI identifies the problem. We route it automatically to the right department.
              </p>
            </div>

            <div className="featured-start-btn">
              <span>Start a Report</span>
              <span>→</span>
            </div>
          </Link>

          {/* Supporting Action Stack */}
          <div className="supporting-action-stack">
            <Link to="/complaints" className="supporting-action-tile">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                <div className="tile-icon-mini">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <div>
                  <div className="tile-title-small">Track My Reports</div>
                  <div className="tile-desc-small">View progress &amp; resolution SLA</div>
                </div>
              </div>
              <span className="dash-link-action">→</span>
            </Link>

            <Link to="/complaints" className="supporting-action-tile">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                <div className="tile-icon-mini">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div>
                  <div className="tile-title-small">Explore Nearby Issues</div>
                  <div className="tile-desc-small">Discover civic problems in Sector 12</div>
                </div>
              </div>
              <span className="dash-link-action">→</span>
            </Link>
          </div>
        </section>

        {/* 3. YOUR CIVIC IMPACT & FLOWING RESOLUTION JOURNEY */}
        <section className="civic-impact-journey-card">
          <div className="section-title-bar">
            <h2 className="section-title-heading">Your Civic Impact</h2>
          </div>

          <div className="impact-numbers-bar">
            <div>
              <div className="impact-num-val">{stats.totalSubmitted}</div>
              <div className="impact-num-lbl">Reports Submitted</div>
            </div>
            <div>
              <div className="impact-num-val" style={{ color: '#059669' }}>{stats.resolved}</div>
              <div className="impact-num-lbl">Resolved</div>
            </div>
            <div>
              <div className="impact-num-val" style={{ color: '#0284c7' }}>{stats.inProgress}</div>
              <div className="impact-num-lbl">In Progress</div>
            </div>
            <div>
              <div className="impact-num-val" style={{ color: '#0d9488' }}>{stats.avgTime}</div>
              <div className="impact-num-lbl">Avg. Resolution Time</div>
            </div>
          </div>

          {/* Flowing Resolution Journey Timeline */}
          {(() => {
            const latestReport = complaints.length > 0 ? complaints[0] : null;
            const latestStatus = (latestReport?.status || 'submitted').toLowerCase();
            const hasAssignedDept = !!(latestReport?.assignedDepartment || latestReport?.dept);

            let activeStep = 3;
            if (latestStatus === 'submitted' || latestStatus === 'reported') {
              activeStep = hasAssignedDept ? 3 : 2;
            } else if (latestStatus === 'assigned') {
              activeStep = 3;
            } else if (latestStatus === 'in_progress' || latestStatus === 'under_review') {
              activeStep = 4;
            } else if (latestStatus === 'resolved') {
              activeStep = 5;
            }

            const getStepState = (stepIndex) => {
              if (stepIndex < activeStep) return 'done';
              if (stepIndex === activeStep) return latestStatus === 'resolved' ? 'done' : 'active';
              return '';
            };

            return (
              <div className="flowing-journey-track">
                <div className={`journey-node-step ${getStepState(1)}`}>
                  <span className="journey-step-circle">{getStepState(1) === 'done' ? '✓' : '1'}</span>
                  <span className="journey-node-label">Reported</span>
                </div>

                <div className={`journey-node-step ${getStepState(2)}`}>
                  <span className="journey-step-circle">{getStepState(2) === 'done' ? '✓' : getStepState(2) === 'active' ? '⚡' : '2'}</span>
                  <span className="journey-node-label">AI Analyzed</span>
                </div>

                <div className={`journey-node-step ${getStepState(3)}`}>
                  <span className="journey-step-circle">{getStepState(3) === 'done' ? '✓' : getStepState(3) === 'active' ? '⚡' : '3'}</span>
                  <span className="journey-node-label">Dept Assigned</span>
                </div>

                <div className={`journey-node-step ${getStepState(4)}`}>
                  <span className="journey-step-circle">{getStepState(4) === 'done' ? '✓' : getStepState(4) === 'active' ? '⚡' : '4'}</span>
                  <span className="journey-node-label">In Progress</span>
                </div>

                <div className={`journey-node-step ${getStepState(5)}`}>
                  <span className="journey-step-circle">{getStepState(5) === 'done' ? '✓' : '5'}</span>
                  <span className="journey-node-label">Resolved</span>
                </div>
              </div>
            );
          })()}
        </section>

        {/* 4. REAL INTERACTIVE LEAFLET OPENSTREETMAP GIS VIEW & AI INSIGHT (2-COLUMN GRID) */}
        <section className="map-insight-2col-grid">
          {/* REAL LEAFLET + OPENSTREETMAP GIS CITY MAP PANEL */}
          <div className="miniature-map-panel">
            <div className="section-title-bar" style={{ marginBottom: '0.75rem' }}>
              <h2 className="section-title-heading">Civic Issues Near You</h2>
              <div className="gis-controls-header-row">
                <button
                  type="button"
                  className="gis-control-btn"
                  onClick={handleLocateMe}
                  disabled={locating}
                >
                  {locating ? 'Locating...' : '📍 Locate Me'}
                </button>
                <button
                  type="button"
                  className="gis-control-btn"
                  onClick={handleResetView}
                >
                  🔄 Reset View
                </button>
                <Link to="/complaints" className="dash-link-action" style={{ marginLeft: '0.5rem' }}>View Full Map →</Link>
              </div>
            </div>

            {/* Compact Map Category Filter Pills */}
            <div className="gis-map-filter-bar">
              {['ALL', 'Road', 'Sanitation', 'Streetlight', 'Drainage'].map(cat => (
                <button
                  key={cat}
                  type="button"
                  className={`gis-filter-pill-btn ${mapFilter === cat ? 'active' : ''}`}
                  onClick={() => setMapFilter(cat)}
                >
                  {cat === 'ALL' ? 'All Issues' : cat}
                </button>
              ))}
            </div>

            {/* Real OpenStreetMap Leaflet Map Container (Single Source of Truth Data) */}
            <div className="map-viewport-box">
              <MapContainer
                key={`map-dash-${isDarkMode ? 'dark' : 'light'}-${complaints.length}`}
                center={mapCenter}
                zoom={mapZoom}
                scrollWheelZoom={true}
                zoomControl={true}
                style={{ height: '100%', width: '100%', zIndex: 1 }}
              >
                <MapViewController center={mapCenter} zoom={mapZoom} />
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {/* User Current Location Marker */}
                {userLocation && (
                  <Marker position={userLocation} icon={userLocationPinIcon}>
                    <Popup>
                      <div style={{ fontFamily: 'sans-serif', padding: '2px', color: '#0f172a' }}>
                        <strong style={{ fontSize: '12px', color: '#0284c7' }}>📍 You are here</strong>
                      </div>
                    </Popup>
                  </Marker>
                )}

                {/* Filtered Shared Issue Markers */}
                {filteredMapMarkers.map((issue) => (
                  <Marker
                    key={issue.id}
                    position={[issue.latitude, issue.longitude]}
                    icon={createMarkerPinIcon(issue.color)}
                  >
                    <Popup>
                      <div style={{ fontFamily: 'sans-serif', padding: '4px', color: '#0f172a', minWidth: '170px' }}>
                        <strong style={{ fontSize: '13px', display: 'block', marginBottom: '3px', color: '#0b162c' }}>
                          {issue.complaintId} - {issue.title}
                        </strong>
                        <div style={{ fontSize: '11px', fontWeight: 800, color: issue.color, marginBottom: '4px' }}>
                          Category: {issue.category}
                        </div>
                        <div style={{ fontSize: '11px', color: '#475569', marginBottom: '2px' }}>
                          <strong>Status:</strong> {issue.statusLabel}
                        </div>
                        <div style={{ fontSize: '11px', color: '#475569', marginBottom: '2px' }}>
                          <strong>Priority:</strong> {issue.priority}
                        </div>
                        <div style={{ fontSize: '11px', color: '#475569', marginBottom: '2px' }}>
                          <strong>Department:</strong> {issue.assignedDepartment}
                        </div>
                        <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '8px' }}>
                          <strong>Reported:</strong> {issue.reportedDate}
                        </div>
                        <Link to="/complaints" style={{ display: 'inline-block', fontSize: '11px', fontWeight: 800, color: '#0284c7', textDecoration: 'none' }}>
                          View Report →
                        </Link>
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            </div>

            {/* Map Legend Bar */}
            <div className="map-legend-bar">
              <div className="legend-item"><span className="pin-orange" /> Road</div>
              <div className="legend-item"><span className="pin-green" /> Sanitation</div>
              <div className="legend-item"><span className="pin-blue" /> Streetlight</div>
              <div className="legend-item"><span className="pin-red" /> Drainage</div>
            </div>
          </div>

          {/* AI CIVIC INSIGHT PANEL */}
          <div className="ai-civic-insight-panel">
            <div>
              <div className="insight-title-row">
                <div className="insight-heading-text">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  <span>CivicAI Insight</span>
                </div>

                <svg width="50" height="18" viewBox="0 0 50 18" fill="none">
                  <circle cx="8" cy="9" r="3" fill="#0D9488" />
                  <circle cx="25" cy="9" r="3" fill="#0284C7" />
                  <circle cx="42" cy="9" r="3" fill="#0D9488" />
                  <line x1="8" y1="9" x2="42" y2="9" stroke="#0D9488" strokeWidth="1" strokeDasharray="3,3" />
                </svg>
              </div>

              <p className="insight-body-text">
                Road damage report CIV6421 detected in Sector 12 area. SLA timeline assigned to Roads &amp; Public Works.
              </p>

              <div className="insight-tag-badge">
                <span>1 active high-priority report</span>
              </div>
            </div>

            <div>
              <Link to="/complaints" className="dash-link-action">
                View Related Issues →
              </Link>
            </div>
          </div>
        </section>

        {/* 5. RECENT REPORTS TABLE / MOBILE CARDS */}
        <section className="recent-reports-panel">
          <div className="section-title-bar">
            <h2 className="section-title-heading">Recent Reports</h2>
            <Link to="/complaints" className="dash-link-action">View All →</Link>
          </div>

          {/* Desktop Table View */}
          <div className="desktop-reports-table-wrap">
            <table className="recent-reports-table">
              <thead>
                <tr>
                  <th>ISSUE</th>
                  <th>LOCATION</th>
                  <th>REPORTED</th>
                  <th>STATUS</th>
                  <th>DEPARTMENT</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((report) => (
                  <tr key={report.id}>
                    <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{report.title}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{report.location?.address || 'Sector 12'}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{report.reportedDate}</td>
                    <td>
                      <span className={`badge-status-pill ${(report.status || 'submitted').replace('_', '-')}`}>
                        {report.statusLabel || report.status}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{report.assignedDepartment}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Report Cards View */}
          <div className="mobile-reports-cards-list">
            {complaints.map((report) => (
              <div className="mobile-report-card" key={`mobile-${report.id}`}>
                <div className="mobile-report-card-header">
                  <span className="mobile-report-id">{report.complaintId || report.id}</span>
                  <span className={`mobile-report-priority priority-${(report.priority || 'MEDIUM').toLowerCase()}`}>
                    {(report.priority || 'MEDIUM').toUpperCase()}
                  </span>
                </div>

                <h4 className="mobile-report-title">{report.title}</h4>

                <div className="mobile-report-meta-grid">
                  <div className="mobile-report-meta-item">
                    <span className="meta-lbl">Category</span>
                    <span className="meta-val">{report.category || 'Road'}</span>
                  </div>
                  <div className="mobile-report-meta-item">
                    <span className="meta-lbl">Department</span>
                    <span className="meta-val">{report.assignedDepartment || 'Public Works'}</span>
                  </div>
                  <div className="mobile-report-meta-item">
                    <span className="meta-lbl">Status</span>
                    <span className={`badge-status-pill ${(report.status || 'submitted').replace('_', '-')}`}>
                      {report.statusLabel || report.status}
                    </span>
                  </div>
                  <div className="mobile-report-meta-item">
                    <span className="meta-lbl">Date</span>
                    <span className="meta-val">{report.reportedDate}</span>
                  </div>
                </div>

                <div className="mobile-report-card-footer">
                  <Link to="/complaints" className="mobile-report-action-btn">
                    View Report →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* FLOATING EXPANDING CIRCLE FAB */}
      <div className="expanding-fab-wrapper">
        <Link to="/report" className="expanding-fab-btn" aria-label="Report Issue">
          <svg className="fab-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          <span className="fab-label-text">Report Issue</span>
        </Link>
      </div>
    </div>
  );
};

export default DashboardPage;
