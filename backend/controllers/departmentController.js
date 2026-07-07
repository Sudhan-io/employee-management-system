const Department = require('../models/Department');
const Employee = require('../models/Employee');

// @desc    Create a new department
// @route   POST /api/departments
// @access  Public
exports.createDepartment = async (req, res) => {
  try {
    const { name, code, description, managerId, location } = req.body;

    // Check if a department with the same code already exists
    const existingDept = await Department.findOne({ code: code.toUpperCase() });
    if (existingDept) {
      return res.status(400).json({ message: `Department code '${code}' is already in use` });
    }

    // Create the department document in the database
    const department = await Department.create({
      name,
      code,
      description,
      managerId,
      location
    });

    res.status(201).json(department);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Server error while creating department', error: error.message });
  }
};

// @desc    Get all departments (with employee counts)
// @route   GET /api/departments
// @access  Public
exports.getAllDepartments = async (req, res) => {
  try {
    const departments = await Department.find();

    // We need to display the employee count for each department in the frontend.
    // For each department, we count the number of Employee documents referencing its ID.
    const departmentsWithCounts = await Promise.all(
      departments.map(async (dept) => {
        const employeeCount = await Employee.countDocuments({ department: dept._id });
        
        // Convert the Mongoose document to a plain JavaScript object so we can add the count property
        return {
          ...dept.toObject(),
          employeeCount
        };
      })
    );

    res.status(200).json(departmentsWithCounts);
  } catch (error) {
    res.status(500).json({ message: 'Server error while fetching departments', error: error.message });
  }
};

// @desc    Get single department by ID
// @route   GET /api/departments/:id
// @access  Public
exports.getDepartmentById = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);
    
    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    res.status(200).json(department);
  } catch (error) {
    res.status(500).json({ message: 'Server error while fetching department', error: error.message });
  }
};

// @desc    Update a department
// @route   PUT /api/departments/:id
// @access  Public
exports.updateDepartment = async (req, res) => {
  try {
    const { name, code, description, managerId, location } = req.body;

    // Check if department exists
    let department = await Department.findById(req.params.id);
    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    // If changing the code, ensure the new code isn't already taken by another department
    if (code && code.toUpperCase() !== department.code) {
      const codeTaken = await Department.findOne({ code: code.toUpperCase() });
      if (codeTaken) {
        return res.status(400).json({ message: `Department code '${code}' is already in use by another department` });
      }
    }

    // Perform the update
    department = await Department.findByIdAndUpdate(
      req.params.id,
      { name, code, description, managerId, location },
      { new: true, runValidators: true } // new: true returns the updated document, runValidators ensures validation rules are checked
    );

    res.status(200).json(department);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Server error while updating department', error: error.message });
  }
};

// @desc    Delete a department (Prevent deletion if employees exist)
// @route   DELETE /api/departments/:id
// @access  Public
exports.deleteDepartment = async (req, res) => {
  try {
    const departmentId = req.params.id;

    // Check if department exists
    const department = await Department.findById(departmentId);
    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }

    // URS Constraint: Prevent deletion if employees belong to that department.
    const employeeExists = await Employee.findOne({ department: departmentId });
    if (employeeExists) {
      return res.status(400).json({ 
        message: 'Cannot delete department. There are active employees assigned to this department. Please reassign or delete the employees first.' 
      });
    }

    // If no employees are linked, proceed to delete the department
    await Department.findByIdAndDelete(departmentId);

    res.status(200).json({ message: 'Department deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error while deleting department', error: error.message });
  }
};
