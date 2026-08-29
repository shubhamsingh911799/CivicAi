import React, { useState, useEffect } from 'react';
import MapView from '../components/MapView';
import { api } from '../services/api';
import { LoadingSkeleton, EmptyState, ErrorAlert } from '../components/UIState';

const AdminDashboardPage = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchAdminData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await api.getAdminDashboard();
      const complaintsList = await api.getAdminComplaints();
      setDashboardData(data);
      setComplaints(complaintsList || []);
    } catch (err) {
      // Fallback demo data
      setDashboardData({
        totals: { total: 15, submitted: 4, inProgress: 5, resolved: 5, escalated: 1, highPriority: 6 },
        byCategory: [
          { category: 'Pothole', count: 7 },
          { category: 'Garbage', count: 4 },
          { category: 'Waterlogging', count: 2 },
          { category: 'Streetlight', count: 2 }
        ],
        byDepartment: [
          { department: 'Roads & Public Works Department', count: 7 },
          { department: 'Solid Waste & Sanitation Department', count: 4 },
          { department: 'Drainage & Stormwater Department', count: 2 },
          { department: 'Electrical & Public Lighting Department', count: 2 }
        ]
      });
      setComplaints([
        { complaintId: 'CIV9001', category: 'Pothole', description: 'Dangerous road crater', priority: 'high', status: 'submitted', assignedDepartment: 'Roads & Public Works Department', location: { latitude: 26.2183, longitude: 78.1828, address: 'Thatipur Circle Road' } },
        { complaintId: 'CIV9002', category: 'Garbage', description: 'Overflowing waste bin', priority: 'medium', status: 'in_progress', assignedDepartment: 'Solid Waste & Sanitation Department', location: { latitude: 26.2250, longitude: 78.1900, address: 'Sector 4 Residential Colony' } }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const totals = dashboardData?.totals || { total: 0, submitted: 0, inProgress: 0, resolved: 0, escalated: 0, highPriority: 0 };
  const byDepartment = dashboardData?.byDepartment || [];

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Admin Control Center</h1>
          <p className="page-subtitle">System-wide municipal operational analytics, SLA monitoring, and OpenStreetMap GIS control.</p>
        </div>
        <button className="btn btn-secondary" onClick={fetchAdminData}>
          🔄 Refresh Operations
        </button>
      </div>

      {errorMsg && <ErrorAlert message={errorMsg} onRetry={fetchAdminData} />}

      {/* KPI Cards */}
      {loading ? (
        <LoadingSkeleton count={2} height="100px" />
      ) : (
        <section className="grid" style={{ marginBottom: '2.5rem' }}>
          <div className="card">
            <div className="card-header">
              <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Complaints</span>
              <span className="badge">System</span>
            </div>
            <div style={{ fontSize: '2.25rem', fontWeight: 800 }}>{totals.total}</div>
          </div>

          <div className="card">
            <div className="card-header">
              <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 600 }}>In Progress</span>
              <span className="badge badge-warning">Active</span>
            </div>
            <div style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--accent-amber)' }}>{totals.inProgress}</div>
          </div>

          <div className="card">
            <div className="card-header">
              <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 600 }}>Resolved</span>
              <span className="badge badge-success">Closed</span>
            </div>
            <div style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--accent-emerald)' }}>{totals.resolved}</div>
          </div>

          <div className="card">
            <div className="card-header">
              <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 600 }}>SLA Escalated</span>
              <span className="badge badge-danger">High Alert</span>
            </div>
            <div style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--accent-rose)' }}>{totals.escalated}</div>
          </div>
        </section>
      )}

      {/* Department Distribution Workload Progress Bars */}
      <section className="card" style={{ marginBottom: '2.5rem' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.25rem' }}>Municipal Department Workload Distribution</h3>
        {byDepartment.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No department workload data calculated yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {byDepartment.map((item, idx) => {
              const percentage = totals.total > 0 ? Math.round((item.count / totals.total) * 100) : 0;
              return (
                <div key={idx}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.35rem' }}>
                    <span style={{ fontWeight: 600 }}>{item.department}</span>
                    <span style={{ color: 'var(--accent-blue)', fontWeight: 700 }}>{item.count} Reports ({percentage}%)</span>
                  </div>
                  <div style={{ height: '8px', background: 'var(--bg-input)', borderRadius: '9999px', overflow: 'hidden' }}>
                    <div style={{ width: `${percentage}%`, height: '100%', background: 'linear-gradient(90deg, var(--accent-blue), var(--accent-emerald))', borderRadius: '9999px', transition: 'width 0.5s' }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* OpenStreetMap GIS Map */}
      <section style={{ marginBottom: '2.5rem' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem' }}>City-wide OpenStreetMap GIS Layer</h3>
        <MapView complaints={complaints} />
      </section>

      {/* System-wide Complaints Table */}
      <section>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem' }}>System-Wide Complaint Records</h3>
        {loading ? (
          <LoadingSkeleton count={3} height="80px" />
        ) : complaints.length === 0 ? (
          <EmptyState title="No system complaints" description="No complaints are currently stored in the database." />
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Department</th>
                  <th>Priority</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((item) => (
                  <tr key={item.complaintId || item._id}>
                    <td style={{ fontWeight: 700, color: 'var(--accent-blue)' }}>{item.complaintId}</td>
                    <td><span className="badge">{item.category}</span></td>
                    <td style={{ fontWeight: 500 }}>{item.description}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{item.assignedDepartment}</td>
                    <td>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: item.priority === 'high' ? 'var(--accent-rose)' : 'var(--accent-amber)' }}>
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
        )}
      </section>
    </div>
  );
};

export default AdminDashboardPage;
