const express = require('express');
const router = express.Router();
const Alert = require('../models/Alert');
const mongoose = require('mongoose');

const serializeAlert = (doc) => ({
  AlertID: doc.AlertID ?? doc._id,
  Type: doc.Type,
  Message: doc.Message,
  Status: doc.Status,
  Severity: doc.Severity,
  User: doc.UserID ? (typeof doc.UserID === 'object' && doc.UserID._id ? { UserID: doc.UserID._id, Name: doc.UserID.Name, Email: doc.UserID.Email } : doc.UserID) : null,
  Timestamp: doc.Timestamp
});

// Get all alerts or by userId
router.get('/', async (req, res) => {
  try {
    const { userId } = req.query;
    let query = {};
    
    if (userId) {
      // Validate if userId is a valid ObjectId
      if (!mongoose.Types.ObjectId.isValid(userId)) {
        return res.status(400).json({ error: 'Invalid user ID format' });
      }
      query.UserID = userId;
    }
    
    const alerts = await Alert.find(query, {
      Type: 1,
      Message: 1,
      Status: 1,
      Severity: 1,
      UserID: 1,
      Timestamp: 1
    })
    .populate('UserID', 'Name Email')
    .lean();
    res.json(alerts.map(serializeAlert));
  } catch (err) {
    console.error('Error fetching alerts:', err);
    res.status(500).json({ error: 'Failed to fetch alerts' });
  }
});

// Get alert by ID
router.get('/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid alert ID format' });
    }
    
    const alert = await Alert.findById(req.params.id, {
      Type: 1,
      Message: 1,
      Status: 1,
      Severity: 1,
      UserID: 1,
      Timestamp: 1
    })
    .populate('UserID', 'Name Email')
    .lean();
    if (!alert) {
      return res.status(404).json({ error: 'Alert not found' });
    }
    res.json(serializeAlert(alert));
  } catch (err) {
    console.error('Error fetching alert:', err);
    res.status(500).json({ error: 'Failed to fetch alert' });
  }
});

// Create a new alert
router.post('/', async (req, res) => {
  try {
    const { Type, Message, Status, Severity, UserID } = req.body;
    const alert = new Alert({
      Type,
      Message,
      Status,
      Severity,
      UserID
    });
    await alert.save();
    res.status(201).json({ message: 'Alert created successfully', alert: serializeAlert(alert.toObject()) });
  } catch (err) {
    console.error('Error creating alert:', err);
    res.status(500).json({ error: 'Failed to create alert' });
  }
});

// Update an alert
router.put('/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid alert ID format' });
    }
    
    const { Type, Message, Status, Severity, UserID } = req.body;
    const updatedAlert = await Alert.findByIdAndUpdate(
      req.params.id,
      { Type, Message, Status, Severity, UserID, UpdatedAt: Date.now() },
      { new: true, runValidators: true, projection: { Type: 1, Message: 1, Status: 1, Severity: 1, UserID: 1, Timestamp: 1 } }
    )
    .populate('UserID', 'Name Email')
    .lean();
    if (!updatedAlert) {
      return res.status(404).json({ error: 'Alert not found' });
    }
    res.json({ message: 'Alert updated successfully', alert: serializeAlert(updatedAlert) });
  } catch (err) {
    console.error('Error updating alert:', err);
    res.status(500).json({ error: 'Failed to update alert' });
  }
});

// Delete an alert
router.delete('/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid alert ID format' });
    }
    
    const deletedAlert = await Alert.findByIdAndDelete(req.params.id);
    if (!deletedAlert) {
      return res.status(404).json({ error: 'Alert not found' });
    }
    res.json({ message: 'Alert deleted successfully' });
  } catch (err) {
    console.error('Error deleting alert:', err);
    res.status(500).json({ error: 'Failed to delete alert' });
  }
});

module.exports = router; 