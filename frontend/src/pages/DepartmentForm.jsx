import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { departmentService } from '../services/api';

const DepartmentForm = () => {
  const { id } = useParams(); // Retrieves ID from URL if in Edit Mode
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    managerId: '',
    location: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [error, setError] = useState('');

  // If in edit mode, fetch the current department details to pre-fill the form
  useEffect(() => {
    if (isEditMode) {
      const getDepartmentDetails = async () => {
        try {
          setFetchLoading(true);
          const response = await departmentService.getDepartmentById(id);
          const { name, code, description, managerId, location } = response.data;
          setFormData({
            name: name || '',
            code: code || '',
            description: description || '',
            managerId: managerId || '',
            location: location || ''
          });
        } catch (err) {
          setError('Failed to load department details.');
          console.error(err);
        } finally {
          setFetchLoading(false);
        }
      };
      getDepartmentDetails();
    }
  }, [id, isEditMode]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Basic frontend client-side validation
    if (!formData.name.trim()) {
      setError('Department Name is required');
      setLoading(false);
      return;
    }
    if (!formData.code.trim()) {
      setError('Department Code is required');
      setLoading(false);
      return;
    }

    try {
      if (isEditMode) {
        await departmentService.updateDepartment(id, formData);
      } else {
        await departmentService.createDepartment(formData);
      }
      // Redirect back to the department directory upon success
      navigate('/departments');
    } catch (err) {
      // Capture and show backend unique key validation error
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('An error occurred while saving the department details.');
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
    <div className="container" style={{ maxWidth: '600px' }}>
      <div className="card border-light-subtle shadow-sm p-4">
        <h3 className="fw-bold mb-4 text-dark text-center">
          {isEditMode ? 'Edit Department' : 'Create New Department'}
        </h3>

        {error && <div className="alert alert-danger" role="alert">{error}</div>}

        <form onSubmit={handleSubmit}>
          {/* Department Name */}
          <div className="mb-3">
            <label htmlFor="name" className="form-label text-secondary fw-semibold">
              Department Name <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              className="form-control"
              id="name"
              name="name"
              placeholder="e.g. Engineering, Human Resources"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          {/* Department Code */}
          <div className="mb-3">
            <label htmlFor="code" className="form-label text-secondary fw-semibold">
              Department Code <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              className="form-control"
              id="code"
              name="code"
              placeholder="e.g. ENG, HR"
              value={formData.code}
              onChange={handleChange}
              required
              disabled={isEditMode} // Disable editing the code once created, standard database practice
            />
            {!isEditMode && (
              <div className="form-text text-muted">
                Unique identifier code. Example: ENG for Engineering.
              </div>
            )}
          </div>

          {/* Manager ID / Name (Optional) */}
          <div className="mb-3">
            <label htmlFor="managerId" className="form-label text-secondary fw-semibold">
              Manager Name / ID
            </label>
            <input
              type="text"
              className="form-control"
              id="managerId"
              name="managerId"
              placeholder="e.g. MGR101 or John Doe"
              value={formData.managerId}
              onChange={handleChange}
            />
          </div>

          {/* Office Location (Optional) */}
          <div className="mb-3">
            <label htmlFor="location" className="form-label text-secondary fw-semibold">
              Office Location
            </label>
            <input
              type="text"
              className="form-control"
              id="location"
              name="location"
              placeholder="e.g. Building B, 4th Floor"
              value={formData.location}
              onChange={handleChange}
            />
          </div>

          {/* Description (Optional) */}
          <div className="mb-4">
            <label htmlFor="description" className="form-label text-secondary fw-semibold">
              Description
            </label>
            <textarea
              className="form-control"
              id="description"
              name="description"
              rows="3"
              placeholder="Brief summary of department responsibilities..."
              value={formData.description}
              onChange={handleChange}
            ></textarea>
          </div>

          {/* Actions */}
          <div className="d-flex justify-content-end gap-2">
            <Link to="/departments" className="btn btn-outline-secondary">
              Cancel
            </Link>
            <button
              type="submit"
              className="btn btn-primary px-4"
              disabled={loading}
            >
              {loading ? 'Saving...' : 'Save Department'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DepartmentForm;
