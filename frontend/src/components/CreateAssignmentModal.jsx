import React, { useState } from 'react';

const CreateAssignmentModal = ({ isOpen, onClose, onCreateAssignment, activeDepartment }) => {
  const isSanitation = (activeDepartment || '').toLowerCase().includes('sanitation') || (activeDepartment || '').toLowerCase().includes('waste');
  
  const [ticketId, setTicketId] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(isSanitation ? 'Garbage' : 'Pothole');
  const [location, setLocation] = useState('');
  const [priority, setPriority] = useState('HIGH');
  const [assignedUnit, setAssignedUnit] = useState(
    isSanitation ? 'Sanitation Truck Unit 3' : 'Rapid Repair Unit 4'
  );
  const [description, setDescription] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title || !location) return;

    const prefix = isSanitation ? 'SAN' : 'CIV';
    const deptName = isSanitation ? 'Solid Waste & Sanitation Department' : 'Roads & Public Works Department';

    onCreateAssignment({
      complaintId: ticketId || `${prefix}${Math.floor(7000 + Math.random() * 1000)}`,
      category: category || (isSanitation ? 'Garbage' : 'Pothole'),
      title,
      description,
      location: {
        address: location,
        latitude: 26.266656,
        longitude: 78.216141
      },
      priority: priority.toLowerCase(),
      assignedDepartment: deptName,
      assignedUnit,
      status: 'in_progress',
      createdAt: new Date().toISOString()
    });
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>⚡ Create Municipal Field Work Assignment ({isSanitation ? 'Sanitation' : 'Roads'})</h3>
          <button className="modal-close-btn" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group-row">
            <div className="form-field">
              <label>Ticket / Work Order ID</label>
              <input
                type="text"
                value={ticketId}
                onChange={(e) => setTicketId(e.target.value)}
                placeholder={`${isSanitation ? 'SAN7830' : 'CIV6430'} (Auto-generated if empty)`}
              />
            </div>
            <div className="form-field">
              <label>Priority Rating</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option value="CRITICAL">Critical (Emergency)</option>
                <option value="HIGH">High (24h SLA)</option>
                <option value="MEDIUM">Medium (48h SLA)</option>
                <option value="LOW">Low (Routine)</option>
              </select>
            </div>
          </div>

          <div className="form-group-row">
            <div className="form-field">
              <label>Assignment Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={isSanitation ? "e.g., Overflowing waste bin clearance at Market Gate 1" : "e.g., Asphalt patch repair on Ring Road Junction"}
              />
            </div>
            <div className="form-field">
              <label>Issue Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                {isSanitation ? (
                  <>
                    <option value="Garbage">Garbage / Waste Overflow</option>
                    <option value="Waterlogging">Waterlogging & Drain Blockage</option>
                    <option value="Streetlight">Street Sanitation & Hygiene</option>
                    <option value="Other">Bio-Hazard / Industrial Dump</option>
                  </>
                ) : (
                  <>
                    <option value="Pothole">Potholes & Road Cracks</option>
                    <option value="Other">Road Surface Deterioration</option>
                    <option value="Streetlight">Street Infrastructure</option>
                    <option value="Waterlogging">Drainage & Culvert Damage</option>
                  </>
                )}
              </select>
            </div>
          </div>

          <div className="form-field">
            <label>Location & Address *</label>
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., Sector 4 Commercial Market, Gwalior"
            />
          </div>

          <div className="form-field">
            <label>Assigned Field Unit / Crew</label>
            <select value={assignedUnit} onChange={(e) => setAssignedUnit(e.target.value)}>
              {isSanitation ? (
                <>
                  <option value="Sanitation Truck Unit 3">Sanitation Truck Unit 3 (Waste Division)</option>
                  <option value="Bio-Hazard Cleanup Squad">Bio-Hazard Cleanup Squad</option>
                  <option value="Drainage SewerJet Crew">Drainage & SewerJet Clearance Crew</option>
                  <option value="Compactor Truck Unit 1">Compactor Truck Unit 1</option>
                </>
              ) : (
                <>
                  <option value="Rapid Repair Unit 4">Rapid Repair Unit 4 (Roads Division)</option>
                  <option value="Asphalt Maintenance Team B">Asphalt Maintenance Team B</option>
                  <option value="Emergency Traffic Response Unit">Emergency Traffic Response Unit</option>
                  <option value="Municipal Engineering Crew 1">Municipal Engineering Crew 1</option>
                </>
              )}
            </select>
          </div>

          <div className="form-field">
            <label>Work Instructions / Field Notes</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide specific instructions for field engineers and crew leads..."
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-submit">
              Dispatch Assignment →
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateAssignmentModal;
