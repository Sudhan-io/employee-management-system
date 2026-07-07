const express = require('express');
const router = express.Router();
const {
  createDepartment,
  getAllDepartments,
  getDepartmentById,
  updateDepartment,
  deleteDepartment
} = require('../controllers/departmentController');

// Route for path /api/departments
router.route('/')
  .post(createDepartment)    // Handles department registration
  .get(getAllDepartments);   // Lists all departments with employee counts

// Route for path /api/departments/:id
router.route('/:id')
  .get(getDepartmentById)    // Fetches one department
  .put(updateDepartment)     // Edits a department
  .delete(deleteDepartment);  // Deletes department (checks for linked employees)

module.exports = router;
