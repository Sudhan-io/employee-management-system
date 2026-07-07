const express = require('express');
const router = express.Router();
const {
  createEmployee,
  getAllEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee
} = require('../controllers/employeeController');

// Route for path /api/employees
router.route('/')
  .post(createEmployee)   // Handles employee registration
  .get(getAllEmployees);  // Lists all employees (supports filtering and search)

// Route for path /api/employees/:id
router.route('/:id')
  .get(getEmployeeById)   // Fetches employee details (with populated department)
  .put(updateEmployee)    // Updates employee info
  .delete(deleteEmployee); // Removes employee record

module.exports = router;
