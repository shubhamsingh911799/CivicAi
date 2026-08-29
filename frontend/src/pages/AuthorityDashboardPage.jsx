import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const AuthorityDashboardPage = () => {
  const [filter, setFilter] = useState('ALL');
  const [department] = useState('Roads & Public Works Department');

  const [assignedComplaints, setAssignedComplaints] = useState([
    {
      id: 'CIV1024',
      category: 'Pothole',
      title: 'Deep road crater near central bus stop',
      location: { latitude: 26.2183, longitude: 78.1828, address: 'Thatipur Circle Road, Gwalior' },
      date: '2026-08-28',
      status: 'submitted',
      priority: 'High',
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
      citizenName: 'Priya Singh',
      badgeClass: 'badge-warning'
    },
    {
      id: 'CIV1018',
      category: 'Pothole',
      title: 'Minor road surface damage near park gate',
      location: { latitude: 26.2100, longitude: 78.1750, address: 'Gandhi Nagar Main Lane' },
      date: '2026-08-24',
      status: 'resolved',
      priority: 'Medium',
      citizenName: 'Amit Verma',
      badgeClass: 'badge-success',
      resolution: 'Asphalt patching completed by municipal maintenance unit.'
    }
  ]);

  const handleAccept = (id) => {
    setAssignedComplaints(prev => prev.map(c => {
      if (c.id === id) {
        return { ...c, status: 'in_progress', badgeClass: 'badge-warning' };
      }
      return c;
    }));
  };

  const handleResolve = (id) => {
    const resText = prompt('Enter resolution details (e.g. Surface repaired and asphalt laid):');
    if (!resText || !resText.trim()) return;

    setAssignedComplaints(prev => prev.map(c => {
      if (c.id === id) {
        return { ...c, status: 'resolved', badgeClass: 'badge-success', resolution: resText.trim() };
      }
      return c;
    }));
  };

  const filteredComplaints = filter === 'ALL'
    ? assignedComplaints
    : assignedComplaints.filter(c => c.status.toUpperCase() === filter);

  const totalAssigned = assignedComplaints.length;
  const submittedCount = assignedComplaints.filter(c => c.status === 'submitted').length;
  const inProgressCount = assignedComplaints.filter(c => c.status === 'in_progress').length;
  const resolvedCount = assignedComplaints.filter(c => c.status === 'resolved').length;

  return (
    <div>
      {/* Header */}
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ fontSize: '0.85rem', color: 'var(--accent-blue)', fontWeight: 600, textTransform: 'uppercase', tracking: '0.05em' }}>
            Municipal Authority Portal
          </div>
          <h1 className="page-title">{department}</h1>
          <p className="page-subtitle">Manage, accept, and resolve civic complaints assigned to your department.</p>
        </div>
        <div style={{ background: 'var(--bg-card)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', fontSize: '0.85rem' }}>
          Logged in as: <strong style={{ color: 'var(--accent-blue)' }}>Authority User (Roads Dept)</strong>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Total Assigned</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.25rem' }}>{totalAssigned}</div>
        </div>
        <div className="card" style={{ padding: '1.25rem', borderColor: 'rgba(239, 68, 68, 0.3)' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--accent-rose)', fontWeight: 600, textTransform: 'uppercase' }}>New Submitted</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-rose)', marginTop: '0.25rem' }}>{submittedCount}</div>
        </div>
        <div className="card" style={{ padding: '1.25rem', borderColor: 'rgba(245, 158, 11, 0.3)' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--accent-amber)', fontWeight: 600, textTransform: 'uppercase' }}>In Progress</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-amber)', marginTop: '0.25rem' }}>{inProgressCount}</div>
        </div>
        <div className="card" style={{ padding: '1.25rem', borderColor: 'rgba(16, 185, 129, 0.3)' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--accent-emerald)', fontWeight: 600, textTransform: 'uppercase' }}>Resolved</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-emerald)', marginTop: '0.25rem' }}>{resolvedCount}</div>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {['ALL', 'SUBMITTED', 'IN_PROGRESS', 'RESOLVED'].map((item) => (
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

      {/* Table */}
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Ticket ID</th>
              <th>Citizen</th>
              <th>Category</th>
              <th>Issue Summary</th>
              <th>Location</th>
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
                <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{item.location.address}</td>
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
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {item.status === 'submitted' && (
                      <button
                        className="btn btn-secondary"
                        style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', color: 'var(--accent-amber)' }}
                        onClick={() => handleAccept(item.id)}
                      >
                        Accept
                      </button>
                    )}
                    {item.status === 'in_progress' && (
                      <button
                        className="btn btn-primary"
                        style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                        onClick={() => handleResolve(item.id)}
                      >
                        Resolve
                      </button>
                    )}
                    <Link
                      to={`/authority/complaints/${item.id}`}
                      className="btn btn-secondary"
                      style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                    >
                      View
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AuthorityDashboardPage;
