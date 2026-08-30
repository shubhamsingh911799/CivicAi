const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema(
  {
    complaintId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    citizen: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['Pothole', 'Garbage', 'Waterlogging', 'Streetlight', 'Other']
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true
    },
    image: {
      url: { type: String, default: '' },
      filename: { type: String, default: '' }
    },
    location: {
      latitude: { type: Number, default: 0 },
      longitude: { type: Number, default: 0 },
      address: { type: String, default: '' }
    },
    status: {
      type: String,
      enum: ['submitted', 'in_progress', 'resolved', 'escalated', 'duplicate'],
      default: 'submitted'
    },
    parentComplaintId: {
      type: String,
      default: null
    },
    duplicateCount: {
      type: Number,
      default: 0
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium'
    },
    assignedDepartment: {
      type: String,
      default: 'Unassigned'
    },
    aiAnalysis: {
      category: { type: String, default: '' },
      confidence: { type: Number, default: 0 },
      priorityReason: { type: String, default: '' },
      duplicate: {
        isDuplicate: { type: Boolean, default: false },
        confidence: { type: Number, default: 0 },
        matchedComplaintId: { type: String, default: null }
      },
      analyzedAt: { type: Date, default: null }
    },
    sla: {
      dueAt: { type: Date, default: null },
      breached: { type: Boolean, default: false },
      breachedAt: { type: Date, default: null }
    },
    resolution: {
      description: { type: String, default: '' },
      resolvedAt: { type: Date, default: null },
      resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
    }
  },
  {
    timestamps: true
  }
);

const Complaint = mongoose.model('Complaint', complaintSchema);

module.exports = Complaint;
