const mongoose = require('mongoose');
const Counter = require('./Counter');

const UserSchema = new mongoose.Schema({
  Name: { type: String, required: true },
  Email: { type: String, required: true, unique: true },
  PasswordHash: { type: String, required: false },
  Phone: { type: String },
  Address: {
    Line1: { type: String },
    Line2: { type: String },
    City: { type: String },
    State: { type: String },
    PostalCode: { type: String },
    Country: { type: String }
  },
  ConnectionType: {
    type: String,
    enum: ['Residential', 'Commercial', 'Industrial'],
    default: 'Residential'
  },
  Status: {
    type: String,
    enum: ['Active', 'Inactive', 'Suspended'],
    default: 'Active'
  },
  DOB: { type: String },
  UserID: { type: Number, unique: true },
  CreatedAt: { type: Date, default: Date.now },
  UpdatedAt: { type: Date, default: Date.now }
});

// Update timestamp on save
UserSchema.pre('save', async function(next) {
  if (this.isNew && this.UserID == null) {
    try {
      const counter = await Counter.findByIdAndUpdate(
        'User',
        { $inc: { seq: 1 } },
        { new: true, upsert: true }
      );
      this.UserID = counter.seq;
    } catch (e) {
      return next(e);
    }
  }
  this.UpdatedAt = new Date();
  next();
});

// Audit logging post-save
UserSchema.post('save', function(doc, next) {
  const AuditLog = require('./AuditLog');
  const log = new AuditLog({
    User: 'admin',
    Action: 'Create User',
    Details: `Created UserID ${doc._id}`
  });
  log.save();
  next();
});

// Audit logging post-update
UserSchema.post('findOneAndUpdate', function(doc, next) {
  const AuditLog = require('./AuditLog');
  const log = new AuditLog({
    User: 'admin',
    Action: 'Update User',
    Details: `Updated UserID ${doc._id}`
  });
  log.save();
  next();
});

// Audit logging post-delete
UserSchema.post('findOneAndDelete', function(doc, next) {
  const AuditLog = require('./AuditLog');
  const log = new AuditLog({
    User: 'admin',
    Action: 'Delete User',
    Details: `Deleted UserID ${doc._id}`
  });
  log.save();
  next();
});

module.exports = mongoose.model('User', UserSchema); 