const mongoose = require('mongoose');
const Counter = require('./Counter');

const ConnectionSchema = new mongoose.Schema({
  UserID: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  SourceID: { type: mongoose.Schema.Types.ObjectId, ref: 'WaterSource', required: true },
  MeterNumber: { type: String, required: true, unique: true },
  ConnectionDate: { type: Date, required: true },
  Status: { 
    type: String, 
    enum: ['Active', 'Inactive', 'Suspended'], 
    default: 'Active' 
  },
  ConnectionID: { type: Number, unique: true },
  CreatedAt: { type: Date, default: Date.now },
  UpdatedAt: { type: Date, default: Date.now }
});

// Update timestamp on save
ConnectionSchema.pre('save', async function(next) {
  if (this.isNew && this.ConnectionID == null) {
    try {
      const counter = await Counter.findByIdAndUpdate(
        'Connection',
        { $inc: { seq: 1 } },
        { new: true, upsert: true }
      );
      this.ConnectionID = counter.seq;
    } catch (e) {
      return next(e);
    }
  }
  this.UpdatedAt = new Date();
  next();
});

// Audit logging
ConnectionSchema.post('save', function(doc, next) {
  const AuditLog = require('./AuditLog');
  const log = new AuditLog({
    User: 'admin',
    Action: 'Create Connection',
    Details: `Created ConnectionID ${doc._id}`
  });
  log.save();
  next();
});

module.exports = mongoose.model('Connection', ConnectionSchema); 