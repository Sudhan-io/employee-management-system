const express = require('express');
const cors = require('cors');
require('dotenv').config(); // Load environment variables from .env file

const connectDB = require('./config/db');
const departmentRoutes = require('./routes/departmentRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const adminRoutes = require('./routes/adminRoutes'); // Import Admin auth routes

// Connect to MongoDB Database
connectDB();

const app = express();

// MIDDLEWARE
// Enable Cross-Origin Resource Sharing so our React frontend can make requests to this API
app.use(cors());

// Express middleware to parse incoming JSON payloads (req.body)
app.use(express.json());

// API ROUTES
app.use('/api/departments', departmentRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/admin', adminRoutes); // Mount Admin auth routes


// Base Health Check Route
app.get('/', (req, res) => {
  res.send('Employee Management System API is running...');
});

// START THE SERVER
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running in development mode on port ${PORT}`);
});
