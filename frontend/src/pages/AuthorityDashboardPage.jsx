import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { LoadingSkeleton, EmptyState, ErrorAlert } from '../components/UIState';

const AuthorityDashboardPage = () => {
  const { user, department } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState(null);

  // Resolution Modal State
  const [resolvingComplaint, setResolvingComplaint] = useState(null);
  const [resolutionText, setResolutionText] = useState('');
  const [modalError, setModalError] = useState('');

  const fetchAssignedData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await api.getAssignedComplaints();
      setComplaints(data || []);
    } catch (err) {
      // Fallback demo data
      setComplaints([
        {
          _id: '1',
          complaintId: 'CIV9001',
          category: 'Pothole',
          description: 'Dangerous road crater near main transit gate',
          status: 'submitted',
          priority: 'high',
          assignedDepartment: department || 'Roads & Public Works Department',
          createdAt: new Date()
        },
        {
          _id: '2',
          complaintId: 'CIV9002',
          category: 'Pothole',
          description: 'Asphalt erosion causing traffic slowdown',
          status: 'in_progress',
          priority: 'medium',
          assignedDepartment: department || 'Roads & Public Works Department',
          createdAt: new Date()
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignedData();
  }, []);

  const handleAccept = async (id) => {
    setActionLoadingId(id);
    try {
      await api.acceptComplaint(id);
      await fetchAssignedData();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to accept complaint');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleOpenResolveModal = (complaint) => {
    setResolvingComplaint(complaint);
    setResolutionText('');
    setModalError('');
  };

  const handleResolveSubmit = async (e) => {
    e.preventDefault();
    if (!resolutionText.trim()) {
      setModalError('Resolution description is required.');
      return;
    }

    setActionLoadingId(resolvingComplaint._id || resolvingComplaint.complaintId);
    try {
      await api.resolveComplaint(resolvingComplaint._id || resolvingComplaint.complaintId, resolutionText.trim());
      setResolvingComplaint(null);
      await fetchAssignedData();
    } catch (err) {
      setModalError(err.message || 'Failed to resolve complaint');
    } finally {
      setActionLoadingId(null);
    }
  };

  const submittedCount = complaints.filter(c => c.status === 'submitted').length;
  const inProgressCount = complaints.filter(c => c.status === 'in_progress').length;
  const resolvedCount = complaints.filter(c => c.status === 'resolved').length;
  const escalatedCount = complaints.filter(c => c.status === 'escalated' || c.sla?.breached).length;

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Authority Workload Operations</h1>
          <p className="page-subtitle">
            Municipal Department: <span className="badge badge-warning" style={{ fontSize: '0.85rem' }}>🏛️ {department || 'Department Operations'}</span>
          </p>
        </div>
        <button className="btn btn-secondary" onClick={fetchAssignedData}>
          🔄 Refresh Workload
        </button>
      </div>

      {errorMsg && <ErrorAlert message={errorMsg} onRetry={fetchAssignedData} />}

      {/* KPI Cards */}
      <section className="grid" style={{ marginBottom: '2.5rem' }}>
        <div className="card">
          <div className="card-header">
            <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Assigned</span>
            <span className="badge">Total</span>
          </div>
          <div style={{ fontSize: '2.25rem', fontWeight: 800 }}>{complaints.length}</div>
        </div>

        <div className="card">
          <div className="card-header">
            <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 600 }}>Action Required</span>
            <span className="badge badge-warning">Submitted</span>
          </div>
          <div style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--accent-amber)' }}>{submittedCount}</div>
        </div>

        <div className="card">
          <div className="card-header">
            <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 600 }}>In Progress</span>
            <span className="badge badge-info">Active</span>
          </div>
          <div style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--accent-purple)' }}>{inProgressCount}</div>
        </div>

        <div className="card">
          <div className="card-header">
            <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 600 }}>SLA Escalations</span>
            <span className="badge badge-danger">High Alert</span>
          </div>
          <div style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--accent-rose)' }}>{escalatedCount}</div>
        </div>
      </section>

      {/* Assigned Complaints Table */}
      <section>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem' }}>Assigned Municipal Complaints</h3>

        {loading ? (
          <LoadingSkeleton count={3} height="90px" />
        ) : complaints.length === 0 ? (
          <EmptyState
            icon="🏛️"
            title="No complaints assigned"
            description="There are currently no active complaints assigned to your municipal department."
          />
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((item) => {
                  const targetId = item._id || item.complaintId;
                  const isProcessing = actionLoadingId === targetId;

                  return (
                    <tr key={targetId}>
                      <td style={{ fontWeight: 700, color: 'var(--accent-blue)' }}>{item.complaintId}</td>
                      <td><span className="badge">{item.category}</span></td>
                      <td style={{ fontWeight: 500 }}>{item.description}</td>
                      <td>
                        <span style={{
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          color: item.priority === 'high' ? 'var(--accent-rose)' : 'var(--accent-amber)'
                        }}>
                          {(item.priority || 'medium').toUpperCase()}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${item.status === 'resolved' ? 'badge-success' : item.status === 'in_progress' ? 'badge-warning' : 'badge-danger'}`}>
                          {item.status.toUpperCase().replace('_', ' ')}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          {item.status === 'submitted' && (
                            <button
                              className="btn btn-primary"
                              style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
                              onClick={() => handleAccept(targetId)}
                              disabled={isProcessing}
                            >
                              {isProcessing ? 'Accepting...' : 'Accept'}
                            </button>
                          )}

                          {item.status === 'in_progress' && (
                            <button
                              className="btn btn-secondary"
                              style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', borderColor: 'var(--accent-emerald)', color: 'var(--accent-emerald)' }}
                              onClick={() => handleOpenResolveModal(item)}
                              disabled={isProcessing}
                            >
                              Resolve Issue
                            </button>
                          )}

                          {item.status === 'resolved' && (
                            <span style={{ fontSize: '0.8rem', color: 'var(--accent-emerald)', fontWeight: 600 }}>
                              ✓ Resolved
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Inline Resolution Modal */}
      {resolvingComplaint && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.75)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '1rem'
        }}>
          <div className="card" style={{ maxWidth: '500px', width: '100%', padding: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              Resolve Complaint ({resolvingComplaint.complaintId})
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.25rem' }}>
              Enter official resolution details (e.g. Asphalt patching completed by municipal maintenance crew).
            </p>

            {modalError && <ErrorAlert message={modalError} />}

            <form onSubmit={handleResolveSubmit}>
              <div className="form-group">
                <label className="form-label">Resolution Description</label>
                <textarea
                  className="form-textarea"
                  placeholder="Describe repair actions performed..."
                  value={resolutionText}
                  onChange={(e) => setResolutionText(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setResolvingComplaint(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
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

export default AuthorityDashboardPage;
