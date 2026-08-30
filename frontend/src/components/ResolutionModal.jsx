import React, { useState } from 'react';

const ResolutionModal = ({ resolvingComplaint, onClose, onSubmitResolution, isProcessing }) => {
  const [resolutionText, setResolutionText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!resolvingComplaint) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!resolutionText.trim()) {
      setErrorMsg('Please enter a valid resolution note describing the repair work completed.');
      return;
    }
    onSubmitResolution(resolvingComplaint.complaintId || resolvingComplaint._id || resolvingComplaint.id, resolutionText.trim());
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>✅ Resolve Civic Report: {resolvingComplaint.complaintId || resolvingComplaint.id}</h3>
          <button className="modal-close-btn" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="resolution-summary-box">
            <strong style={{ color: '#38bdf8' }}>{resolvingComplaint.category} — {resolvingComplaint.title || resolvingComplaint.description}</strong>
            <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '4px' }}>
              📍 Location: {resolvingComplaint.location?.address || resolvingComplaint.address}
            </div>
          </div>

          {errorMsg && <div className="modal-error-alert">{errorMsg}</div>}

          <div className="form-field">
            <label>Resolution Summary & Completion Notes *</label>
            <textarea
              rows={4}
              required
              value={resolutionText}
              onChange={(e) => {
                setResolutionText(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="e.g., Cold asphalt compaction patch applied. Road surface leveled and inspected by Rapid Repair Unit 4."
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-cancel" onClick={onClose} disabled={isProcessing}>
              Cancel
            </button>
            <button type="submit" className="btn btn-resolve" disabled={isProcessing}>
              {isProcessing ? 'Saving Resolution...' : 'Confirm Resolution ✓'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ResolutionModal;
