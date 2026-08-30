import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';

// Fix leaflet icon paths
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Helper for status & priority marker pin styling
const getPriorityColor = (priority, status) => {
  if (status === 'resolved') return '#10b981'; // Green
  const p = (priority || 'medium').toLowerCase();
  if (p === 'critical') return '#ef4444'; // Red
  if (p === 'high') return '#f97316'; // Orange
  if (p === 'medium') return '#f59e0b'; // Amber
  return '#06b6d4'; // Cyan/Blue for low
};

const createAuthorityMarkerIcon = (priority, status, isSelected) => {
  const color = getPriorityColor(priority, status);
  const isCritical = (priority || '').toLowerCase() === 'critical' && status !== 'resolved';
  
  const pulseHtml = isCritical ? `
    <div style="position:absolute;top:-8px;left:-8px;width:40px;height:40px;border-radius:50%;background:rgba(239,68,68,0.35);animation:mapPulse 1.8s ease-out infinite;pointer-events:none;"></div>
  ` : '';

  const scale = isSelected ? 'scale(1.25)' : 'scale(1)';
  const border = isSelected ? '3px solid #ffffff' : '2px solid rgba(255,255,255,0.9)';

  return L.divIcon({
    className: 'authority-custom-leaflet-pin',
    html: `
      <div style="position:relative;display:flex;align-items:center;justify-content:center;">
        ${pulseHtml}
        <div style="width:26px;height:26px;border-radius:50%;background:${color};border:${border};box-shadow:0 0 16px ${color}, 0 4px 12px rgba(0,0,0,0.6);display:flex;align-items:center;justify-content:center;transform:${scale};transition:transform 0.2s ease;cursor:pointer;">
          <div style="width:8px;height:8px;border-radius:50%;background:#ffffff;"></div>
        </div>
      </div>
    `,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
    popupAnchor: [0, -14]
  });
};

// Module-level icon cache
const authorityIconCache = new Map();

function getCachedAuthorityMarkerIcon(priority, status, isSelected) {
  const key = `${priority || 'med'}_${status || 'sub'}_${isSelected ? 'sel' : 'nor'}`;
  if (!authorityIconCache.has(key)) {
    authorityIconCache.set(key, createAuthorityMarkerIcon(priority, status, isSelected));
  }
  return authorityIconCache.get(key);
}

// Component to handle map control actions
const MapController = ({ center, zoom }) => {
  const map = useMap();
  React.useEffect(() => {
    if (center && center[0] && center[1]) {
      map.flyTo(center, zoom || 14, { duration: 1.2 });
    }
  }, [center, zoom, map]);
  return null;
};

const AuthorityMapView = ({ complaints = [], selectedComplaint, onSelectComplaint }) => {
  const defaultCenter = [26.266656, 78.216141];
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mapCategory, setMapCategory] = useState('ALL');

  const validMarkers = complaints.filter(c => {
    const lat = Number(c.latitude || c.location?.latitude);
    const lng = Number(c.longitude || c.location?.longitude);
    if (!lat || !lng) return false;
    if (mapCategory === 'ALL') return true;
    return (c.category || '').toLowerCase().includes(mapCategory.toLowerCase());
  });

  const center = selectedComplaint && (selectedComplaint.latitude || selectedComplaint.location?.latitude)
    ? [Number(selectedComplaint.latitude || selectedComplaint.location?.latitude), Number(selectedComplaint.longitude || selectedComplaint.location?.longitude)]
    : validMarkers.length > 0
    ? [Number(validMarkers[0].latitude || validMarkers[0].location?.latitude), Number(validMarkers[0].longitude || validMarkers[0].location?.longitude)]
    : defaultCenter;

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  return (
    <div
      id="map-section"
      className={`authority-map-container ${isFullscreen ? 'fullscreen-map' : ''}`}
      style={{
        borderRadius: isFullscreen ? '0' : '16px',
        overflow: 'hidden',
        height: isFullscreen ? '100vh' : '520px',
        width: '100%',
        position: isFullscreen ? 'fixed' : 'relative',
        top: isFullscreen ? '0' : 'auto',
        left: isFullscreen ? '0' : 'auto',
        right: isFullscreen ? '0' : 'auto',
        bottom: isFullscreen ? '0' : 'auto',
        zIndex: isFullscreen ? 9999 : 1,
        border: '1px solid rgba(56, 189, 248, 0.2)',
        background: '#0a101d',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)'
      }}
    >
      {/* Map Header Overlay */}
      <div className="map-header-overlay" style={{
        position: 'absolute',
        top: '12px',
        left: '12px',
        right: '12px',
        zIndex: 1000,
        display: 'flex',
        justify: 'space-between',
        alignItems: 'center',
        pointerEvents: 'none'
      }}>
        <div style={{
          background: 'rgba(11, 19, 36, 0.88)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(56, 189, 248, 0.25)',
          borderRadius: '8px',
          padding: '6px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          pointerEvents: 'auto'
        }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#06b6d4', boxShadow: '0 0 8px #06b6d4' }}></span>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f8fafc', letterSpacing: '0.04em' }}>
            CIVIC ISSUE GIS MAP ({validMarkers.length} ACTIVE LOCATIONS)
          </span>
        </div>

        <div style={{ display: 'flex', gap: '8px', pointerEvents: 'auto' }}>
          <select
            value={mapCategory}
            onChange={(e) => setMapCategory(e.target.value)}
            style={{
              background: 'rgba(11, 19, 36, 0.88)',
              color: '#38bdf8',
              border: '1px solid rgba(56, 189, 248, 0.3)',
              borderRadius: '8px',
              padding: '6px 12px',
              fontSize: '0.75rem',
              fontWeight: 600,
              cursor: 'pointer',
              outline: 'none',
              backdropFilter: 'blur(10px)'
            }}
          >
            <option value="ALL">All Issue Types</option>
            <option value="pothole">Potholes</option>
            <option value="road">Road Damage</option>
            <option value="traffic">Traffic Signals</option>
            <option value="infrastructure">Infrastructure</option>
            <option value="drainage">Drainage</option>
          </select>

          <button
            onClick={toggleFullscreen}
            style={{
              background: 'rgba(11, 19, 36, 0.88)',
              color: '#38bdf8',
              border: '1px solid rgba(56, 189, 248, 0.3)',
              borderRadius: '8px',
              padding: '6px 12px',
              fontSize: '0.75rem',
              fontWeight: 700,
              cursor: 'pointer',
              backdropFilter: 'blur(10px)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            {isFullscreen ? '✕ Exit Fullscreen' : '⛶ Fullscreen'}
          </button>
        </div>
      </div>

      <MapContainer
        key={`authority-map-${isFullscreen ? 'fs' : 'norm'}`}
        center={center}
        zoom={14}
        scrollWheelZoom={true}
        style={{ height: '100%', width: '100%', zIndex: 1 }}
      >
        <MapController center={center} zoom={selectedComplaint ? 15 : 14} />
        
        {/* Standard free OpenStreetMap tile layer styled via dark CSS filter */}
        <TileLayer
          className="dark-leaflet-tiles"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {validMarkers.map((c) => {
          const lat = Number(c.latitude || c.location?.latitude);
          const lng = Number(c.longitude || c.location?.longitude);
          const targetId = c.complaintId || c._id || c.id;
          const isSelected = selectedComplaint && (selectedComplaint.complaintId === targetId || selectedComplaint._id === targetId || selectedComplaint.id === targetId);

          return (
            <Marker
              key={`map-pin-${targetId}`}
              position={[lat, lng]}
              icon={getCachedAuthorityMarkerIcon(c.priority, c.status, isSelected)}
              eventHandlers={{
                click: () => {
                  if (onSelectComplaint) onSelectComplaint(c);
                }
              }}
            >
              <Popup>
                <div style={{ fontFamily: 'Inter, sans-serif', padding: '6px', minWidth: '220px', color: '#f8fafc' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#38bdf8' }}>
                      {c.complaintId || c.id}
                    </span>
                    <span style={{
                      fontSize: '0.65rem',
                      fontWeight: 800,
                      padding: '2px 6px',
                      borderRadius: '4px',
                      textTransform: 'uppercase',
                      background: (c.priority || '').toLowerCase() === 'critical' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(249, 115, 22, 0.2)',
                      color: getPriorityColor(c.priority, c.status),
                      border: `1px solid ${getPriorityColor(c.priority, c.status)}`
                    }}>
                      {c.priority || 'MEDIUM'}
                    </span>
                  </div>

                  <strong style={{ fontSize: '0.9rem', color: '#0f172a', display: 'block', marginBottom: '4px', lineHeight: 1.2 }}>
                    {c.category} — {c.title || c.description}
                  </strong>

                  <div style={{ fontSize: '0.75rem', color: '#475569', marginBottom: '4px' }}>
                    📍 {c.location?.address || c.address || 'Road Sector, Municipal Region'}
                  </div>

                  <div style={{ fontSize: '0.725rem', color: '#64748b', marginBottom: '8px', display: 'flex', gap: '8px' }}>
                    <span>AI Classification: <strong>{c.aiAnalysis?.category || c.category}</strong></span>
                  </div>

                  <button
                    onClick={() => onSelectComplaint && onSelectComplaint(c)}
                    style={{
                      width: '100%',
                      padding: '6px 10px',
                      background: 'linear-gradient(135deg, #0284c7 0%, #0d9488 100%)',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '6px',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '4px'
                    }}
                  >
                    <span>View Full Report</span>
                    <span>→</span>
                  </button>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Map Legend Overlay at Bottom */}
      <div style={{
        position: 'absolute',
        bottom: '12px',
        left: '12px',
        zIndex: 1000,
        background: 'rgba(11, 19, 36, 0.88)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(56, 189, 248, 0.2)',
        borderRadius: '8px',
        padding: '6px 12px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        pointerEvents: 'auto',
        fontSize: '0.7rem',
        color: '#94a3b8'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ef4444', boxShadow: '0 0 6px #ef4444' }}></span>
          <span>Critical</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#f97316' }}></span>
          <span>High</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#f59e0b' }}></span>
          <span>Medium</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#06b6d4' }}></span>
          <span>Low</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }}></span>
          <span>Resolved</span>
        </div>
      </div>
    </div>
  );
};

export default AuthorityMapView;
