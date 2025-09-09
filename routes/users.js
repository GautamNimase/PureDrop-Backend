const express = require('express');
const router = express.Router();
const User = require('../models/User');
const mongoose = require('mongoose');

// Shape user for API responses
const serializeUser = (doc) => ({
  UserID: doc.UserID ?? doc._id,
  Name: doc.Name,
  Email: doc.Email,
  Phone: doc.Phone,
  Address: doc.Address,
  DOB: doc.DOB,
  ConnectionType: doc.ConnectionType,
  Status: doc.Status
});

// Get all users (only required fields)
router.get('/', async (req, res) => {
  try {
    const users = await User.find({}, {
      UserID: 1,
      Name: 1,
      Email: 1,
      Phone: 1,
      Address: 1,
      DOB: 1,
      ConnectionType: 1,
      Status: 1
    }).lean();
    res.json(users.map(serializeUser));
  } catch (err) {
    console.error('Error fetching users:', err);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Get user by ID
router.get('/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid user ID format' });
    }
    
    const user = await User.findById(req.params.id, {
      UserID: 1,
      Name: 1,
      Email: 1,
      Phone: 1,
      Address: 1,
      DOB: 1,
      ConnectionType: 1,
      Status: 1
    }).lean();
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(serializeUser(user));
  } catch (err) {
    console.error('Error fetching user:', err);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Create a new user
router.post('/', async (req, res) => {
  try {
    const { Name, Address, Phone, Email, ConnectionType } = req.body;

    const newUser = new User({
      Name,
      Email,
      Phone,
      Address,
      ConnectionType: ConnectionType || 'Residential'
    });

    const savedUser = await newUser.save();
    res.status(201).json(serializeUser(savedUser));
  } catch (err) {
    console.error('Error creating user:', err);
    // Check for duplicate key error (e.g., email already exists)
    if (err.code === 11000) {
        return res.status(409).json({ error: 'A user with this email already exists.' });
    }
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// Update user by ID
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { Name, Email, Phone, Address, ConnectionType, Status, DOB } = req.body;

    let updatedUser = null;
    if (mongoose.Types.ObjectId.isValid(id)) {
      updatedUser = await User.findByIdAndUpdate(
        id,
        { Name, Email, Phone, Address, ConnectionType, Status, DOB, UpdatedAt: Date.now() },
        { new: true, runValidators: true, projection: { UserID: 1, Name: 1, Email: 1, Phone: 1, Address: 1, DOB: 1, ConnectionType: 1, Status: 1 } }
      ).lean();
    } else if (/^\d+$/.test(id)) {
      const user = await User.findOne({ UserID: parseInt(id) }).select('_id');
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      updatedUser = await User.findByIdAndUpdate(
        user._id,
        { Name, Email, Phone, Address, ConnectionType, Status, DOB, UpdatedAt: Date.now() },
        { new: true, runValidators: true, projection: { UserID: 1, Name: 1, Email: 1, Phone: 1, Address: 1, DOB: 1, ConnectionType: 1, Status: 1 } }
      ).lean();
    } else {
      return res.status(400).json({ error: 'Invalid user ID format' });
    }
    if (!updatedUser) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ message: 'User updated successfully', user: serializeUser(updatedUser) });
  } catch (err) {
    console.error('Error updating user:', err);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// Delete user by ID
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    let deletedUser = null;

    if (mongoose.Types.ObjectId.isValid(id)) {
      deletedUser = await User.findByIdAndDelete(id);
    } else if (/^\d+$/.test(id)) {
      // Allow deletion by integer UserID as well
      const user = await User.findOne({ UserID: parseInt(id) });
      if (user) {
        deletedUser = await User.findByIdAndDelete(user._id);
      }
    } else {
      return res.status(400).json({ error: 'Invalid user ID format' });
    }

    if (!deletedUser) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    console.error('Error deleting user:', err);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

module.exports = router;