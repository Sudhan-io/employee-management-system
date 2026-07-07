const express = require('express');
const router = express.Router();
const {
  checkAdminExists,
  registerAdmin,
  loginAdmin,
  verifyAdminUser,
  resetAdminPassword
} = require('../controllers/adminController');

// Route for path /api/admin/exists
router.get('/exists', checkAdminExists);

// Route for path /api/admin/register
router.post('/register', registerAdmin);

// Route for path /api/admin/login
router.post('/login', loginAdmin);

// Route for path /api/admin/forgot-password/verify
router.post('/forgot-password/verify', verifyAdminUser);

// Route for path /api/admin/forgot-password/reset
router.post('/forgot-password/reset', resetAdminPassword);

module.exports = router;
