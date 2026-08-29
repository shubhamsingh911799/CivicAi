import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MapPicker from '../components/MapPicker';

const ReportIssuePage = () => {
  const navigate = useNavigate();
  const [category, setCategory] = useState('Pothole');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [location, setLocation] = useState({ lat: 26.2183, lng: 78.1828, address: 'Thatipur Main Road, Gwalior' });
  const [isCapturingGps, setIsCapturingGps] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleGetBrowserGps = () => {
    setGpsError('');
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser. You can manually adjust the pin on the map.');
      return;
    }

    setIsCapturingGps(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const newLat = Number(position.coords.latitude.toFixed(6));
        const newLng = Number(position.coords.longitude.toFixed(6));
        setLocation(prev => ({
          lat: newLat,
          lng: newLng,
          address: `Captured via Browser GPS: Lat ${newLat}, Lng ${newLng}`
        }));
        setIsCapturingGps(false);
      },
      (error) => {
        setIsCapturingGps(false);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setGpsError('GPS Permission denied. Please grant location access or click the map below to select location manually.');
            break;
          case error.POSITION_UNAVAILABLE:
            setGpsError('Location information unavailable. You can click or drag the pin on the map below.');
            break;
          case error.TIMEOUT:
            setGpsError('Location request timed out. Please try again or click the map to select location manually.');
            break;
          default:
            setGpsError('An unknown error occurred while retrieving location. You can select location manually on the map.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleMapLocationChange = (newCoords) => {
    setLocation(prev => ({
      lat: newCoords.lat,
      lng: newCoords.lng,
      address: `Selected via Map Pin: Lat ${newCoords.lat}, Lng ${newCoords.lng}`
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);

    // Simulated API payload submission
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 700);
  };

  if (submitted) {
    return (
      <div style={{ maxWidth: '560px', margin: '2rem auto' }}>
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem 1.5rem' }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            background: 'rgba(52, 211, 153, 0.15)',
            color: 'var(--accent-emerald)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.5rem auto',
            fontSize: '2rem'
          }}>
            ✓
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.75rem' }}>
            Report Submitted (Demo UI)
          </h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', lineHeight: '1.6' }}>
            Your complaint placeholder with OpenStreetMap GPS coordinates has been recorded.
          </p>

          <div style={{ background: 'var(--bg-input)', padding: '1rem', borderRadius: 'var(--radius-md)', textAlign: 'left', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            <p><strong>Category:</strong> {category}</p>
            <p><strong>Coordinates:</strong> Lat {location.lat}, Lng {location.lng}</p>
            <p><strong>Captured Address:</strong> {location.address}</p>
            <p><strong>Mock Ticket ID:</strong> CIV-{Math.floor(1000 + Math.random() * 9000)}</p>
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button className="btn btn-primary" onClick={() => navigate('/complaints')}>
              View My Complaints
            </button>
            <button className="btn btn-secondary" onClick={() => { setSubmitted(false); setDescription(''); setImageFile(null); setImagePreview(null); }}>
              Report Another Issue
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '680px', margin: '0 auto' }}>
      <div className="page-header">
        <h1 className="page-title">Report a Civic Issue</h1>
        <p className="page-subtitle">
          Submit photo evidence and OpenStreetMap location. Automated department routing will process this submission.
        </p>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit}>
          {/* Category Dropdown */}
          <div className="form-group">
            <label className="form-label" htmlFor="category">Issue Category</label>
            <select
              id="category"
              className="form-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="Pothole">Pothole / Road Damage (Highest Priority)</option>
              <option value="Garbage">Garbage / Solid Waste Accumulation</option>
              <option value="Waterlogging">Waterlogging / Drainage Overflow</option>
              <option value="Streetlight">Streetlight Failure / Electrical</option>
              <option value="Other">Other Civic Infrastructure Issue</option>
            </select>
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label" htmlFor="description">Detailed Description</label>
            <textarea
              id="description"
              className="form-textarea"
              placeholder="Describe the issue size, location markers, or severity (e.g. Deep pothole near school entrance causing traffic congestion)..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          {/* Image Upload Dropzone */}
          <div className="form-group">
            <label className="form-label">Photo Evidence Upload</label>
            <div className="dropzone" onClick={() => document.getElementById('photo-input').click()}>
              <input
                id="photo-input"
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleImageChange}
              />
              {imagePreview ? (
                <div>
                  <img src={imagePreview} alt="Preview" style={{ maxHeight: '180px', borderRadius: 'var(--radius-md)', marginBottom: '0.5rem' }} />
                  <p style={{ fontSize: '0.85rem', color: 'var(--accent-blue)' }}>Click to change selected image</p>
                </div>
              ) : (
                <div>
                  <p style={{ fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.5rem' }}>
                    Click or Drag to Upload Photo
                  </p>
                  <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
                    Supported formats: JPG, PNG, WEBP (Max 5MB)
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* OpenStreetMap GIS Location Section */}
          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <label className="form-label" style={{ marginBottom: 0 }}>Location & GPS Map</label>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
                onClick={handleGetBrowserGps}
                disabled={isCapturingGps}
              >
                {isCapturingGps ? 'Locating...' : '📍 Use My Location (GPS)'}
              </button>
            </div>

            {gpsError && (
              <div style={{
                padding: '0.6rem 0.875rem',
                marginBottom: '0.75rem',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(251, 191, 36, 0.1)',
                border: '1px solid rgba(251, 191, 36, 0.3)',
                color: 'var(--accent-amber)',
                fontSize: '0.85rem'
              }}>
                ⚠️ {gpsError}
              </div>
            )}

            <MapPicker location={location} onChange={handleMapLocationChange} />

            <div style={{ marginTop: '0.75rem', background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '0.75rem 1rem', fontSize: '0.85rem' }}>
              <div style={{ fontWeight: 600, color: 'var(--accent-blue)' }}>Selected Coordinates:</div>
              <div style={{ color: 'var(--text-main)', marginTop: '0.25rem' }}>
                Latitude: <strong>{location.lat}</strong> | Longitude: <strong>{location.lng}</strong>
              </div>
              <div style={{ color: 'var(--text-subtle)', fontSize: '0.8rem', marginTop: '0.25rem' }}>
                {location.address}
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '1rem' }}
            disabled={loading}
          >
            {loading ? 'Submitting Report...' : 'Submit Issue Report'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ReportIssuePage;
