const express = require('express');
const router = express.Router();
const Employee = require('../models/Employee');

const serializeEmployee = (doc) => ({
  EmployeeID: doc.EmployeeID ?? doc._id,
  Name: doc.Name,
  Role: doc.Role,
  Contact: doc.Contact,
  Status: doc.Status
});

// Get all employees (only required fields)
router.get('/', async (req, res) => {
  try {
    const employees = await Employee.find({}, { Name: 1, Role: 1, Contact: 1, Status: 1 }).lean();
    res.json(employees.map(serializeEmployee));
  } catch (err) {
    console.error('Error fetching employees:', err);
    res.status(500).json({ error: 'Failed to fetch employees' });
  }
});

// Get employee by ID
router.get('/:id', async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id, { Name: 1, Role: 1, Contact: 1, Status: 1 }).lean();
    if (!employee) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    res.json(serializeEmployee(employee));
  } catch (err) {
    console.error('Error fetching employee:', err);
    res.status(500).json({ error: 'Failed to fetch employee' });
  }
});

// Create a new employee
router.post('/', async (req, res) => {
  try {
    const { Name, Role, Contact, Status } = req.body;
    if (!Name || !Role || !Contact) {
      return res.status(400).json({ error: 'Missing required fields: Name, Role, and Contact' });
    }
    const employee = new Employee({ Name, Role, Contact, Status });
    await employee.save();
    res.status(201).json({ message: 'Employee created successfully', employee: serializeEmployee(employee) });
  } catch (err) {
    console.error('Error creating employee:', err);
    res.status(500).json({ error: 'Failed to create employee' });
  }
});

// Update an employee
router.put('/:id', async (req, res) => {
  try {
    const { Name, Role, Contact, Status } = req.body;
    const updatedEmployee = await Employee.findByIdAndUpdate(
      req.params.id,
      { Name, Role, Contact, Status, UpdatedAt: Date.now() },
      { new: true, runValidators: true, projection: { Name: 1, Role: 1, Contact: 1, Status: 1 } }
    ).lean();
    if (!updatedEmployee) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    res.json({ message: 'Employee updated successfully', employee: serializeEmployee(updatedEmployee) });
  } catch (err) {
    console.error('Error updating employee:', err);
    res.status(500).json({ error: 'Failed to update employee' });
  }
});

// Delete an employee
router.delete('/:id', async (req, res) => {
  try {
    const deletedEmployee = await Employee.findByIdAndDelete(req.params.id);
    if (!deletedEmployee) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    res.json({ message: 'Employee deleted successfully' });
  } catch (err) {
    console.error('Error deleting employee:', err);
    res.status(500).json({ error: 'Failed to delete employee' });
  }
});

module.exports = router;