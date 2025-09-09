const express = require('express');
const router = express.Router();
const Complaint = require('../models/Complaint');
const mongoose = require('mongoose');

const serializeComplaint = (doc) => ({
  ComplaintID: doc.ComplaintID ?? doc._id,
  UserID: doc.UserID,
  Type: doc.Type,
  Description: doc.Description,
  Status: doc.Status,
  Response: doc.Response,
  Date: doc.Date
});

// Get all complaints or by userId
router.get('/', async (req, res) => {
  try {
    const { userId } = req.query;
    let query = {};
    if (userId) {
      if (!mongoose.Types.ObjectId.isValid(userId)) {
        return res.status(400).json({ error: 'Invalid user ID format' });
      }
      query.UserID = userId;
    }
    const complaints = await Complaint.find(query, {
      UserID: 1,
      Type: 1,
      Description: 1,
      Status: 1,
      Response: 1,
      Date: 1
    }).lean();
    res.json(complaints.map(serializeComplaint));
  } catch (err) {
    console.error('Error fetching complaints:', err);
    res.status(500).json({ error: 'Failed to fetch complaints' });
  }
});

// Get complaint by ID
router.get('/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid complaint ID format' });
    }
    const complaint = await Complaint.findById(req.params.id, {
      UserID: 1,
      Type: 1,
      Description: 1,
      Status: 1,
      Response: 1,
      Date: 1
    }).lean();
    if (!complaint) {
      return res.status(404).json({ error: 'Complaint not found' });
    }
    res.json(serializeComplaint(complaint));
  } catch (err) {
    console.error('Error fetching complaint:', err);
    res.status(500).json({ error: 'Failed to fetch complaint' });
  }
});

// Create a new complaint
router.post('/', async (req, res) => {
  try {
    const { UserID, Type, Description, Status, Response, Date } = req.body;
    // Convert integer UserID to MongoDB ObjectId
    let userObjectId = UserID;
    if (typeof UserID === 'string' && /^\d+$/.test(UserID)) {
      // If UserID is a string number, find the actual user by their integer UserID
      const User = require('../models/User');
      const user = await User.findOne({ UserID: parseInt(UserID) });
      if (!user) {
        return res.status(400).json({ error: 'User not found' });
      }
      userObjectId = user._id;
    }
    
    const complaint = new Complaint({
      UserID: userObjectId,
      Type,
      Description,
      Status,
      Response,
      Date
    });
    await complaint.save();
    res.status(201).json({ message: 'Complaint created successfully', complaint: serializeComplaint(complaint.toObject()) });
  } catch (err) {
    console.error('Error creating complaint:', err);
    res.status(500).json({ error: 'Failed to create complaint' });
  }
});

// Update a complaint
router.put('/:id', async (req, res) => {
  try {
    const { UserID, Type, Description, Status, Response, Date } = req.body;
    const updatedComplaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { UserID, Type, Description, Status, Response, Date, UpdatedAt: Date.now() },
      { new: true, runValidators: true, projection: { UserID: 1, Type: 1, Description: 1, Status: 1, Response: 1, Date: 1 } }
    ).lean();
    if (!updatedComplaint) {
      return res.status(404).json({ error: 'Complaint not found' });
    }
    res.json({ message: 'Complaint updated successfully', complaint: serializeComplaint(updatedComplaint) });
  } catch (err) {
    console.error('Error updating complaint:', err);
    res.status(500).json({ error: 'Failed to update complaint' });
  }
});

// Delete a complaint
router.delete('/:id', async (req, res) => {
  try {
    const deletedComplaint = await Complaint.findByIdAndDelete(req.params.id);
    if (!deletedComplaint) {
      return res.status(404).json({ error: 'Complaint not found' });
    }
    res.json({ message: 'Complaint deleted successfully' });
  } catch (err) {
    console.error('Error deleting complaint:', err);
    res.status(500).json({ error: 'Failed to delete complaint' });
  }
});

module.exports = router; 