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

const getPriorityColor = (priority, status) => {
  if (status === 'resolved') return '#10b981'; // Green
  const p = (priority || 'medium').toLowerCase();
  if (p === 'critical') return '#ef4444'; // Red
  if (p === 'high') return '#f97316'; // Orange
  if (p === 'medium') return '#f59e0b'; // Amber
  return '#06b6d4'; // Cyan/Blue
};

const createAdminMarkerIcon = (priority, status, isSelected) => {
  const color = getPriorityColor(priority, status);
  const isCritical = (priority || '').toLowerCase() === 'critical' && status !== 'resolved';

  const pulseHtml = isCritical ? `
    <div style="position:absolute;top:-8px;left:-8px;width:40px;height:40px;border-radius:50%;background:rgba(239,68,68,0.35);animation:mapPulse 1.8s ease-out infinite;pointer-events:none;"></div>
  ` : '';

  const scale = isSelected ? 'scale(1.25)' : 'scale(1)';
  const border = isSelected ? '3px solid #ffffff' : '2px solid rgba(255,255,255,0.9)';

  return L.divIcon({
    className: 'admin-custom-leaflet-pin',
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
const adminIconCache = new Map();

function getCachedAdminMarkerIcon(priority, status, isSelected) {
  const key = `${priority || 'med'}_${status || 'sub'}_${isSelected ? 'sel' : 'nor'}`;
  if (!adminIconCache.has(key)) {
    adminIconCache.set(key, createAdminMarkerIcon(priority, status, isSelected));
  }
  return adminIconCache.get(key);
}

const MapController = ({ center, zoom }) => {
  const map = useMap();
  React.useEffect(() => {
    if (center && center[0] && center[1]) {
      map.flyTo(center, zoom || 14, { duration: 1.2 });
    }
  }, [center, zoom, map]);
  return null;
};

const AdminMapView = ({ complaints = [], selectedItem, onSelectItem }) => {
  const defaultCenter = [26.266656, 78.216141];
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [timeFilter, setTimeFilter] = useState('30');

  const validMarkers = complaints.filter(c => {
    const lat = Number(c.latitude || c.location?.latitude);
    const lng = Number(c.longitude || c.location?.longitude);
    if (!lat || !lng) return false;

    if (categoryFilter !== 'ALL') {
      const cat = (c.category || '').toLowerCase();
      if (!cat.includes(categoryFilter.toLowerCase())) return false;
    }
    return true;
  });

  const center = selectedItem && (selectedItem.latitude || selectedItem.location?.latitude)
    ? [Number(selectedItem.latitude || selectedItem.location?.latitude), Number(selectedItem.longitude || selectedItem.location?.longitude)]
    : validMarkers.length > 0
    ? [Number(validMarkers[0].latitude || validMarkers[0].location?.latitude), Number(validMarkers[0].longitude || validMarkers[0].location?.longitude)]
    : defaultCenter;

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  return (
    <div
      id="map"
      className={`admin-map-container ${isFullscreen ? 'fullscreen-map' : ''}`}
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
      {/* Header Overlay */}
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
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#38bdf8', boxShadow: '0 0 8px #38bdf8' }}></span>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f8fafc', letterSpacing: '0.04em' }}>
            CITY-WIDE CIVIC ACTIVITY GIS MAP ({validMarkers.length} GEO-TAGGED LOCATIONS)
          </span>
        </div>

        <div style={{ display: 'flex', gap: '8px', pointerEvents: 'auto' }}>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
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
            <option value="ALL">All Categories</option>
            <option value="Road">Road & Potholes</option>
            <option value="Sanitation">Sanitation & Garbage</option>
            <option value="Streetlight">Streetlights & Electrical</option>
            <option value="Waterlogging">Water & Drainage</option>
          </select>

          <select
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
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
            <option value="1">Today</option>
            <option value="7">Last 7 Days</option>
            <option value="30">Last 30 Days</option>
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
        key={`admin-map-${isFullscreen ? 'fs' : 'norm'}`}
        center={center}
        zoom={14}
        scrollWheelZoom={true}
        style={{ height: '100%', width: '100%', zIndex: 1 }}
      >
        <MapController center={center} zoom={selectedItem ? 15 : 14} />

        {/* Free OpenStreetMap tile layer with dark CSS filter */}
        <TileLayer
          className="dark-leaflet-tiles"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {validMarkers.map((c) => {
          const lat = Number(c.latitude || c.location?.latitude);
          const lng = Number(c.longitude || c.location?.longitude);
          const targetId = c.complaintId || c._id || c.id;
          const isSelected = selectedItem && (selectedItem.complaintId === targetId || selectedItem._id === targetId || selectedItem.id === targetId);

          return (
            <Marker
              key={`admin-pin-${targetId}`}
              position={[lat, lng]}
              icon={getCachedAdminMarkerIcon(c.priority, c.status, isSelected)}
              eventHandlers={{
                click: () => {
                  if (onSelectItem) onSelectItem({ type: 'report', data: c });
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
                    📍 {c.location?.address || c.address || 'Municipal Zone'}
                  </div>

                  <div style={{ fontSize: '0.725rem', color: '#64748b', marginBottom: '8px' }}>
                    Department: <strong>{c.assignedDepartment}</strong>
                  </div>

                  <button
                    onClick={() => onSelectItem && onSelectItem({ type: 'report', data: c })}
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
                    <span>Inspect Record</span>
                    <span>→</span>
                  </button>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default AdminMapView;
