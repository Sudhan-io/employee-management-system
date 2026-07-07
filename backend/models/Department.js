const mongoose = require('mongoose');

// Define the schema for the Department collection.
// A schema defines the structure of the documents that will be stored in a collection.
const departmentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Department name is required'],
    trim: true
  },
  code: {
    type: String,
    required: [true, 'Department code is required'],
    unique: true, // Prevents duplicate department codes (e.g., cannot have two 'HR' departments)
    trim: true,
    uppercase: true // Enforces uppercase (e.g. 'hr' -> 'HR') for consistency
  },
  description: {
    type: String,
    trim: true // Optional field, so required is not set to true
  },
  managerId: {
    type: String,
    trim: true // Optional field, represents the department head/manager
  },
  location: {
    type: String,
    trim: true // Optional field, representing the physical location (e.g. 'Building A, 3rd Floor')
  }
}, {
  timestamps: true // Automatically adds createdAt and updatedAt fields to the document
});

// Compile and export the model so we can use it in other parts of the application to perform CRUD operations
module.exports = mongoose.model('Department', departmentSchema);
