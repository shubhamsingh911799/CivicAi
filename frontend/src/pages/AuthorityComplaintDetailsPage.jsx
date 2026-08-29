import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MapView from '../components/MapView';

const AuthorityComplaintDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [resolutionInput, setResolutionInput] = useState('');
  const [showResolveModal, setShowResolveModal] = useState(false);

  const [complaint, setComplaint] = useState({
    id: id || 'CIV1024',
    category: 'Pothole',
    description: 'Deep road crater near central bus stop causing severe traffic slowdowns and potential axle damage to passing vehicles.',
    location: { latitude: 26.2183, longitude: 78.1828, address: 'Thatipur Circle Road, Gwalior' },
    status: 'submitted',
    priority: 'High',
    assignedDepartment: 'Roads & Public Works Department',
    date: '2026-08-28 14:32:00',
    citizenName: 'Rahul Sharma',
    citizenEmail: 'rahul.sharma@example.com',
    resolution: null
  });

  const handleAccept = () => {
    setComplaint(prev => ({ ...prev, status: 'in_progress' }));
  };

  const handleResolveSubmit = (e) => {
    e.preventDefault();
    if (!resolutionInput.trim()) return;

    setComplaint(prev => ({
      ...prev,
      status: 'resolved',
      resolution: {
        description: resolutionInput.trim(),
        resolvedAt: new Date().toLocaleString(),
        resolvedBy: 'Roads Dept Authority Officer'
      }
    }));
    setShowResolveModal(false);
  };

  return (
    <div style={{ maxWidth: '840px', margin: '0 auto' }}>
      <button
        className="btn btn-secondary"
        style={{ marginBottom: '1.5rem', padding: '0.4rem 0.875rem', fontSize: '0.85rem' }}
        onClick={() => navigate('/authority')}
      >
        ← Back to Authority Dashboard
      </button>

      {/* Header */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
              <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Complaint #{complaint.id}</h1>
              <span className={`badge ${complaint.status === 'resolved' ? 'badge-success' : complaint.status === 'in_progress' ? 'badge-warning' : 'badge-danger'}`}>
                {complaint.status.toUpperCase().replace('_', ' ')}
              </span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Category: <strong>{complaint.category}</strong> | Priority: <strong style={{ color: 'var(--accent-rose)' }}>{complaint.priority}</strong>
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            {complaint.status === 'submitted' && (
              <button className="btn btn-primary" onClick={handleAccept}>
                Accept & Mark In Progress
              </button>
            )}
            {complaint.status === 'in_progress' && (
              <button className="btn btn-primary" onClick={() => setShowResolveModal(true)}>
                Resolve Complaint
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Grid details */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.5rem' }}>
        {/* Left Column: Complaint Details */}
        <div className="card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' }}>Issue Description</h3>
          <p style={{ color: 'var(--text-main)', lineHeight: '1.6', marginBottom: '1.5rem' }}>
            {complaint.description}
          </p>

          <div style={{ background: 'var(--bg-input)', padding: '1rem', borderRadius: 'var(--radius-md)', fontSize: '0.85rem' }}>
            <div style={{ marginBottom: '0.5rem' }}><strong>Citizen Name:</strong> {complaint.citizenName}</div>
            <div style={{ marginBottom: '0.5rem' }}><strong>Citizen Email:</strong> {complaint.citizenEmail}</div>
            <div style={{ marginBottom: '0.5rem' }}><strong>Assigned Department:</strong> {complaint.assignedDepartment}</div>
            <div><strong>Created Date:</strong> {complaint.date}</div>
          </div>

          {complaint.resolution && (
            <div style={{ marginTop: '1.5rem', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontWeight: 700, color: 'var(--accent-emerald)', marginBottom: '0.5rem' }}>✓ Resolution Details</div>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>{complaint.resolution.description}</p>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Resolved At: {complaint.resolution.resolvedAt} | Resolved By: {complaint.resolution.resolvedBy}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Location Map */}
        <div className="card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' }}>GPS Location & OpenStreetMap</h3>
          <div style={{ marginBottom: '1rem' }}>
            <MapView complaints={[complaint]} />
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            <strong>Location Address:</strong> {complaint.location.address}<br />
            <strong>Coordinates:</strong> Lat {complaint.location.latitude}, Lng {complaint.location.longitude}
          </div>
        </div>
      </div>

      {/* Resolution Modal */}
      {showResolveModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(15, 23, 42, 0.75)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '1rem'
        }}>
          <div className="card" style={{ maxWidth: '500px', width: '100%', padding: '1.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.75rem' }}>Resolve Complaint #{complaint.id}</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1rem' }}>
              Please enter the municipal action taken to resolve this civic complaint.
            </p>

            <form onSubmit={handleResolveSubmit}>
              <div className="form-group">
                <label className="form-label">Action / Resolution Summary</label>
                <textarea
                  className="form-textarea"
                  rows={4}
                  placeholder="e.g., Road surface repaired with asphalt layer. Inspection verified clean..."
                  value={resolutionInput}
                  onChange={(e) => setResolutionInput(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowResolveModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                >
                  Confirm Resolution
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuthorityComplaintDetailsPage;
