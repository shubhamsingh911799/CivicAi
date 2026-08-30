import React from 'react';

const ClusterReviewModal = ({ isOpen, onClose, clusterData, onMergeCluster, activeDepartment }) => {
  if (!isOpen) return null;

  const isSanitation = (activeDepartment || '').toLowerCase().includes('sanitation') || (activeDepartment || '').toLowerCase().includes('waste');

  const defaultRoadReports = [
    {
      id: 'CIV6421',
      category: 'Road Damage',
      title: 'Pothole on Main Road',
      address: 'Sector 12 Main Corridor, 200m distance',
      confidence: 96,
      reported: 'Today at 09:15 AM'
    },
    {
      id: 'CIV6418',
      category: 'Road Damage',
      title: 'Crater and Asphalt Erosion',
      address: 'Sector 12 Transit Gate, 350m distance',
      confidence: 93,
      reported: 'Today at 10:02 AM'
    },
    {
      id: 'CIV6414',
      category: 'Road Damage',
      title: 'Road Crack causing traffic slowdown',
      address: 'Sector 12 North Corridor, 420m distance',
      confidence: 91,
      reported: 'Today at 11:20 AM'
    }
  ];

  const defaultSanitationReports = [
    {
      id: 'SAN7821',
      category: 'Garbage Overflow',
      title: 'Severe Garbage Overflow & Spillage',
      address: 'Sector 4 Commercial Market, 150m distance',
      confidence: 97,
      reported: 'Today at 08:30 AM'
    },
    {
      id: 'SAN7818',
      category: 'Garbage Overflow',
      title: 'Dumpster Container Spillage',
      address: 'Sector 4 Market Gate 2, 280m distance',
      confidence: 94,
      reported: 'Today at 09:10 AM'
    },
    {
      id: 'SAN7812',
      category: 'Garbage Overflow',
      title: 'Commercial Organic Waste Dump',
      address: 'Sector 4 East Alley, 390m distance',
      confidence: 91,
      reported: 'Today at 10:05 AM'
    }
  ];

  const reports = clusterData?.reports || (isSanitation ? defaultSanitationReports : defaultRoadReports);
  const clusterId = isSanitation ? '#SAN-8812' : '#CLS-9482';

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box cluster-modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#22d3ee' }}>
              <span>🧠 CivicAI Intelligence — Duplicate Cluster Analysis ({isSanitation ? 'Sanitation' : 'Roads'})</span>
            </h3>
            <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '2px' }}>
              Cluster ID: <strong>{clusterId}</strong> • Match Spatial Threshold: <strong>&lt; 800m radius</strong>
            </div>
          </div>
          <button className="modal-close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="cluster-modal-body">
          {/* Cluster Summary Header Banner */}
          <div className="cluster-banner">
            <div className="cluster-banner-left">
              <span className="cluster-icon">⚡</span>
              <div>
                <strong style={{ fontSize: '0.95rem', color: '#f8fafc', display: 'block' }}>
                  Potential Duplicate Cluster Detected
                </strong>
                <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                  AI spatial & CV embedding analysis detected {reports.length} matching {isSanitation ? 'waste overflow' : 'road damage'} reports.
                </span>
              </div>
            </div>
            <div className="cluster-banner-right">
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '0.7rem', color: '#64748b', display: 'block' }}>CLUSTER CONFIDENCE</span>
                <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#22d3ee' }}>{isSanitation ? '95%' : '94%'}</span>
              </div>
            </div>
          </div>

          {/* Network Visualization Box */}
          <div className="cluster-network-visual">
            <div className="network-title">SUB-NETWORK DEDUPLICATION GRAPH</div>
            <div className="network-nodes-container">
              <div className="node primary-node">
                <span className="node-id">{reports[0]?.id || 'SAN7821'}</span>
                <span className="node-tag">PRIMARY (Parent)</span>
              </div>
              <div className="network-line">
                <span className="line-label">Spatial & Vector Match (96%)</span>
              </div>
              <div className="node sub-node">
                <span className="node-id">{reports[1]?.id || 'SAN7818'}</span>
                <span className="node-tag">DUPLICATE</span>
              </div>
              <div className="network-line">
                <span className="line-label">Proximity Match (91%)</span>
              </div>
              <div className="node sub-node">
                <span className="node-id">{reports[2]?.id || 'SAN7812'}</span>
                <span className="node-tag">DUPLICATE</span>
              </div>
            </div>
          </div>

          {/* Reports Table List */}
          <div className="cluster-reports-list">
            <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: '#38bdf8', marginBottom: '8px' }}>
              MATCHED CLUSTER TICKETS
            </h4>
            {reports.map((r, idx) => (
              <div key={r.id} className={`cluster-report-card ${idx === 0 ? 'primary-card' : ''}`}>
                <div className="report-card-left">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className="report-ticket-id">{r.id}</span>
                    {idx === 0 && <span className="primary-pill">Primary Target</span>}
                  </div>
                  <strong style={{ fontSize: '0.875rem', color: '#f8fafc', display: 'block', marginTop: '4px' }}>
                    {r.title}
                  </strong>
                  <span style={{ fontSize: '0.775rem', color: '#94a3b8' }}>
                    📍 {r.address}
                  </span>
                </div>
                <div className="report-card-right">
                  <span className="confidence-pill">{r.confidence}% Match</span>
                  <span style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '2px' }}>{r.reported}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-cancel" onClick={onClose}>
            Keep Separate
          </button>
          <button
            type="button"
            className="btn btn-submit"
            onClick={() => {
              if (onMergeCluster) onMergeCluster();
              onClose();
            }}
          >
            ⚡ Confirm & Merge Duplicate Cluster →
          </button>
        </div>
      </div>
    </div>
  );
};

export default ClusterReviewModal;
