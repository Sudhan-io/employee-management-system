import axios from 'axios';

// Create a pre-configured Axios instance
// We hardcode the local port 5000 since our backend server runs on localhost:5000 by default.
const API = axios.create({
  baseURL: 'http://127.0.0.1:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// DEPARTMENT API CALLS
export const departmentService = {
  // Fetch all departments (the backend response will include the computed employee counts)
  getDepartments: () => API.get('/departments'),
  
  // Fetch details of a single department by ID
  getDepartmentById: (id) => API.get(`/departments/${id}`),
  
  // Register a new department
  createDepartment: (deptData) => API.post('/departments', deptData),
  
  // Edit an existing department's information
  updateDepartment: (id, deptData) => API.put(`/departments/${id}`, deptData),
  
  // Remove a department (will fail in backend if employees are assigned to it)
  deleteDepartment: (id) => API.delete(`/departments/${id}`),
};

// EMPLOYEE API CALLS
export const employeeService = {
  // Fetch all employees. Supports query params: { department: '...', isActive: true/false, search: 'name' }
  getEmployees: (params = {}) => API.get('/employees', { params }),
  
  // Fetch a single employee details (department info populated by Mongoose)
  getEmployeeById: (id) => API.get(`/employees/${id}`),
  
  // Register a new employee record
  createEmployee: (empData) => API.post('/employees', empData),
  
  // Edit an existing employee record
  updateEmployee: (id, empData) => API.put(`/employees/${id}`, empData),
  
  // Remove an employee record
  deleteEmployee: (id) => API.delete(`/employees/${id}`),
};

// ADMIN AUTH API CALLS
export const adminService = {
  // Check if any admin exists in the database
  checkAdminExists: () => API.get('/admin/exists'),

  // Register the single administrator account
  registerAdmin: (adminData) => API.post('/admin/register', adminData),

  // Authenticate the admin
  loginAdmin: (adminData) => API.post('/admin/login', adminData),

  // Verify username and return security question
  verifyAdminUser: (usernameData) => API.post('/admin/forgot-password/verify', usernameData),

  // Verify security answer and reset password
  resetAdminPassword: (resetData) => API.post('/admin/forgot-password/reset', resetData),
};

export default API;


