const mongoose = require('mongoose');
const Counter = require('./Counter');

const AdminSchema = new mongoose.Schema({
  Name: { type: String, required: true },
  Email: { type: String, required: true, unique: true },
  PasswordHash: { type: String, required: true },
  Phone: { type: String },
  Status: { 
    type: String, 
    enum: ['Active', 'Inactive', 'Suspended'], 
    default: 'Active' 
  },
  AdminID: { type: Number, unique: true },
  CreatedAt: { type: Date, default: Date.now },
  UpdatedAt: { type: Date, default: Date.now }
});

// Update timestamp on save
AdminSchema.pre('save', async function(next) {
  if (this.isNew && this.AdminID == null) {
    try {
      const counter = await Counter.findByIdAndUpdate(
        'Admin',
        { $inc: { seq: 1 } },
        { new: true, upsert: true }
      );
      this.AdminID = counter.seq;
    } catch (e) {
      return next(e);
    }
  }
  this.UpdatedAt = new Date();
  next();
});

module.exports = mongoose.model('Admin', AdminSchema); 