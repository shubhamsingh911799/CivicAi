import React, { useState } from 'react';

const CreateAuthorityModal = ({ isOpen, onClose, onCreateAuthority }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('Roads & Public Works Department');
  const [password, setPassword] = useState('CivicAI@2026');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !email) return;

    if (onCreateAuthority) {
      onCreateAuthority({
        name,
        email,
        department,
        password,
        role: 'authority',
        createdAt: new Date().toISOString()
      });
    }
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>🏛️ Provision New Municipal Authority Account</h3>
          <button className="modal-close-btn" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-field">
            <label>Officer Full Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Executive Officer Rajesh Sharma"
            />
          </div>

          <div className="form-field">
            <label>Official Authority Email Address *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g., officer.roads@civic.ai"
            />
          </div>

          <div className="form-field">
            <label>Assigned Municipal Department *</label>
            <select value={department} onChange={(e) => setDepartment(e.target.value)}>
              <option value="Roads & Public Works Department">Roads & Public Works Department</option>
              <option value="Solid Waste & Sanitation Department">Solid Waste & Sanitation Department</option>
              <option value="Electrical & Public Lighting Department">Electrical & Public Lighting Department</option>
              <option value="Drainage & Stormwater Department">Drainage & Stormwater Department</option>
              <option value="Traffic Management Department">Traffic Management Department</option>
            </select>
          </div>

          <div className="form-field">
            <label>Temporary Account Password</label>
            <input
              type="text"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-submit">
              Provision Authority User →
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateAuthorityModal;
