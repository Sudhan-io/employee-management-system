import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { employeeService, departmentService } from '../services/api';

const EmployeeList = () => {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Filtering and searching states
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  // Fetch employees and departments on mount
  useEffect(() => {
    fetchDepartments();
    fetchEmployees();
  }, []);

  // Whenever filters change, trigger fetching employees again with the selected query parameters
  useEffect(() => {
    fetchEmployees();
  }, [selectedDept, selectedStatus]);

  const fetchDepartments = async () => {
    try {
      const response = await departmentService.getDepartments();
      setDepartments(response.data);
    } catch (err) {
      console.error('Failed to load departments list for filtering', err);
    }
  };

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Construct parameters matching URS backend rules
      const params = {};
      if (selectedDept) params.department = selectedDept;
      if (selectedStatus) params.isActive = selectedStatus;
      if (search.trim()) params.search = search.trim();

      const response = await employeeService.getEmployees(params);
      setEmployees(response.data);
    } catch (err) {
      setError('Failed to fetch employee list from database.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Triggers search when pressing Enter or clicking Search Button
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchEmployees();
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete employee: ${name}?`)) {
      try {
        setError('');
        setSuccessMsg('');
        await employeeService.deleteEmployee(id);
        setSuccessMsg('Employee deleted successfully.');
        fetchEmployees(); // Refresh list
      } catch (err) {
        setError('Failed to delete employee.');
        console.error(err);
      }
    }
  };

  return (
    <div className="container">
      {/* Header section */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-semibold m-0 text-dark">Employees</h2>
        <Link to="/employees/new" className="btn btn-primary">
          + Add Employee
        </Link>
      </div>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {successMsg && <div className="alert alert-success" role="alert">{successMsg}</div>}

      {/* Search & Filter Options Bar */}
      <div className="card border-light-subtle shadow-sm p-3 mb-4">
        <form onSubmit={handleSearchSubmit} className="row g-3 align-items-end">
          {/* Search Input */}
          <div className="col-12 col-md-4">
            <label htmlFor="search" className="form-label small fw-semibold text-secondary">
              Search by Name
            </label>
            <div className="input-group">
              <input
                type="text"
                className="form-control"
                id="search"
                placeholder="Type name and press Enter..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button className="btn btn-outline-secondary" type="submit">
                Search
              </button>
            </div>
          </div>

          {/* Department Filter */}
          <div className="col-6 col-md-3">
            <label htmlFor="filterDept" className="form-label small fw-semibold text-secondary">
              Filter by Department
            </label>
            <select
              className="form-select"
              id="filterDept"
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
            >
              <option value="">All Departments</option>
              {departments.map((dept) => (
                <option key={dept._id} value={dept._id}>
                  {dept.name} ({dept.code})
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="col-6 col-md-3">
            <label htmlFor="filterStatus" className="form-label small fw-semibold text-secondary">
              Filter by Status
            </label>
            <select
              className="form-select"
              id="filterStatus"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="true">Active Only</option>
              <option value="false">Inactive Only</option>
            </select>
          </div>

          {/* Clear Filters Button */}
          <div className="col-12 col-md-2 text-md-end">
            <button
              type="button"
              className="btn btn-outline-secondary w-100"
              onClick={() => {
                setSearch('');
                setSelectedDept('');
                setSelectedStatus('');
                // We reset directly in the state, then trigger refresh. 
                // Since state sets are batched, we invoke fetchEmployees after clearing state.
                setTimeout(() => fetchEmployees(), 0);
              }}
            >
              Reset Filters
            </button>
          </div>
        </form>
      </div>

      {/* Main Employee Grid/Table */}
      {loading ? (
        <div className="text-center my-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : employees.length === 0 ? (
        <div className="card text-center p-5 border-light-subtle">
          <div className="card-body">
            <h5 className="text-secondary mb-3">No Employees Found</h5>
            <p className="text-muted">No records match the current filters or search term.</p>
          </div>
        </div>
      ) : (
        <div className="card border-light-subtle shadow-sm overflow-hidden">
          <div className="table-responsive">
            <table className="table table-striped table-hover align-middle mb-0">
              <thead className="table-dark">
                <tr>
                  <th scope="col" className="ps-3">Name</th>
                  <th scope="col">Employee ID</th>
                  <th scope="col">Department</th>
                  <th scope="col">Designation</th>
                  <th scope="col">Salary (₹)</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="text-end pe-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => (
                  <tr key={emp._id}>
                    <td className="ps-3 fw-semibold text-dark">{emp.name}</td>
                    <td><code>{emp.employeeId}</code></td>
                    <td>
                      {emp.department ? (
                        <span>
                          {emp.department.name}{' '}
                          <span className="badge bg-secondary small uppercase">{emp.department.code}</span>
                        </span>
                      ) : (
                        <span className="text-danger small">No Department</span>
                      )}
                    </td>
                    <td>{emp.designation}</td>
                    <td>{Number(emp.salary).toLocaleString('en-IN')}</td>
                    <td>
                      {emp.isActive ? (
                        <span className="badge bg-success px-2 py-1">Active</span>
                      ) : (
                        <span className="badge bg-danger px-2 py-1">Inactive</span>
                      )}
                    </td>
                    <td className="text-end pe-3">
                      <div className="d-inline-flex gap-2">
                        <Link
                          to={`/employees/edit/${emp._id}`}
                          className="btn btn-sm btn-outline-secondary"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => handleDelete(emp._id, emp.name)}
                          className="btn btn-sm btn-outline-danger"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeList;
