import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import MapView from '../components/MapView';

const AdminDashboardPage = () => {
  const [filter, setFilter] = useState('ALL');
  const [showMap, setShowMap] = useState(true);

  const [allComplaints] = useState([
    {
      id: 'CIV1024',
      category: 'Pothole',
      title: 'Deep road crater near central bus stop',
      location: { latitude: 26.2183, longitude: 78.1828, address: 'Thatipur Circle Road, Gwalior' },
      date: '2026-08-28',
      status: 'submitted',
      priority: 'High',
      dept: 'Roads & Public Works Department',
      citizenName: 'Rahul Sharma',
      badgeClass: 'badge-danger'
    },
    {
      id: 'CIV1022',
      category: 'Pothole',
      title: 'Cracked asphalt trench on transit corridor',
      location: { latitude: 26.2215, longitude: 78.1842, address: 'Morar Main Road, Ward 14' },
      date: '2026-08-27',
      status: 'in_progress',
      priority: 'High',
      dept: 'Roads & Public Works Department',
      citizenName: 'Priya Singh',
      badgeClass: 'badge-warning'
    },
    {
      id: 'CIV1019',
      category: 'Streetlight',
      title: 'Dark zone due to 3 non-functional street poles',
      location: { latitude: 26.2250, longitude: 78.1900, address: 'Sector 4 Residential Colony' },
      date: '2026-08-25',
      status: 'resolved',
      priority: 'Medium',
      dept: 'Electrical & Public Lighting Department',
      citizenName: 'Pooja Gupta',
      badgeClass: 'badge-success'
    },
    {
      id: 'CIV1015',
      category: 'Waterlogging',
      title: 'Monsoon drainage blockage in market lane',
      location: { latitude: 26.2150, longitude: 78.1780, address: 'Main Bazaar Ward 9' },
      date: '2026-08-22',
      status: 'escalated',
      priority: 'High',
      dept: 'Drainage & Stormwater Department',
      citizenName: 'Vikas Kumar',
      badgeClass: 'badge-danger'
    },
    {
      id: 'CIV1011',
      category: 'Garbage',
      title: 'Uncleared municipal bin overflowing on footpath',
      location: { latitude: 26.2100, longitude: 78.1720, address: 'Railway Station Road' },
      date: '2026-08-20',
      status: 'resolved',
      priority: 'Low',
      dept: 'Solid Waste & Sanitation Department',
      citizenName: 'Amit Verma',
      badgeClass: 'badge-success'
    }
  ]);

  const filteredComplaints = filter === 'ALL'
    ? allComplaints
    : allComplaints.filter(c => c.status.toUpperCase() === filter);

  const totalCount = allComplaints.length;
  const submittedCount = allComplaints.filter(c => c.status === 'submitted').length;
  const inProgressCount = allComplaints.filter(c => c.status === 'in_progress').length;
  const resolvedCount = allComplaints.filter(c => c.status === 'resolved').length;
  const escalatedCount = allComplaints.filter(c => c.status === 'escalated').length;

  const departmentBreakdown = [
    { name: 'Roads & Public Works', count: 2, share: '40%' },
    { name: 'Electrical & Lighting', count: 1, share: '20%' },
    { name: 'Drainage & Stormwater', count: 1, share: '20%' },
    { name: 'Solid Waste & Sanitation', count: 1, share: '20%' }
  ];

  return (
    <div>
      {/* Header */}
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ fontSize: '0.85rem', color: 'var(--accent-purple, #a855f7)', fontWeight: 600, textTransform: 'uppercase', tracking: '0.05em' }}>
            System Administration & Control Center
          </div>
          <h1 className="page-title">CivicAI Global Admin Dashboard</h1>
          <p className="page-subtitle">Real-time municipal performance analytics, OpenStreetMap GIS monitoring, and department oversight.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-secondary" onClick={() => setShowMap(!showMap)}>
            {showMap ? '🗺️ Hide City Map' : '🗺️ Show City Map'}
          </button>
        </div>
      </div>

      {/* Analytics KPI Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Total Reports</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.25rem' }}>{totalCount}</div>
        </div>
        <div className="card" style={{ padding: '1.25rem', borderColor: 'rgba(59, 130, 246, 0.3)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--accent-blue)', fontWeight: 700, textTransform: 'uppercase' }}>Submitted</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-blue)', marginTop: '0.25rem' }}>{submittedCount}</div>
        </div>
        <div className="card" style={{ padding: '1.25rem', borderColor: 'rgba(245, 158, 11, 0.3)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--accent-amber)', fontWeight: 700, textTransform: 'uppercase' }}>In Progress</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-amber)', marginTop: '0.25rem' }}>{inProgressCount}</div>
        </div>
        <div className="card" style={{ padding: '1.25rem', borderColor: 'rgba(16, 185, 129, 0.3)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--accent-emerald)', fontWeight: 700, textTransform: 'uppercase' }}>Resolved</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-emerald)', marginTop: '0.25rem' }}>{resolvedCount}</div>
        </div>
        <div className="card" style={{ padding: '1.25rem', borderColor: 'rgba(239, 68, 68, 0.3)' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--accent-rose)', fontWeight: 700, textTransform: 'uppercase' }}>Escalated</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-rose)', marginTop: '0.25rem' }}>{escalatedCount}</div>
        </div>
      </div>

      {/* GIS City Map Overview */}
      {showMap && (
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>OpenStreetMap City-Wide GIS Layer</h2>
            <span style={{ fontSize: '0.8rem', color: 'var(--accent-blue)' }}>Hotspot Radius: 300m Active</span>
          </div>
          <MapView complaints={allComplaints} />
        </div>
      )}

      {/* Operational Breakdowns Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        {/* Department Volume Card */}
        <div className="card">
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>Complaints by Department</h3>
          {departmentBreakdown.map((dept, i) => (
            <div key={i} style={{ marginBottom: '0.875rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                <span>{dept.name}</span>
                <strong>{dept.count} ({dept.share})</strong>
              </div>
              <div style={{ background: 'var(--bg-input)', height: '6px', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{ background: 'var(--accent-blue)', height: '100%', width: dept.share }}></div>
              </div>
            </div>
          ))}
        </div>

        {/* System Health & AI Services Card */}
        <div className="card">
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>Microservice System Status</h3>
          <div style={{ fontSize: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.6rem 0', borderBottom: '1px solid var(--border-color)' }}>
              <span>Express Backend API (Port 5000)</span>
              <span className="badge badge-success">ONLINE</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.6rem 0', borderBottom: '1px solid var(--border-color)' }}>
              <span>FastAPI AI Microservice (Port 8000)</span>
              <span className="badge badge-success">ONLINE</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.6rem 0', borderBottom: '1px solid var(--border-color)' }}>
              <span>MongoDB Primary Database (Port 27017)</span>
              <span className="badge badge-success">CONNECTED</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.6rem 0' }}>
              <span>OpenStreetMap Leaflet GIS Engine</span>
              <span className="badge badge-success">ACTIVE</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {['ALL', 'SUBMITTED', 'IN_PROGRESS', 'RESOLVED', 'ESCALATED'].map((item) => (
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

      {/* Complaints Table */}
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Ticket ID</th>
              <th>Citizen</th>
              <th>Category</th>
              <th>Summary</th>
              <th>Assigned Department</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredComplaints.map((item) => (
              <tr key={item.id}>
                <td style={{ fontWeight: 700, color: 'var(--accent-blue)' }}>{item.id}</td>
                <td>{item.citizenName}</td>
                <td><span className="badge">{item.category}</span></td>
                <td style={{ fontWeight: 500 }}>{item.title}</td>
                <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{item.dept}</td>
                <td>
                  <span style={{
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    color: item.priority === 'High' ? 'var(--accent-rose)' : 'var(--accent-amber)'
                  }}>
                    {item.priority}
                  </span>
                </td>
                <td><span className={`badge ${item.badgeClass}`}>{item.status.toUpperCase().replace('_', ' ')}</span></td>
                <td>
                  <Link
                    to={`/admin/complaints/${item.id}`}
                    className="btn btn-secondary"
                    style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                  >
                    Inspect
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
