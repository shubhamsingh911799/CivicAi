import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { getReportMarkerColor } from '../services/complaintService';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Module-level icon cache to prevent redundant L.divIcon object creation
const markerIconCache = new Map();

function getCachedMarkerPinIcon(color) {
  if (!markerIconCache.has(color)) {
    markerIconCache.set(color, L.divIcon({
      className: 'custom-gis-leaflet-pin',
      html: `<div style="width:24px;height:24px;border-radius:50%;background:${color};border:2.5px solid #ffffff;box-shadow:0 0 14px ${color}, 0 4px 10px rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;cursor:pointer;">
        <div style="width:7px;height:7px;border-radius:50%;background:#ffffff;"></div>
      </div>`,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
      popupAnchor: [0, -12]
    }));
  }
  return markerIconCache.get(color);
}

// Controller to smoothly update map view bounds only when center coordinates actually change
function MapViewController({ center }) {
  const map = useMap();
  React.useEffect(() => {
    if (center && Array.isArray(center) && center.length === 2 && center[0] && center[1]) {
      map.panTo(center, { animate: true, duration: 0.8 });
    }
  }, [center?.[0], center?.[1], map]);
  return null;
}

// Memoized Marker item component
const MapMarkerItem = React.memo(({ complaint }) => {
  const lat = Number(complaint.latitude || complaint.location?.latitude);
  const lng = Number(complaint.longitude || complaint.location?.longitude);
  const color = complaint.color || getReportMarkerColor(complaint.category, complaint.priority);
  const icon = getCachedMarkerPinIcon(color);

  return (
    <Marker position={[lat, lng]} icon={icon}>
      <Popup>
        <div style={{ fontFamily: 'sans-serif', padding: '4px', color: '#0f172a', minWidth: '170px' }}>
          <strong style={{ fontSize: '13px', display: 'block', marginBottom: '3px', color: '#0b162c' }}>
            {complaint.complaintId || complaint.id} - {complaint.category}
          </strong>
          <div style={{ fontSize: '11px', fontWeight: 800, color, marginBottom: '4px' }}>
            {complaint.title || complaint.description}
          </div>
          <div style={{ fontSize: '11px', color: '#475569', marginBottom: '2px' }}>
            <strong>Status:</strong> {complaint.statusLabel || (complaint.status || '').toUpperCase()}
          </div>
          <div style={{ fontSize: '11px', color: '#475569', marginBottom: '2px' }}>
            <strong>Priority:</strong> {complaint.priority}
          </div>
          <div style={{ fontSize: '11px', color: '#475569', marginBottom: '2px' }}>
            <strong>Department:</strong> {complaint.assignedDepartment}
          </div>
          <div style={{ fontSize: '11px', color: '#64748b' }}>
            <strong>Coordinates:</strong> Lat {lat.toFixed(5)}, Lng {lng.toFixed(5)}
          </div>
        </div>
      </Popup>
    </Marker>
  );
}, (prevProps, nextProps) => {
  const pC = prevProps.complaint;
  const nC = nextProps.complaint;
  return (
    (pC.id || pC.complaintId) === (nC.id || nC.complaintId) &&
    pC.status === nC.status &&
    pC.priority === nC.priority &&
    (pC.latitude || pC.location?.latitude) === (nC.latitude || nC.location?.latitude) &&
    (pC.longitude || pC.location?.longitude) === (nC.longitude || nC.location?.longitude)
  );
});

const MapView = ({ complaints = [] }) => {
  const defaultCenter = [26.266656, 78.216141];

  const validMarkers = complaints.filter(
    c => c.latitude || (c.location && Number(c.location.latitude) !== 0)
  );

  const center = validMarkers.length > 0
    ? [Number(validMarkers[0].latitude || validMarkers[0].location?.latitude), Number(validMarkers[0].longitude || validMarkers[0].location?.longitude)]
    : defaultCenter;

  return (
    <div style={{ borderRadius: '16px', overflow: 'hidden', height: '360px', width: '100%', position: 'relative' }}>
      <MapContainer
        center={center}
        zoom={14}
        scrollWheelZoom={true}
        style={{ height: '100%', width: '100%', zIndex: 1 }}
      >
        <MapViewController center={center} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {validMarkers.map((c) => (
          <MapMarkerItem key={c.id || c.complaintId} complaint={c} />
        ))}
      </MapContainer>
    </div>
  );
};

export default MapView;
