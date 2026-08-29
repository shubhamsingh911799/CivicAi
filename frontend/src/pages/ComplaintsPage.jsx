import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import MapView from '../components/MapView';
import { api } from '../services/api';

const ComplaintsPage = () => {
  const [filter, setFilter] = useState('ALL');
  const [showMap, setShowMap] = useState(true);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  const fallbackComplaints = [
    {
      id: 'CIV1024',
      complaintId: 'CIV1024',
      category: 'Pothole',
      description: 'Deep road crater causing vehicle damage',
      location: { latitude: 26.2183, longitude: 78.1828, address: 'Thatipur Circle Road, Gwalior' },
      createdAt: '2026-08-28',
      status: 'in_progress',
      priority: 'high',
      assignedDepartment: 'Roads & Public Works Department'
    },
    {
      id: 'CIV1019',
      complaintId: 'CIV1019',
      category: 'Streetlight',
      description: 'Dark zone due to 3 non-functional street poles',
      location: { latitude: 26.2250, longitude: 78.1900, address: 'Sector 4 Residential Colony' },
      createdAt: '2026-08-25',
      status: 'resolved',
      priority: 'medium',
      assignedDepartment: 'Electrical & Public Lighting Department',
      resolution: { description: 'Streetlight bulbs replaced by municipal repair unit.' }
    },
    {
      id: 'CIV1015',
      complaintId: 'CIV1015',
      category: 'Waterlogging',
      description: 'Monsoon drainage blockage in market lane',
      location: { latitude: 26.2150, longitude: 78.1780, address: 'Main Bazaar Ward 9' },
      createdAt: '2026-08-22',
      status: 'escalated',
      priority: 'high',
      assignedDepartment: 'Drainage & Stormwater Department'
    }
  ];

  useEffect(() => {
    const fetchComplaintsData = async () => {
      try {
        const data = await api.getComplaints();
        if (data && data.length > 0) {
          setComplaints(data);
        } else {
          setComplaints(fallbackComplaints);
        }
      } catch (err) {
        setComplaints(fallbackComplaints);
      } finally {
        setLoading(false);
      }
    };
    fetchComplaintsData();
  }, []);

  const filteredComplaints = filter === 'ALL'
    ? complaints
    : complaints.filter(item => item.status.toUpperCase().includes(filter));

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">My Reported Complaints</h1>
          <p className="page-subtitle">Track real-time status updates, OpenStreetMap location markers, and resolution details.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-secondary" onClick={() => setShowMap(!showMap)}>
            {showMap ? '🗺️ Hide Map' : '🗺️ Show Map'}
          </button>
          <Link to="/report" className="btn btn-primary">
            + New Report
          </Link>
        </div>
      </div>

      {/* Filter Pills */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {['ALL', 'IN_PROGRESS', 'RESOLVED', 'ESCALATED'].map((item) => (
          <button
            key={item}
            className={`btn ${filter === item ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.4rem 0.875rem', fontSize: '0.85rem' }}
            onClick={() => setFilter(item)}
          >
            {item.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* OpenStreetMap GIS View */}
      {showMap && (
        <div style={{ marginBottom: '2rem' }}>
          <MapView complaints={filteredComplaints} />
        </div>
      )}

      {/* Complaints List / Table */}
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Ticket ID</th>
              <th>Category</th>
              <th>Issue Summary</th>
              <th>Location Address</th>
              <th>Assigned Department</th>
              <th>Date</th>
              <th>Priority</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredComplaints.map((item) => (
              <tr key={item.id || item.complaintId}>
                <td style={{ fontWeight: 700, color: 'var(--accent-blue)' }}>{item.complaintId || item.id}</td>
                <td><span className="badge">{item.category}</span></td>
                <td style={{ fontWeight: 500 }}>{item.description}</td>
                <td style={{ color: 'var(--text-muted)' }}>{item.location?.address}</td>
                <td style={{ color: 'var(--text-muted)' }}>{item.assignedDepartment}</td>
                <td style={{ color: 'var(--text-muted)' }}>{new Date(item.createdAt || item.date).toLocaleDateString()}</td>
                <td>
                  <span style={{
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    color: item.priority === 'high' || item.priority === 'High' ? 'var(--accent-rose)' : 'var(--accent-amber)'
                  }}>
                    {(item.priority || 'medium').toUpperCase()}
                  </span>
                </td>
                <td>
                  <span className={`badge ${item.status === 'resolved' ? 'badge-success' : item.status === 'in_progress' ? 'badge-warning' : 'badge-danger'}`}>
                    {item.status.toUpperCase().replace('_', ' ')}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ComplaintsPage;
