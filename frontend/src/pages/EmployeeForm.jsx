import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { employeeService, departmentService } from '../services/api';

const EmployeeForm = () => {
  const { id } = useParams(); // Retrieves ID from URL if in Edit Mode
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [departments, setDepartments] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    employeeId: '',
    email: '',
    phone: '',
    designation: '',
    department: '',
    salary: '',
    joiningDate: new Date().toISOString().substring(0, 10), // Default to today's date formatted as YYYY-MM-DD
    isActive: true
  });

  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDepartments();
    if (isEditMode) {
      fetchEmployeeDetails();
    }
  }, [id, isEditMode]);

  // Fetch the list of available departments to populate the dropdown
  const fetchDepartments = async () => {
    try {
      const response = await departmentService.getDepartments();
      setDepartments(response.data);
    } catch (err) {
      setError('Failed to load departments list. Please create a department first.');
      console.error(err);
    }
  };

  // Fetch the employee's current details if editing
  const fetchEmployeeDetails = async () => {
    try {
      setFetchLoading(true);
      const response = await employeeService.getEmployeeById(id);
      const data = response.data;
      
      // Format joining date to YYYY-MM-DD for the HTML date input
      const formattedDate = data.joiningDate 
        ? new Date(data.joiningDate).toISOString().substring(0, 10)
        : '';

      setFormData({
        name: data.name || '',
        employeeId: data.employeeId || '',
        email: data.email || '',
        phone: data.phone || '',
        designation: data.designation || '',
        department: data.department ? (data.department._id || data.department) : '',
        salary: data.salary || '',
        joiningDate: formattedDate,
        isActive: data.isActive !== undefined ? data.isActive : true
      });
    } catch (err) {
      setError('Failed to load employee details.');
      console.error(err);
    } finally {
      setFetchLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Client-side validations
    if (!formData.department) {
      setError('Please select a department from the dropdown list');
      setLoading(false);
      return;
    }
    if (Number(formData.salary) < 0) {
      setError('Salary cannot be a negative value');
      setLoading(false);
      return;
    }

    try {
      if (isEditMode) {
        await employeeService.updateEmployee(id, formData);
      } else {
        await employeeService.createEmployee(formData);
      }
      // Return to employee records upon success
      navigate('/employees');
    } catch (err) {
      // Capture and show database validation errors (such as duplicate email or ID)
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('An error occurred while saving the employee record.');
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return (
      <div className="container text-center my-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: '700px' }}>
      <div className="card border-light-subtle shadow-sm p-4">
        <h3 className="fw-bold mb-4 text-dark text-center">
          {isEditMode ? 'Edit Employee Profile' : 'Register New Employee'}
        </h3>

        {error && <div className="alert alert-danger" role="alert">{error}</div>}

        {departments.length === 0 ? (
          <div className="text-center py-4">
            <p className="text-warning fw-semibold">No departments available in the database.</p>
            <p className="text-muted small">You must add at least one department before registering employees.</p>
            <Link to="/departments/new" className="btn btn-primary mt-2">
              Create a Department
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="row">
              {/* Full Name */}
              <div className="col-12 col-md-6 mb-3">
                <label htmlFor="name" className="form-label text-secondary fw-semibold">
                  Full Name <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="name"
                  name="name"
                  placeholder="e.g. John Doe"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Employee ID */}
              <div className="col-12 col-md-6 mb-3">
                <label htmlFor="employeeId" className="form-label text-secondary fw-semibold">
                  Employee ID <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="employeeId"
                  name="employeeId"
                  placeholder="e.g. EMP001"
                  value={formData.employeeId}
                  onChange={handleChange}
                  required
                  disabled={isEditMode} // Prevent editing ID after creation
                />
              </div>
            </div>

            <div className="row">
              {/* Work Email */}
              <div className="col-12 col-md-6 mb-3">
                <label htmlFor="email" className="form-label text-secondary fw-semibold">
                  Work Email <span className="text-danger">*</span>
                </label>
                <input
                  type="email"
                  className="form-control"
                  id="email"
                  name="email"
                  placeholder="e.g. john@company.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Phone (Optional) */}
              <div className="col-12 col-md-6 mb-3">
                <label htmlFor="phone" className="form-label text-secondary fw-semibold">
                  Contact Number
                </label>
                <input
                  type="tel"
                  className="form-control"
                  id="phone"
                  name="phone"
                  placeholder="e.g. 9876543210"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="row">
              {/* Designation */}
              <div className="col-12 col-md-6 mb-3">
                <label htmlFor="designation" className="form-label text-secondary fw-semibold">
                  Designation <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="designation"
                  name="designation"
                  placeholder="e.g. Software Engineer"
                  value={formData.designation}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Department Dropdown (URS Requirement) */}
              <div className="col-12 col-md-6 mb-3">
                <label htmlFor="department" className="form-label text-secondary fw-semibold">
                  Department <span className="text-danger">*</span>
                </label>
                <select
                  className="form-select"
                  id="department"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  required
                >
                  <option value="">-- Choose Department --</option>
                  {departments.map((dept) => (
                    <option key={dept._id} value={dept._id}>
                      {dept.name} ({dept.code})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="row">
              {/* Monthly Salary */}
              <div className="col-12 col-md-6 mb-3">
                <label htmlFor="salary" className="form-label text-secondary fw-semibold">
                  Monthly Salary (₹) <span className="text-danger">*</span>
                </label>
                <input
                  type="number"
                  className="form-control"
                  id="salary"
                  name="salary"
                  placeholder="e.g. 75000"
                  value={formData.salary}
                  onChange={handleChange}
                  required
                  min="0"
                />
              </div>

              {/* Joining Date */}
              <div className="col-12 col-md-6 mb-3">
                <label htmlFor="joiningDate" className="form-label text-secondary fw-semibold">
                  Date of Joining <span className="text-danger">*</span>
                </label>
                <input
                  type="date"
                  className="form-control"
                  id="joiningDate"
                  name="joiningDate"
                  value={formData.joiningDate}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* Employment Status Checkbox */}
            <div className="mb-4 form-check py-2">
              <input
                type="checkbox"
                className="form-check-input"
                id="isActive"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
              />
              <label className="form-check-label text-secondary fw-semibold" htmlFor="isActive">
                Mark as Active Employee
              </label>
              <div className="form-text text-muted">
                Uncheck to mark the employee as inactive or former staff.
              </div>
            </div>

            {/* Form Actions */}
            <div className="d-flex justify-content-end gap-2">
              <Link to="/employees" className="btn btn-outline-secondary">
                Cancel
              </Link>
              <button
                type="submit"
                className="btn btn-primary px-4"
                disabled={loading}
              >
                {loading ? 'Saving...' : 'Save Employee'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default EmployeeForm;
