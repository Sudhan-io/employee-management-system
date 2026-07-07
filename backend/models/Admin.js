const mongoose = require('mongoose');

// Define the Admin schema.
const adminSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
    lowercase: true // Standardize username to lowercase
  },
  password: {
    type: String,
    required: [true, 'Password is required']
  },
  securityQuestion: {
    type: String,
    required: [true, 'Security question is required'],
    trim: true
  },
  securityAnswer: {
    type: String,
    required: [true, 'Security answer is required']
  }
}, {
  timestamps: true // Tracks registration and update time
});

module.exports = mongoose.model('Admin', adminSchema);
