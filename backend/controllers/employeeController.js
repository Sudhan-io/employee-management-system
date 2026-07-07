const Employee = require('../models/Employee');
const Department = require('../models/Department');

// @desc    Create a new employee
// @route   POST /api/employees
// @access  Public
exports.createEmployee = async (req, res) => {
  try {
    const { name, employeeId, email, phone, designation, department, salary, joiningDate, isActive } = req.body;

    // 1. Verify if employeeId is unique
    const idExists = await Employee.findOne({ employeeId });
    if (idExists) {
      return res.status(400).json({ message: `Employee ID '${employeeId}' is already assigned` });
    }

    // 2. Verify if email is unique
    const emailExists = await Employee.findOne({ email });
    if (emailExists) {
      return res.status(400).json({ message: `Email '${email}' is already in use` });
    }

    // 3. Verify that the referenced department exists in MongoDB
    const deptExists = await Department.findById(department);
    if (!deptExists) {
      return res.status(404).json({ message: 'Selected department does not exist' });
    }

    // Create the employee record
    const employee = await Employee.create({
      name,
      employeeId,
      email,
      phone,
      designation,
      department,
      salary,
      joiningDate,
      isActive
    });

    res.status(201).json(employee);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Server error while creating employee', error: error.message });
  }
};

// @desc    Get all employees with filters and search
// @route   GET /api/employees
// @access  Public
exports.getAllEmployees = async (req, res) => {
  try {
    // Build query object dynamically based on parameters
    const query = {};

    // URS filter support: ?department=id
    if (req.query.department) {
      query.department = req.query.department;
    }

    // URS filter support: ?isActive=true or false
    if (req.query.isActive !== undefined) {
      query.isActive = req.query.isActive === 'true';
    }

    // Backend-based search query parameter: ?search=name
    if (req.query.search) {
      // Use RegExp to perform a case-insensitive, partial-match search on the 'name' field
      query.name = { $regex: req.query.search, $options: 'i' };
    }

    // Query database, populating the 'department' reference with its full object details
    const employees = await Employee.find(query).populate('department');

    res.status(200).json(employees);
  } catch (error) {
    res.status(500).json({ message: 'Server error while fetching employees', error: error.message });
  }
};

// @desc    Get single employee by ID
// @route   GET /api/employees/:id
// @access  Public
exports.getEmployeeById = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id).populate('department');
    
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    res.status(200).json(employee);
  } catch (error) {
    res.status(500).json({ message: 'Server error while fetching employee', error: error.message });
  }
};

// @desc    Update employee
// @route   PUT /api/employees/:id
// @access  Public
exports.updateEmployee = async (req, res) => {
  try {
    const { name, employeeId, email, phone, designation, department, salary, joiningDate, isActive } = req.body;

    // Check if employee exists
    let employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // If updating employeeId, make sure the new ID is unique
    if (employeeId && employeeId !== employee.employeeId) {
      const idTaken = await Employee.findOne({ employeeId });
      if (idTaken) {
        return res.status(400).json({ message: `Employee ID '${employeeId}' is already assigned` });
      }
    }

    // If updating email, make sure it is unique
    if (email && email.toLowerCase() !== employee.email) {
      const emailTaken = await Employee.findOne({ email });
      if (emailTaken) {
        return res.status(400).json({ message: `Email '${email}' is already in use` });
      }
    }

    // If updating department, make sure the new department exists
    if (department && department !== employee.department.toString()) {
      const deptExists = await Department.findById(department);
      if (!deptExists) {
        return res.status(404).json({ message: 'Selected department does not exist' });
      }
    }

    // Update the employee details
    employee = await Employee.findByIdAndUpdate(
      req.params.id,
      { name, employeeId, email, phone, designation, department, salary, joiningDate, isActive },
      { new: true, runValidators: true }
    ).populate('department');

    res.status(200).json(employee);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Server error while updating employee', error: error.message });
  }
};

// @desc    Delete employee
// @route   DELETE /api/employees/:id
// @access  Public
exports.deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    await Employee.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: 'Employee deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error while deleting employee', error: error.message });
  }
};
