import React, { useState } from 'react';

const AiConfigModal = ({ isOpen, onClose }) => {
  const [confidenceThreshold, setConfidenceThreshold] = useState(85);
  const [duplicateRadius, setDuplicateRadius] = useState(150);
  const [autoRouting, setAutoRouting] = useState(true);
  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>🧠 CivicAI Intelligence Engine Configuration</h3>
          <button className="modal-close-btn" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSave} className="modal-form">
          {savedSuccess && (
            <div style={{ background: 'rgba(16,185,129,0.15)', color: '#34d399', border: '1px solid rgba(16,185,129,0.3)', padding: '0.6rem', borderRadius: '0.5rem', fontSize: '0.85rem' }}>
              ✓ AI Engine parameters re-calibrated and saved successfully.
            </div>
          )}

          <div className="form-field">
            <label>AI Classification Confidence Threshold ({confidenceThreshold}%)</label>
            <input
              type="range"
              min="50"
              max="99"
              value={confidenceThreshold}
              onChange={(e) => setConfidenceThreshold(Number(e.target.value))}
            />
          </div>

          <div className="form-field">
            <label>Spatial Duplicate Cluster Radius ({duplicateRadius} meters)</label>
            <input
              type="number"
              value={duplicateRadius}
              onChange={(e) => setDuplicateRadius(Number(e.target.value))}
            />
          </div>

          <div className="form-field" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <label style={{ margin: 0 }}>Automated Department Routing & Priority</label>
            <input
              type="checkbox"
              checked={autoRouting}
              onChange={(e) => setAutoRouting(e.target.checked)}
              style={{ width: '18px', height: '18px', cursor: 'pointer' }}
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-submit">
              Save AI Config →
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AiConfigModal;
