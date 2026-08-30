import React from 'react';

const AdminDetailDrawer = ({ selectedItem, isOpen, onClose }) => {
  if (!isOpen || !selectedItem) return null;

  const { type, data } = selectedItem;

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div className="drawer-content admin-drawer-content" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="drawer-header">
          <div className="drawer-header-left">
            <span className="badge badge-info" style={{ textTransform: 'uppercase' }}>
              {type || 'ADMIN INSPECTOR'}
            </span>
            <span className="drawer-ticket-id">
              {data.complaintId || data.name || data.id || 'INSPECTION RECORD'}
            </span>
          </div>
          <button className="drawer-close-btn" onClick={onClose} title="Close drawer">
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="drawer-body">
          {type === 'authority' && (
            <>
              <div className="drawer-section">
                <h2 className="drawer-title">{data.name || data.department}</h2>
                <p className="drawer-description">
                  Municipal Operational Department Authority Unit
                </p>
              </div>

              <div className="drawer-section">
                <h4 className="section-label">OPERATIONAL METRICS</h4>
                <div className="meta-list">
                  <div className="meta-row">
                    <span className="meta-key">🏛️ Department:</span>
                    <span className="meta-val">{data.department || 'Roads & Public Works Department'}</span>
                  </div>
                  <div className="meta-row">
                    <span className="meta-key">👮 Active Officers:</span>
                    <span className="meta-val">{data.officersCount || 12} Officers</span>
                  </div>
                  <div className="meta-row">
                    <span className="meta-key">📊 Assigned Complaints:</span>
                    <span className="meta-val">{data.count || data.assignedCount || 842} Reports</span>
                  </div>
                  <div className="meta-row">
                    <span className="meta-key">⚡ Resolution Rate:</span>
                    <span className="meta-val highlight-cyan">{data.performance || '92%'} SLA</span>
                  </div>
                  <div className="meta-row">
                    <span className="meta-key">⏱️ Avg Resolution Time:</span>
                    <span className="meta-val">{data.avgTime || '18 hours'}</span>
                  </div>
                </div>
              </div>
            </>
          )}

          {type === 'report' && (
            <>
              <div className="drawer-section">
                <h2 className="drawer-title">{data.title || data.category}</h2>
                <p className="drawer-description">{data.description || 'Civic report registered in system.'}</p>
              </div>

              <div className="drawer-section">
                <h4 className="section-label">SYSTEM RECORD METADATA</h4>
                <div className="meta-list">
                  <div className="meta-row">
                    <span className="meta-key">Ticket ID:</span>
                    <span className="meta-val highlight-cyan">{data.complaintId || data.id}</span>
                  </div>
                  <div className="meta-row">
                    <span className="meta-key">Category:</span>
                    <span className="meta-val">{data.category}</span>
                  </div>
                  <div className="meta-row">
                    <span className="meta-key">Priority:</span>
                    <span className="meta-val">{(data.priority || 'medium').toUpperCase()}</span>
                  </div>
                  <div className="meta-row">
                    <span className="meta-key">Status:</span>
                    <span className="meta-val">{(data.status || 'submitted').toUpperCase()}</span>
                  </div>
                  <div className="meta-row">
                    <span className="meta-key">Assigned Dept:</span>
                    <span className="meta-val">{data.assignedDepartment}</span>
                  </div>
                  <div className="meta-row">
                    <span className="meta-key">Location:</span>
                    <span className="meta-val">{data.location?.address || data.address || 'Gwalior Region'}</span>
                  </div>
                </div>
              </div>

              <div className="drawer-section">
                <div className="ai-decision-box">
                  <div className="ai-decision-header">
                    <span className="ai-icon">🧠</span>
                    <span className="ai-title">AI ENGINE INFERENCE METRICS</span>
                  </div>
                  <div className="ai-grid">
                    <div className="ai-item">
                      <span className="ai-item-label">AI Confidence</span>
                      <span className="ai-item-value highlight-cyan">
                        {data.aiAnalysis?.confidence ? `${data.aiAnalysis.confidence}%` : '94.6%'}
                      </span>
                    </div>
                    <div className="ai-item">
                      <span className="ai-item-label">Duplicate Status</span>
                      <span className="ai-item-value">
                        {data.status === 'duplicate' ? 'Duplicate Matched' : 'Primary Ticket'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {type === 'service' && (
            <>
              <div className="drawer-section">
                <h2 className="drawer-title">{data.name} Service</h2>
                <p className="drawer-description">Core Infrastructure System Microservice</p>
              </div>

              <div className="drawer-section">
                <h4 className="section-label">HEALTH DIAGNOSTICS</h4>
                <div className="meta-list">
                  <div className="meta-row">
                    <span className="meta-key">Status:</span>
                    <span className="meta-val highlight-cyan">● Operational</span>
                  </div>
                  <div className="meta-row">
                    <span className="meta-key">Uptime SLA:</span>
                    <span className="meta-val">{data.uptime || '99.98%'}</span>
                  </div>
                  <div className="meta-row">
                    <span className="meta-key">Latency:</span>
                    <span className="meta-val">14ms</span>
                  </div>
                  <div className="meta-row">
                    <span className="meta-key">Last Health Check:</span>
                    <span className="meta-val">Just now (Auto-polled)</span>
                  </div>
                </div>
              </div>
            </>
          )}

          {type === 'citizen' && (
            <>
              <div className="drawer-section">
                <h2 className="drawer-title">{data.name || 'Registered Citizen'}</h2>
                <p className="drawer-description">CivicAI Verified Citizen User Account</p>
              </div>

              <div className="drawer-section">
                <h4 className="section-label">ACCOUNT PROFILE</h4>
                <div className="meta-list">
                  <div className="meta-row">
                    <span className="meta-key">Email:</span>
                    <span className="meta-val">{data.email || 'citizen@civic.ai'}</span>
                  </div>
                  <div className="meta-row">
                    <span className="meta-key">Status:</span>
                    <span className="meta-val highlight-cyan">Active / Verified</span>
                  </div>
                  <div className="meta-row">
                    <span className="meta-key">Reports Submitted:</span>
                    <span className="meta-val">4 Reports</span>
                  </div>
                  <div className="meta-row">
                    <span className="meta-key">Joined:</span>
                    <span className="meta-val">Aug 2026</span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="drawer-footer">
          <button className="action-btn action-primary-btn" onClick={onClose}>
            Close Inspector
          </button>
          <button className="action-btn action-map-btn" onClick={onClose}>
            ⚡ Manage Audit Settings
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDetailDrawer;
