import React from 'react';
import { Link } from 'react-router-dom';

const DashboardPage = () => {
  const stats = [
    { title: 'Total Reported', value: '12', badge: 'Active Account', badgeClass: 'badge' },
    { title: 'In Progress', value: '4', badge: 'Routed to Dept', badgeClass: 'badge-warning' },
    { title: 'Resolved', value: '7', badge: 'Closed', badgeClass: 'badge-success' },
    { title: 'Pending SLA', value: '1', badge: 'Escalated', badgeClass: 'badge-danger' },
  ];

  const recentActivity = [
    { id: 'CIV1024', title: 'Severe Pothole on Main Road', location: 'Thatipur Circle', status: 'In Progress', date: '2026-08-28', category: 'Pothole', badgeClass: 'badge-warning' },
    { id: 'CIV1019', title: 'Broken Streetlight Near Park', location: 'City Park Sector 4', status: 'Resolved', date: '2026-08-25', category: 'Streetlight', badgeClass: 'badge-success' },
    { id: 'CIV1011', title: 'Uncollected Solid Waste', location: 'Market Ward 12', status: 'Resolved', date: '2026-08-20', category: 'Garbage', badgeClass: 'badge-success' },
  ];

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Citizen Dashboard</h1>
          <p className="page-subtitle">Track your civic complaints and monitor municipal response progress.</p>
        </div>
        <Link to="/report" className="btn btn-primary">
          + Report New Issue
        </Link>
      </div>

      {/* Stats Section */}
      <section className="grid" style={{ marginBottom: '2.5rem' }}>
        {stats.map((stat, idx) => (
          <div key={idx} className="card">
            <div className="card-header">
              <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 600 }}>{stat.title}</span>
              <span className={`badge ${stat.badgeClass}`}>{stat.badge}</span>
            </div>
            <div style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--text-main)' }}>
              {stat.value}
            </div>
          </div>
        ))}
      </section>

      {/* Quick Action Banner */}
      <div className="card" style={{
        background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.15), rgba(37, 99, 235, 0.15))',
        borderColor: 'rgba(56, 189, 248, 0.3)',
        marginBottom: '2.5rem'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              Pothole or Hazardous Road Issue?
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              Use our AI-assisted reporting tool to capture GPS coordinates and upload photo evidence.
            </p>
          </div>
          <Link to="/report" className="btn btn-primary">
            Launch Golden Flow Report
          </Link>
        </div>
      </div>

      {/* Recent Activity Table */}
      <section>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Recent Activity</h3>
          <Link to="/complaints" style={{ color: 'var(--accent-blue)', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 600 }}>
            View All Complaints →
          </Link>
        </div>

        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Complaint ID</th>
                <th>Category</th>
                <th>Title / Description</th>
                <th>Location</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentActivity.map((item) => (
                <tr key={item.id}>
                  <td style={{ fontWeight: 700, color: 'var(--accent-blue)' }}>{item.id}</td>
                  <td><span className="badge">{item.category}</span></td>
                  <td>{item.title}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{item.location}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{item.date}</td>
                  <td><span className={`badge ${item.badgeClass}`}>{item.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default DashboardPage;
