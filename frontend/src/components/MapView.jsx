import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const MapView = ({ complaints = [] }) => {
  const defaultCenter = [26.2183, 78.1828];

  const validMarkers = complaints.filter(
    c => c.location && Number(c.location.latitude) !== 0 && Number(c.location.longitude) !== 0
  );

  const center = validMarkers.length > 0
    ? [Number(validMarkers[0].location.latitude), Number(validMarkers[0].location.longitude)]
    : defaultCenter;

  return (
    <div style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--border-color)', height: '320px', width: '100%', position: 'relative' }}>
      <MapContainer
        center={center}
        zoom={13}
        scrollWheelZoom={true}
        style={{ height: '100%', width: '100%', zIndex: 1 }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {validMarkers.map((c) => (
          <Marker
            key={c.id || c.complaintId}
            position={[Number(c.location.latitude), Number(c.location.longitude)]}
          >
            <Popup>
              <div style={{ color: '#0f172a', fontFamily: 'sans-serif' }}>
                <strong style={{ color: '#0284c7' }}>{c.id || c.complaintId}</strong> - {c.category}
                <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem' }}>{c.title || c.description}</p>
                <p style={{ margin: '2px 0 0 0', fontSize: '0.75rem', color: '#64748b' }}>{c.location.address || 'Gwalior GIS Marker'}</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default MapView;
