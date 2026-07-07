const Admin = require('../models/Admin');
const bcrypt = require('bcryptjs');

// @desc    Check if an admin exists in the database
// @route   GET /api/admin/exists
// @access  Public
exports.checkAdminExists = async (req, res) => {
  try {
    const count = await Admin.countDocuments();
    res.status(200).json({ exists: count > 0 });
  } catch (error) {
    res.status(500).json({ message: 'Server error while checking admin existence', error: error.message });
  }
};

// @desc    Register the single admin
// @route   POST /api/admin/register
// @access  Public
exports.registerAdmin = async (req, res) => {
  try {
    const { username, password, securityQuestion, securityAnswer } = req.body;

    if (!username || !password || !securityQuestion || !securityAnswer) {
      return res.status(400).json({ message: 'Please provide all fields: username, password, security question and answer' });
    }

    // URS Constraint: Support ONLY ONE admin
    const adminCount = await Admin.countDocuments();
    if (adminCount > 0) {
      return res.status(400).json({ 
        message: 'An administrator account is already registered. Only one admin user is allowed.' 
      });
    }

    // Hash the password and security answer securely using bcryptjs
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    // Standardize security answer to lowercase and trim it before hashing to avoid casing issues during recovery
    const formattedAnswer = securityAnswer.trim().toLowerCase();
    const hashedAnswer = await bcrypt.hash(formattedAnswer, salt);

    // Create the admin record
    const admin = await Admin.create({
      username: username.toLowerCase(),
      password: hashedPassword,
      securityQuestion,
      securityAnswer: hashedAnswer
    });

    res.status(201).json({
      message: 'Admin registered successfully',
      admin: {
        _id: admin._id,
        username: admin.username
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during admin registration', error: error.message });
  }
};

// @desc    Authenticate admin & login
// @route   POST /api/admin/login
// @access  Public
exports.loginAdmin = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Please provide both username and password' });
    }

    // Find the admin user
    const admin = await Admin.findOne({ username: username.toLowerCase() });
    if (!admin) {
      return res.status(400).json({ message: 'Invalid username or password' });
    }

    // Compare the entered plaintext password with the saved hashed password
    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid username or password' });
    }

    res.status(200).json({
      message: 'Login successful',
      admin: {
        _id: admin._id,
        username: admin.username
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during admin login', error: error.message });
  }
};

// @desc    Verify admin username and return their security question
// @route   POST /api/admin/forgot-password/verify
// @access  Public
exports.verifyAdminUser = async (req, res) => {
  try {
    const { username } = req.body;

    if (!username) {
      return res.status(400).json({ message: 'Username is required' });
    }

    const admin = await Admin.findOne({ username: username.toLowerCase() });
    if (!admin) {
      return res.status(404).json({ message: 'Username not found' });
    }

    // Return the security question so the user is prompted to answer it
    res.status(200).json({
      username: admin.username,
      securityQuestion: admin.securityQuestion
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error while checking username', error: error.message });
  }
};

// @desc    Reset admin password using security question validation
// @route   POST /api/admin/forgot-password/reset
// @access  Public
exports.resetAdminPassword = async (req, res) => {
  try {
    const { username, securityAnswer, newPassword } = req.body;

    if (!username || !securityAnswer || !newPassword) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const admin = await Admin.findOne({ username: username.toLowerCase() });
    if (!admin) {
      return res.status(404).json({ message: 'Username not found' });
    }

    // Compare lowercased and trimmed answer to database hash
    const formattedAnswer = securityAnswer.trim().toLowerCase();
    const isAnswerCorrect = await bcrypt.compare(formattedAnswer, admin.securityAnswer);
    
    if (!isAnswerCorrect) {
      return res.status(400).json({ message: 'Incorrect answer to security question' });
    }

    // If answer is correct, hash and update with new password
    const salt = await bcrypt.genSalt(10);
    const hashedNewPassword = await bcrypt.hash(newPassword, salt);
    
    admin.password = hashedNewPassword;
    await admin.save();

    res.status(200).json({ message: 'Password reset successful. Please login with your new password.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error while resetting password', error: error.message });
  }
};
