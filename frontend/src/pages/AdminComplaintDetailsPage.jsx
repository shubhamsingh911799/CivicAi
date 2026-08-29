import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MapView from '../components/MapView';

const AdminComplaintDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [complaint] = useState({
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
    aiConfidence: 0.95,
    aiCategory: 'Pothole',
    isDuplicate: false,
    matchedComplaintId: null,
    resolution: null
  });

  return (
    <div style={{ maxWidth: '840px', margin: '0 auto' }}>
      <button
        className="btn btn-secondary"
        style={{ marginBottom: '1.5rem', padding: '0.4rem 0.875rem', fontSize: '0.85rem' }}
        onClick={() => navigate('/admin')}
      >
        ← Back to Admin Control Center
      </button>

      {/* Header */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
              <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Admin Inspection — #{complaint.id}</h1>
              <span className={`badge ${complaint.status === 'resolved' ? 'badge-success' : complaint.status === 'in_progress' ? 'badge-warning' : 'badge-danger'}`}>
                {complaint.status.toUpperCase().replace('_', ' ')}
              </span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Category: <strong>{complaint.category}</strong> | Priority: <strong style={{ color: 'var(--accent-rose)' }}>{complaint.priority}</strong> | Dept: <strong>{complaint.assignedDepartment}</strong>
            </p>
          </div>
        </div>
      </div>

      {/* Grid Inspector */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.5rem' }}>
        {/* Left Column: Complaint & AI Metadata */}
        <div className="card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' }}>Full Issue Payload</h3>
          <p style={{ color: 'var(--text-main)', lineHeight: '1.6', marginBottom: '1.5rem' }}>
            {complaint.description}
          </p>

          <div style={{ background: 'var(--bg-input)', padding: '1rem', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
            <div style={{ marginBottom: '0.5rem' }}><strong>Submitted By:</strong> {complaint.citizenName} ({complaint.citizenEmail})</div>
            <div style={{ marginBottom: '0.5rem' }}><strong>Assigned Department:</strong> {complaint.assignedDepartment}</div>
            <div style={{ marginBottom: '0.5rem' }}><strong>Submitted Date:</strong> {complaint.date}</div>
            <div><strong>Priority Level:</strong> {complaint.priority}</div>
          </div>

          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem' }}>FastAPI AI Service Inference</h3>
          <div style={{ background: 'var(--bg-input)', padding: '1rem', borderRadius: 'var(--radius-md)', fontSize: '0.85rem' }}>
            <div style={{ marginBottom: '0.5rem' }}><strong>Detected Category:</strong> {complaint.aiCategory}</div>
            <div style={{ marginBottom: '0.5rem' }}><strong>AI Confidence Score:</strong> {complaint.aiConfidence * 100}%</div>
            <div style={{ marginBottom: '0.5rem' }}><strong>Duplicate Status:</strong> {complaint.isDuplicate ? `Match Found (${complaint.matchedComplaintId})` : 'No Duplicate Signals'}</div>
            <div><strong>Inference Method:</strong> Deterministic Rule-Based Classification Engine</div>
          </div>

          {complaint.resolution && (
            <div style={{ marginTop: '1.5rem', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontWeight: 700, color: 'var(--accent-emerald)', marginBottom: '0.5rem' }}>✓ Authority Resolution Recorded</div>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>{complaint.resolution.description}</p>
            </div>
          )}
        </div>

        {/* Right Column: Location Map */}
        <div className="card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' }}>OpenStreetMap GIS Coordinates</h3>
          <div style={{ marginBottom: '1rem' }}>
            <MapView complaints={[complaint]} />
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            <strong>Address:</strong> {complaint.location.address}<br />
            <strong>Coordinates:</strong> Latitude {complaint.location.latitude}, Longitude {complaint.location.longitude}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminComplaintDetailsPage;
