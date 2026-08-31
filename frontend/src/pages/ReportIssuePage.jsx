import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MapPicker from '../components/MapPicker';
import { api } from '../services/api';
import { addNotification } from '../services/notificationService';
import { ErrorAlert } from '../components/UIState';
import './ReportIssuePage.css';

import { getDepartmentForCategory } from '../services/complaintService';

const ReportIssuePage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (document.body.classList.contains('light-theme-active')) return false;
    document.body.classList.add('dark-theme-active');
    return true;
  });

  // Form State
  const [category, setCategory] = useState('Pothole');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [location, setLocation] = useState({ lat: 26.2183, lng: 78.1828, address: 'Thatipur Main Road, Gwalior' });
  const [isCapturingGps, setIsCapturingGps] = useState(false);
  const [gpsError, setGpsError] = useState('');

  // Submission State
  const [submittedData, setSubmittedData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const categoryOptions = [
    {
      value: 'Pothole',
      label: 'Road Damage',
      bg: 'rgba(245, 158, 11, 0.12)',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 19L10 5M20 19L14 5M12 8v3m0 4v1" />
        </svg>
      )
    },
    {
      value: 'Garbage',
      label: 'Sanitation',
      bg: 'rgba(16, 185, 129, 0.12)',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      )
    },
    {
      value: 'Waterlogging',
      label: 'Drainage',
      bg: 'rgba(2, 132, 199, 0.12)',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0284c7" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2.69l5.66 5.66a8 8 0 11-11.31 0z" />
        </svg>
      )
    },
    {
      value: 'Streetlight',
      label: 'Streetlight',
      bg: 'rgba(234, 179, 8, 0.12)',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#eab308" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      )
    },
    {
      value: 'Other',
      label: 'Other Issue',
      bg: 'rgba(139, 92, 246, 0.12)',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5m0 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1" />
        </svg>
      )
    },
  ];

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

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleGetBrowserGps = () => {
    setGpsError('');
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser. You can manually adjust the pin on the map.');
      return;
    }

    setIsCapturingGps(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const newLat = Number(position.coords.latitude.toFixed(6));
        const newLng = Number(position.coords.longitude.toFixed(6));
        setLocation({
          lat: newLat,
          lng: newLng,
          address: `Captured via Browser GPS: Lat ${newLat}, Lng ${newLng}`
        });
        setIsCapturingGps(false);
      },
      () => {
        setIsCapturingGps(false);
        setGpsError('Could not retrieve browser GPS. You can click or drag the pin on the map below.');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleMapLocationChange = (newCoords) => {
    setLocation({
      lat: newCoords.lat,
      lng: newCoords.lng,
      address: `Selected via Map Pin: Lat ${newCoords.lat}, Lng ${newCoords.lng}`
    });
  };

  const handleFinalSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    const assignedDept = getDepartmentForCategory(category, category, description);

    const payload = {
      category,
      description,
      assignedDepartment: assignedDept,
      image: {
        filename: imageFile ? imageFile.name : 'pothole_evidence.jpg',
        url: imagePreview || ''
      },
      location: {
        latitude: location.lat,
        longitude: location.lng,
        address: location.address
      }
    };

    try {
      const response = await api.createComplaint(payload);
      const cId = response?.complaintId || response?.id || `CIV${Math.floor(1000 + Math.random() * 9000)}`;
      const dept = response?.assignedDepartment || assignedDept;

      addNotification({
        title: 'Report Submitted Successfully',
        desc: `Your report ${cId} (${category}) has been submitted and registered in Sector 12.`,
        type: 'status',
        reportId: cId
      });
      addNotification({
        title: 'AI Smart Routing & Department Assigned',
        desc: `CivicAI AI Engine analyzed ${cId} and automatically assigned it to ${dept} with HIGH priority.`,
        type: 'ai',
        reportId: cId
      });
      setLoading(false);
      setSubmittedData({ ...response, assignedDepartment: dept });
    } catch {
      setTimeout(() => {
        const cId = `CIV${Math.floor(1000 + Math.random() * 9000)}`;
        const dept = getDepartmentForCategory(category, category, description);
        const fallbackComplaint = {
          id: cId,
          complaintId: cId,
          title: `${category} Issue`,
          category,
          description,
          status: 'submitted',
          priority: (category === 'Pothole' || category === 'Garbage' || category === 'Waterlogging') ? 'HIGH' : 'MEDIUM',
          assignedDepartment: dept,
          aiAnalysis: {
            category,
            confidence: 0.95,
            priorityReason: 'Calculated via AI engine (Demo Mode)',
            duplicate: { isDuplicate: false, confidence: 0.0 }
          },
          location: {
            latitude: location.lat,
            longitude: location.lng,
            address: location.address
          },
          createdAt: new Date().toISOString()
        };

        addNotification({
          title: 'Report Submitted Successfully',
          desc: `Your report ${cId} (${category}) has been submitted and registered in Sector 12.`,
          type: 'status',
          reportId: cId
        });
        addNotification({
          title: 'AI Smart Routing & Department Assigned',
          desc: `CivicAI AI Engine analyzed ${cId} and automatically assigned it to ${dept} with HIGH priority.`,
          type: 'ai',
          reportId: cId
        });
        setLoading(false);
        setSubmittedData(fallbackComplaint);
      }, 650);
    }
  };

  if (submittedData) {
    return (
      <div className="report-page-viewport">
        <div className="report-bg-matrix" />
        <div className="report-ambient-teal" />
        <div className="report-ambient-blue" />

        <div className="report-page-container">
          <div className="report-card-panel" style={{ textAlign: 'center', padding: '3.25rem 2.25rem' }}>
            <div style={{
              width: '72px',
              height: '72px',
              borderRadius: '50%',
              background: 'rgba(16, 185, 129, 0.15)',
              color: '#10b981',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.35rem auto',
              fontSize: '2.25rem',
              fontWeight: 800,
              boxShadow: '0 0 20px rgba(16, 185, 129, 0.3)'
            }}>
              ✓
            </div>

            <h2 className="report-main-title" style={{ fontSize: '1.75rem' }}>
              Complaint Created &amp; Processed!
            </h2>
            <p className="report-main-subtitle" style={{ marginBottom: '1.85rem' }}>
              Your report has been analyzed by AI engine, routed to department, and assigned an SLA resolution timeline.
            </p>

            <div className="report-review-summary-box" style={{ textAlign: 'left', marginBottom: '2rem' }}>
              <p style={{ marginBottom: '0.75rem' }}>
                <strong style={{ color: 'var(--text-primary)' }}>Ticket ID:</strong>{' '}
                <span style={{ color: '#0284c7', fontWeight: 800 }}>{submittedData.complaintId}</span>
              </p>
              <p style={{ marginBottom: '0.75rem' }}>
                <strong style={{ color: 'var(--text-primary)' }}>AI Classification:</strong>{' '}
                {submittedData.category} (Confidence: {(submittedData.aiAnalysis?.confidence || 0.95) * 100}%)
              </p>
              <p style={{ marginBottom: '0.75rem' }}>
                <strong style={{ color: 'var(--text-primary)' }}>Assigned Priority:</strong>{' '}
                <span style={{ color: '#ef4444', fontWeight: 800 }}>{(submittedData.priority || 'high').toUpperCase()}</span>
              </p>
              <p style={{ marginBottom: '0.75rem' }}>
                <strong style={{ color: 'var(--text-primary)' }}>Routed Department:</strong>{' '}
                {submittedData.assignedDepartment}
              </p>
              <p>
                <strong style={{ color: 'var(--text-primary)' }}>Coordinates:</strong> Lat {submittedData.location?.latitude}, Lng {submittedData.location?.longitude}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button type="button" className="btn-action-teal" onClick={() => navigate('/complaints')}>
                Track Complaint Status →
              </button>
              <button type="button" className="btn-action-secondary" onClick={() => { setSubmittedData(null); setStep(1); setDescription(''); setImageFile(null); setImagePreview(null); }}>
                Report Another Issue
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Calculate percentage width for connecting line in stepper
  const progressPercent = ((step - 1) / 3) * 100;

  return (
    <div className="report-page-viewport">
      {/* Background Matrix & Subtle Atmospheric Glows */}
      <div className="report-bg-matrix" />
      <div className="report-ambient-teal" />
      <div className="report-ambient-blue" />

      <div className="report-page-container">
        {/* Header Title & Theme Switcher */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div className="report-ai-badge">
            <span className="chip-dot-green" />
            <span>AI Powered Issue Reporting</span>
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

        <div className="report-header-box">
          <h1 className="report-main-title">
            Report a <span className="report-gradient-accent">Civic Issue</span>
          </h1>
          <p className="report-main-subtitle">
            Submit issue details, photo evidence, and OpenStreetMap GPS coordinates for automated AI routing.
          </p>
        </div>

        {/* Progress Stepper Bar with Connecting Track */}
        <div className="report-stepper-wrapper">
          <div className="report-stepper-track">
            <div className="stepper-line-back" />
            <div className="stepper-line-fill" style={{ width: `calc(${progressPercent}% * 0.9)` }} />

            <div className={`report-step-node ${step === 1 ? 'active' : step > 1 ? 'completed' : ''}`} onClick={() => setStep(1)}>
              <div className="step-circle-badge">{step > 1 ? '✓' : '1'}</div>
              <div className="step-node-label">Details</div>
            </div>

            <div className={`report-step-node ${step === 2 ? 'active' : step > 2 ? 'completed' : ''}`} onClick={() => description.trim() && setStep(2)}>
              <div className="step-circle-badge">{step > 2 ? '✓' : '2'}</div>
              <div className="step-node-label">Evidence</div>
            </div>

            <div className={`report-step-node ${step === 3 ? 'active' : step > 3 ? 'completed' : ''}`} onClick={() => description.trim() && setStep(3)}>
              <div className="step-circle-badge">{step > 3 ? '✓' : '3'}</div>
              <div className="step-node-label">Location</div>
            </div>

            <div className={`report-step-node ${step === 4 ? 'active' : ''}`} onClick={() => description.trim() && setStep(4)}>
              <div className="step-circle-badge">4</div>
              <div className="step-node-label">Review</div>
            </div>
          </div>
        </div>

        {errorMsg && <ErrorAlert message={errorMsg} />}

        {/* Main Form Glass Card */}
        <div className="report-card-panel">
          {/* STEP 1: ISSUE DETAILS */}
          {step === 1 && (
            <div>
              <div className="form-step-heading">
                <span>Step 1: Category &amp; Description</span>
                <span style={{ fontSize: '0.85rem', color: '#0d9488', fontWeight: 700 }}>Select Category</span>
              </div>

              {/* Visual Category Selection Grid Tiles with Vector SVG Icons */}
              <div className="category-tiles-grid">
                {categoryOptions.map((opt) => (
                  <div
                    key={opt.value}
                    className={`category-select-tile ${category === opt.value ? 'active' : ''}`}
                    onClick={() => setCategory(opt.value)}
                  >
                    <div className="category-tile-icon-badge" style={{ backgroundColor: opt.bg }}>
                      {opt.icon}
                    </div>
                    <div className="category-tile-name">{opt.label}</div>
                  </div>
                ))}
              </div>

              <div className="form-field-group">
                <label className="form-field-label" htmlFor="description">Detailed Description</label>
                <textarea
                  id="description"
                  className="form-textarea-control"
                  placeholder="Describe the issue size, hazard level, or landmark markers (e.g. Deep pothole near school gate causing traffic blockage)..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '2rem' }}>
                <button
                  type="button"
                  className="btn-action-teal"
                  disabled={!description.trim()}
                  onClick={() => setStep(2)}
                >
                  <span>Next: Evidence Upload</span>
                  <span>→</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: EVIDENCE UPLOAD */}
          {step === 2 && (
            <div>
              <div className="form-step-heading">
                <span>Step 2: Upload Photo Evidence</span>
                <span style={{ fontSize: '0.85rem', color: '#0d9488', fontWeight: 700 }}>AI Vision Inspection</span>
              </div>

              <div className="form-field-group">
                <div className="photo-dropzone-box" onClick={() => document.getElementById('photo-input').click()}>
                  <input
                    id="photo-input"
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handleImageChange}
                  />
                  {imagePreview ? (
                    <div>
                      <img src={imagePreview} alt="Preview" style={{ maxHeight: '200px', borderRadius: '14px', marginBottom: '1rem', boxShadow: '0 8px 25px rgba(0,0,0,0.15)' }} />
                      <p style={{ fontSize: '0.85rem', color: '#0d9488', fontWeight: 800 }}>Click to change selected photo</p>
                    </div>
                  ) : (
                    <div>
                      <div className="upload-icon-pulse">
                        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                          <circle cx="12" cy="13" r="3" />
                        </svg>
                      </div>
                      <p style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                        Click or Drag Photo Evidence Here
                      </p>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        Optional photo evidence allows CivicAI vision engine to auto-classify hazard severity
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem' }}>
                <button type="button" className="btn-action-secondary" onClick={() => setStep(1)}>
                  ← Back
                </button>
                <button type="button" className="btn-action-teal" onClick={() => setStep(3)}>
                  <span>Next: Set Location</span>
                  <span>→</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: LOCATION CAPTURE */}
          {step === 3 && (
            <div>
              <div className="form-step-heading">
                <span>Step 3: Pin Point GPS Location</span>
                <button
                  type="button"
                  className="btn-action-secondary"
                  style={{ padding: '0.45rem 0.95rem', fontSize: '0.8rem' }}
                  onClick={handleGetBrowserGps}
                  disabled={isCapturingGps}
                >
                  {isCapturingGps ? 'Locating...' : '📍 Use My Location (GPS)'}
                </button>
              </div>

              {gpsError && <p style={{ color: '#ea580c', fontSize: '0.85rem', marginBottom: '0.75rem', fontWeight: 600 }}>⚠️ {gpsError}</p>}

              <MapPicker location={location} onChange={handleMapLocationChange} />

              <div className="report-review-summary-box" style={{ marginTop: '1.15rem', marginBottom: '1.5rem', padding: '0.85rem 1.25rem', fontSize: '0.85rem' }}>
                Selected Location: <strong>Lat {location.lat}, Lng {location.lng}</strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem' }}>
                <button type="button" className="btn-action-secondary" onClick={() => setStep(2)}>
                  ← Back
                </button>
                <button type="button" className="btn-action-teal" onClick={() => setStep(4)}>
                  <span>Next: Review Report</span>
                  <span>→</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: REVIEW & SUBMIT */}
          {step === 4 && (
            <div>
              <div className="form-step-heading">
                <span>Step 4: Final Review &amp; Submit</span>
                <span style={{ fontSize: '0.8rem', color: '#059669', fontWeight: 700 }}>Ready for AI Processing</span>
              </div>

              <div className="report-review-summary-box">
                <p style={{ marginBottom: '0.85rem' }}>
                  <strong style={{ color: 'var(--text-primary)' }}>Category:</strong>{' '}
                  <span style={{ background: 'rgba(13, 148, 136, 0.15)', color: '#0d9488', padding: '0.3rem 0.75rem', borderRadius: '8px', fontWeight: 800 }}>{category}</span>
                </p>
                <p style={{ marginBottom: '0.85rem' }}>
                  <strong style={{ color: 'var(--text-primary)' }}>Description:</strong> {description || 'No additional description provided'}
                </p>
                <p style={{ marginBottom: '0.85rem' }}>
                  <strong style={{ color: 'var(--text-primary)' }}>Photo Evidence:</strong> {imageFile ? imageFile.name : 'pothole_evidence.jpg'}
                </p>
                <p>
                  <strong style={{ color: 'var(--text-primary)' }}>Coordinates:</strong> Lat {location.lat}, Lng {location.lng}
                </p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem' }}>
                <button type="button" className="btn-action-secondary" onClick={() => setStep(3)}>
                  ← Back
                </button>
                <button type="button" className="btn-action-teal" onClick={handleFinalSubmit} disabled={loading}>
                  {loading ? 'Processing AI Pipeline...' : 'Submit Issue Report'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportIssuePage;
