import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const ReportIssuePage = () => {
  const navigate = useNavigate();
  const [category, setCategory] = useState('Pothole');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [location, setLocation] = useState({ lat: '26.2183', lng: '78.1828', address: 'Thatipur Main Road, Gwalior' });
  const [isCapturingGps, setIsCapturingGps] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSimulateGps = () => {
    setIsCapturingGps(true);
    setTimeout(() => {
      setLocation({
        lat: '26.2215',
        lng: '78.1842',
        address: 'Captured via Device GPS: Morar Road, Ward 14'
      });
      setIsCapturingGps(false);
    }, 500);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);

    // Simulated submission feedback (Phase 2 UI only)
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
            Your complaint placeholder has been generated. In Phase 3 & 4, this form will connect directly to the Express API and FastAPI AI service.
          </p>

          <div style={{ background: 'var(--bg-input)', padding: '1rem', borderRadius: 'var(--radius-md)', textAlign: 'left', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            <p><strong>Category:</strong> {category}</p>
            <p><strong>Captured Location:</strong> {location.address}</p>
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
          Submit photo evidence and GPS location. AI classification & department routing will process this submission.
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

          {/* Location / GPS Placeholder */}
          <div className="form-group">
            <label className="form-label">Location & GPS Coordinates</label>
            <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--accent-blue)' }}>
                  📍 {location.address}
                </span>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
                  onClick={handleSimulateGps}
                  disabled={isCapturingGps}
                >
                  {isCapturingGps ? 'Locating...' : 'Refresh GPS'}
                </button>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-subtle)' }}>
                Coordinates: Latitude {location.lat}, Longitude {location.lng} (OpenStreetMap GIS Integration in Phase 5)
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
