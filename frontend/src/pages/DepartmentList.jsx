import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { departmentService } from '../services/api';

const DepartmentList = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Fetch departments when the component mounts
  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const response = await departmentService.getDepartments();
      setDepartments(response.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch departments. Please make sure the server is running.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, name) => {
    // Standard browser confirmation dialog for safety before deletion
    if (window.confirm(`Are you sure you want to delete the ${name} department?`)) {
      try {
        setError('');
        setSuccessMsg('');
        const response = await departmentService.deleteDepartment(id);
        setSuccessMsg(response.data.message || 'Department deleted successfully.');
        // Refresh list
        fetchDepartments();
      } catch (err) {
        // Display validation error message from backend (e.g., preventing deleting if employees exist)
        if (err.response && err.response.data && err.response.data.message) {
          setError(err.response.data.message);
        } else {
          setError('An error occurred while deleting the department.');
        }
        console.error(err);
      }
    }
  };

  if (loading) {
    return (
      <div className="container text-center my-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      {/* Header and Add Button */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-semibold m-0 text-dark">Departments</h2>
        <Link to="/departments/new" className="btn btn-primary">
          + Add Department
        </Link>
      </div>

      {/* Alert Banners for status updates */}
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {successMsg && <div className="alert alert-success" role="alert">{successMsg}</div>}

      {departments.length === 0 ? (
        <div className="card text-center p-5 border-light-subtle">
          <div className="card-body">
            <h5 className="text-secondary mb-3">No Departments Found</h5>
            <p className="text-muted">Start by creating a new department to manage your staff.</p>
            <Link to="/departments/new" className="btn btn-outline-primary btn-sm">
              Create First Department
            </Link>
          </div>
        </div>
      ) : (
        // Grid layout of Bootstrap Cards (as specified in URS)
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
          {departments.map((dept) => (
            <div className="col" key={dept._id}>
              <div className="card h-100 border-light-subtle shadow-sm">
                <div className="card-body d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <h5 className="card-title text-dark fw-bold mb-0">{dept.name}</h5>
                    <span className="badge bg-secondary uppercase">{dept.code}</span>
                  </div>
                  
                  {/* Location Info */}
                  <p className="card-text text-muted mb-3 small">
                    <strong>Location:</strong> {dept.location || 'Not Specified'}
                    <br />
                    <strong>Manager:</strong> {dept.managerId || 'Not Assigned'}
                  </p>

                  {/* Description */}
                  <p className="card-text text-secondary mb-4 flex-grow-1">
                    {dept.description || 'No description provided.'}
                  </p>

                  <hr className="mt-auto border-light-subtle" />

                  {/* Dynamically Populated Employee Count */}
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <span className="text-muted small">Total Employees</span>
                    <span className="badge bg-primary rounded-pill px-3 py-2 fw-bold">
                      {dept.employeeCount}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="d-flex gap-2">
                    <Link to={`/departments/edit/${dept._id}`} className="btn btn-sm btn-outline-secondary flex-grow-1">
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(dept._id, dept.name)}
                      className="btn btn-sm btn-outline-danger flex-grow-1"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DepartmentList;
