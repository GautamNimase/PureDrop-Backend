const mongoose = require('mongoose');
const Counter = require('./Counter');

const AlertSchema = new mongoose.Schema({
  Type: { type: String, required: true },
  Message: { type: String, required: true },
  Status: { 
    type: String, 
    enum: ['Active', 'Resolved'], 
    default: 'Active' 
  },
  Severity: { 
    type: String, 
    enum: ['Low', 'Medium', 'High', 'Critical'], 
    default: 'Medium' 
  },
  UserID: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  Timestamp: { type: Date, default: Date.now },
  AlertID: { type: Number, unique: true },
  CreatedAt: { type: Date, default: Date.now },
  UpdatedAt: { type: Date, default: Date.now }
});

// Update timestamp on save
AlertSchema.pre('save', async function(next) {
  if (this.isNew && this.AlertID == null) {
    try {
      const counter = await Counter.findByIdAndUpdate(
        'Alert',
        { $inc: { seq: 1 } },
        { new: true, upsert: true }
      );
      this.AlertID = counter.seq;
    } catch (e) {
      return next(e);
    }
  }
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Alert', AlertSchema); 