const mongoose = require('mongoose');

// Define the schema for the Employee collection.
const employeeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Employee name is required'],
    trim: true
  },
  employeeId: {
    type: String,
    required: [true, 'Employee ID is required'],
    unique: true, // Guarantees that no two employees have the same ID (e.g. EMP001)
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true, // Guarantees work email uniqueness
    trim: true,
    lowercase: true, // Standardizes email format
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email address']
  },
  phone: {
    type: String,
    trim: true // Optional contact number
  },
  designation: {
    type: String,
    required: [true, 'Designation is required'],
    trim: true
  },
  department: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department', // Tells Mongoose which collection to look up when populating department details
    required: [true, 'Department reference is required']
  },
  salary: {
    type: Number,
    required: [true, 'Salary is required'],
    min: [0, 'Salary cannot be negative']
  },
  joiningDate: {
    type: Date,
    required: [true, 'Joining date is required'],
    default: Date.now // Defaults to today's date if not provided
  },
  isActive: {
    type: Boolean,
    required: [true, 'Active status is required'],
    default: true // Defaults to true (currently employed)
  }
}, {
  timestamps: true // Automatically adds createdAt and updatedAt fields
});

module.exports = mongoose.model('Employee', employeeSchema);
