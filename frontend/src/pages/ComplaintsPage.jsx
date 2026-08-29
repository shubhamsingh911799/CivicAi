import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const ComplaintsPage = () => {
  const [filter, setFilter] = useState('ALL');

  const mockComplaints = [
    {
      id: 'CIV1024',
      category: 'Pothole',
      title: 'Deep road crater causing vehicle damage',
      location: 'Thatipur Circle Road',
      date: '2026-08-28',
      status: 'In Progress',
      priority: 'High',
      dept: 'Road Infrastructure Dept',
      badgeClass: 'badge-warning'
    },
    {
      id: 'CIV1019',
      category: 'Streetlight',
      title: 'Dark zone due to 3 non-functional street poles',
      location: 'Sector 4 Residential Colony',
      date: '2026-08-25',
      status: 'Resolved',
      priority: 'Medium',
      dept: 'Electrical Division',
      badgeClass: 'badge-success'
    },
    {
      id: 'CIV1015',
      category: 'Waterlogging',
      title: 'Monsoon drainage blockage in market lane',
      location: 'Main Bazaar Ward 9',
      date: '2026-08-22',
      status: 'Pending SLA',
      priority: 'High',
      dept: 'Drainage & Sanitation',
      badgeClass: 'badge-danger'
    },
    {
      id: 'CIV1011',
      category: 'Garbage',
      title: 'Uncleared municipal bin overflowing on footpath',
      location: 'Railway Station Road',
      date: '2026-08-20',
      status: 'Resolved',
      priority: 'Low',
      dept: 'Waste Management',
      badgeClass: 'badge-success'
    }
  ];

  const filteredComplaints = filter === 'ALL'
    ? mockComplaints
    : mockComplaints.filter(item => item.status.toUpperCase().includes(filter));

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">My Reported Complaints</h1>
          <p className="page-subtitle">View complaint status history, assigned municipal departments, and SLAs.</p>
        </div>
        <Link to="/report" className="btn btn-primary">
          + New Report
        </Link>
      </div>

      {/* Filter Pills */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {['ALL', 'IN PROGRESS', 'RESOLVED', 'PENDING SLA'].map((item) => (
          <button
            key={item}
            className={`btn ${filter === item ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.4rem 0.875rem', fontSize: '0.85rem' }}
            onClick={() => setFilter(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Complaints List / Table */}
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Ticket ID</th>
              <th>Category</th>
              <th>Issue Summary</th>
              <th>Location</th>
              <th>Assigned Department</th>
              <th>Date</th>
              <th>Priority</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredComplaints.map((item) => (
              <tr key={item.id}>
                <td style={{ fontWeight: 700, color: 'var(--accent-blue)' }}>{item.id}</td>
                <td><span className="badge">{item.category}</span></td>
                <td style={{ fontWeight: 500 }}>{item.title}</td>
                <td style={{ color: 'var(--text-muted)' }}>{item.location}</td>
                <td style={{ color: 'var(--text-muted)' }}>{item.dept}</td>
                <td style={{ color: 'var(--text-muted)' }}>{item.date}</td>
                <td>
                  <span style={{
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    color: item.priority === 'High' ? 'var(--accent-rose)' : item.priority === 'Medium' ? 'var(--accent-amber)' : 'var(--text-muted)'
                  }}>
                    {item.priority}
                  </span>
                </td>
                <td><span className={`badge ${item.badgeClass}`}>{item.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ComplaintsPage;
