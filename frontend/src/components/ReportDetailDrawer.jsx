import React from 'react';

const ReportDetailDrawer = ({
  complaint,
  isOpen,
  onClose,
  onAccept,
  onMarkInProgress,
  onOpenResolve,
  onLocateOnMap,
  actionLoadingId
}) => {
  if (!isOpen || !complaint) return null;

  const targetId = complaint.complaintId || complaint._id || complaint.id;
  const isProcessing = actionLoadingId === targetId;

  const getStatusStep = (status) => {
    const s = (status || 'submitted').toLowerCase();
    if (s === 'resolved') return 5;
    if (s === 'in_progress') return 4;
    if (s === 'assigned') return 3;
    if (s === 'ai_analyzed') return 2;
    return 1; // submitted
  };

  const currentStep = getStatusStep(complaint.status);

  const getPriorityBadgeClass = (priority) => {
    const p = (priority || '').toLowerCase();
    if (p === 'critical') return 'badge-critical';
    if (p === 'high') return 'badge-high';
    if (p === 'medium') return 'badge-medium';
    return 'badge-low';
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div className="drawer-content" onClick={(e) => e.stopPropagation()}>
        {/* Drawer Header */}
        <div className="drawer-header">
          <div className="drawer-header-left">
            <span className="drawer-ticket-id">{targetId}</span>
            <span className={`drawer-priority-badge ${getPriorityBadgeClass(complaint.priority)}`}>
              {(complaint.priority || 'MEDIUM').toUpperCase()} PRIORITY
            </span>
            <span className={`drawer-status-badge status-${(complaint.status || 'submitted').toLowerCase()}`}>
              ● {(complaint.statusLabel || complaint.status || 'submitted').toUpperCase().replace('_', ' ')}
            </span>
          </div>
          <button className="drawer-close-btn" onClick={onClose} title="Close drawer">
            ✕
          </button>
        </div>

        {/* Drawer Body */}
        <div className="drawer-body">
          {/* Main Title & Description */}
          <div className="drawer-section">
            <h2 className="drawer-title">{complaint.title || complaint.category || 'Civic Issue Report'}</h2>
            <p className="drawer-description">{complaint.description || 'No description provided by citizen.'}</p>
          </div>

          {/* Photo Preview if available */}
          <div className="drawer-section">
            <h4 className="section-label">PHOTO EVIDENCE & AI DETECTION</h4>
            <div className="photo-preview-box">
              {complaint.image?.url ? (
                <div style={{ position: 'relative' }}>
                  <img src={complaint.image.url} alt="Report evidence" className="evidence-img" />
                  <div className="ai-bounding-overlay">
                    <span className="ai-tag">AI Bounding Box: {complaint.category || 'Pothole'} (94% Conf.)</span>
                  </div>
                </div>
              ) : (
                <div className="simulated-photo-placeholder">
                  <div className="placeholder-icon">📷</div>
                  <div className="placeholder-text">Road Condition Inspection Snapshot</div>
                  <div className="placeholder-badge">
                    <span>AI Scanned: {complaint.category || 'Road Surface Erosion'}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Workflow Stepper Timeline */}
          <div className="drawer-section">
            <h4 className="section-label">AUTHORITY RESOLUTION PIPELINE</h4>
            <div className="stepper-container">
              <div className={`step-item ${currentStep >= 1 ? 'completed' : ''} ${currentStep === 1 ? 'active' : ''}`}>
                <div className="step-circle">{currentStep > 1 ? '✓' : '1'}</div>
                <div className="step-label">REPORTED</div>
              </div>
              <div className="step-line active"></div>

              <div className={`step-item ${currentStep >= 2 ? 'completed' : ''} ${currentStep === 2 ? 'active' : ''}`}>
                <div className="step-circle">{currentStep > 2 ? '✓' : '2'}</div>
                <div className="step-label">AI ANALYZED</div>
              </div>
              <div className="step-line active"></div>

              <div className={`step-item ${currentStep >= 3 ? 'completed' : ''} ${currentStep === 3 ? 'active' : ''}`}>
                <div className="step-circle">{currentStep > 3 ? '✓' : '3'}</div>
                <div className="step-label">ASSIGNED</div>
              </div>
              <div className="step-line"></div>

              <div className={`step-item ${currentStep >= 4 ? 'completed' : ''} ${currentStep === 4 ? 'active' : ''}`}>
                <div className="step-circle">{currentStep > 4 ? '✓' : '4'}</div>
                <div className="step-label">IN PROGRESS</div>
              </div>
              <div className="step-line"></div>

              <div className={`step-item ${currentStep >= 5 ? 'completed' : ''}`}>
                <div className="step-circle">{currentStep === 5 ? '✓' : '5'}</div>
                <div className="step-label">RESOLVED</div>
              </div>
            </div>
          </div>

          {/* AI Decision Analysis Box (Section 14) */}
          <div className="drawer-section">
            <div className="ai-decision-box">
              <div className="ai-decision-header">
                <span className="ai-icon">⚡</span>
                <span className="ai-title">AI DECISION & CLASSIFICATION ANALYSIS</span>
              </div>
              <div className="ai-grid">
                <div className="ai-item">
                  <span className="ai-item-label">Detected Category</span>
                  <span className="ai-item-value">{complaint.aiAnalysis?.category || complaint.category || 'Road Damage'}</span>
                </div>
                <div className="ai-item">
                  <span className="ai-item-label">AI Confidence Score</span>
                  <span className="ai-item-value highlight-cyan">
                    {complaint.aiAnalysis?.confidence ? `${complaint.aiAnalysis.confidence}%` : '94%'}
                  </span>
                </div>
                <div className="ai-item">
                  <span className="ai-item-label">Duplicate Status</span>
                  <span className="ai-item-value">
                    {complaint.status === 'duplicate'
                      ? `Duplicate of ${complaint.parentComplaintId}`
                      : complaint.duplicateCount > 0
                      ? `Primary Cluster (${complaint.duplicateCount} duplicates merged)`
                      : 'No duplicates detected'}
                  </span>
                </div>
                <div className="ai-item">
                  <span className="ai-item-label">Recommended Action</span>
                  <span className="ai-item-value highlight-amber">
                    {(complaint.priority || '').toLowerCase() === 'critical' ? 'Dispatch immediate emergency repair unit' : 'Inspect & repair within 24 hours'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Metadata & Location */}
          <div className="drawer-section">
            <h4 className="section-label">ISSUE METADATA</h4>
            <div className="meta-list">
              <div className="meta-row">
                <span className="meta-key">📍 Location:</span>
                <span className="meta-val">{complaint.location?.address || complaint.address || 'Sector 12 Main Corridor, Gwalior'}</span>
              </div>
              <div className="meta-row">
                <span className="meta-key">🌐 Coordinates:</span>
                <span className="meta-val">
                  Lat {(Number(complaint.latitude || complaint.location?.latitude || 26.266656)).toFixed(5)}, Lng {(Number(complaint.longitude || complaint.location?.longitude || 78.216141)).toFixed(5)}
                </span>
              </div>
              <div className="meta-row">
                <span className="meta-key">🏛️ Department:</span>
                <span className="meta-val">{complaint.assignedDepartment || 'Roads & Public Works Department'}</span>
              </div>
              <div className="meta-row">
                <span className="meta-key">🕒 Reported Time:</span>
                <span className="meta-val">{complaint.createdAt ? new Date(complaint.createdAt).toLocaleString() : 'Today at 10:30 AM'}</span>
              </div>
              {complaint.resolution?.description && (
                <div className="meta-row resolution-highlight">
                  <span className="meta-key">✅ Resolution Note:</span>
                  <span className="meta-val">{complaint.resolution.description}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Drawer Footer Actions */}
        <div className="drawer-footer">
          <button
            className="action-btn action-map-btn"
            onClick={() => {
              onLocateOnMap(complaint);
              onClose();
            }}
          >
            🎯 View Location on Map
          </button>

          {complaint.status === 'submitted' && (
            <button
              className="action-btn action-primary-btn"
              onClick={() => onAccept(targetId)}
              disabled={isProcessing}
            >
              {isProcessing ? 'Accepting...' : 'Accept & Assign'}
            </button>
          )}

          {(complaint.status === 'submitted' || complaint.status === 'assigned') && (
            <button
              className="action-btn action-warning-btn"
              onClick={() => onMarkInProgress(targetId)}
              disabled={isProcessing}
            >
              {isProcessing ? 'Updating...' : 'Mark In Progress'}
            </button>
          )}

          {complaint.status !== 'resolved' && (
            <button
              className="action-btn action-success-btn"
              onClick={() => onOpenResolve(complaint)}
              disabled={isProcessing}
            >
              Resolve Issue ✓
            </button>
          )}

          {complaint.status === 'resolved' && (
            <span className="resolved-status-tag">
              ✓ Issue Marked Resolved
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportDetailDrawer;
