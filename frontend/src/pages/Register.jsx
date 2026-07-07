import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { adminService } from '../services/api';

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    securityQuestion: '',
    securityAnswer: ''
  });


  const [checking, setChecking] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false); // State to toggle password visibility


  // On mount, check if an admin has already been registered in the database
  useEffect(() => {
    const verifyAdminStatus = async () => {
      try {
        const response = await adminService.checkAdminExists();
        if (response.data.exists) {
          // If an admin already exists, redirect to login
          navigate('/login');
        }
      } catch (err) {
        console.error('Failed to verify admin status', err);
      } finally {
        setChecking(false);
      }
    };
    verifyAdminStatus();
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Front-end password checks
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      setLoading(false);
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }
    if (!formData.securityQuestion) {
      setError('Please select a security question');
      setLoading(false);
      return;
    }
    if (!formData.securityAnswer.trim()) {
      setError('Please provide an answer to your security question');
      setLoading(false);
      return;
    }

    try {
      await adminService.registerAdmin({
        username: formData.username,
        password: formData.password,
        securityQuestion: formData.securityQuestion,
        securityAnswer: formData.securityAnswer
      });
      // Redirect to login page after successful setup
      navigate('/login', { state: { success: 'Admin registered successfully! Please log in.' } });
    } catch (err) {
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to register administrator.');
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <div className="container text-center my-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Verifying Database...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: '450px', marginTop: '80px' }}>
      <div className="card border-light-subtle shadow-sm p-4">
        <h3 className="fw-bold mb-2 text-dark text-center">Initial Setup</h3>
        <p className="text-muted text-center small mb-4">
          Register the primary administrator account for this system. Only one admin is allowed.
        </p>

        {error && <div className="alert alert-danger small" role="alert">{error}</div>}

        <form onSubmit={handleSubmit}>
          {/* Username */}
          <div className="mb-3">
            <label htmlFor="username" className="form-label text-secondary fw-semibold">
              Choose Username
            </label>
            <input
              type="text"
              className="form-control"
              id="username"
              name="username"
              placeholder="e.g. admin"
              value={formData.username}
              onChange={handleChange}
              required
            />
          </div>

          {/* Password */}
          <div className="mb-3">
            <label htmlFor="password" className="form-label text-secondary fw-semibold">
              Password
            </label>
            <input
              type={showPassword ? "text" : "password"}
              className="form-control"
              id="password"
              name="password"
              placeholder="Min 6 characters"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          {/* Confirm Password */}
          <div className="mb-3">
            <label htmlFor="confirmPassword" className="form-label text-secondary fw-semibold">
              Confirm Password
            </label>
            <input
              type={showPassword ? "text" : "password"}
              className="form-control"
              id="confirmPassword"
              name="confirmPassword"
              placeholder="Retype password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
          </div>

          {/* Security Question Selection */}
          <div className="mb-3">
            <label htmlFor="securityQuestion" className="form-label text-secondary fw-semibold">
              Security Question <span className="text-danger">*</span>
            </label>
            <select
              className="form-select"
              id="securityQuestion"
              name="securityQuestion"
              value={formData.securityQuestion}
              onChange={handleChange}
              required
            >
              <option value="">-- Choose a Question --</option>
              <option value="What was the name of your first school?">What was the name of your first school?</option>
              <option value="What is your mother's maiden name?">What is your mother's maiden name?</option>
              <option value="What was the name of your first pet?">What was the name of your first pet?</option>
              <option value="In which city were you born?">In which city were you born?</option>
            </select>
          </div>

          {/* Security Answer Input */}
          <div className="mb-3">
            <label htmlFor="securityAnswer" className="form-label text-secondary fw-semibold">
              Security Answer <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              className="form-control"
              id="securityAnswer"
              name="securityAnswer"
              placeholder="Enter answer (not case sensitive)"
              value={formData.securityAnswer}
              onChange={handleChange}
              required
            />
          </div>


          {/* Show Password Toggle */}
          <div className="mb-4 form-check">
            <input
              type="checkbox"
              className="form-check-input"
              id="togglePassword"
              checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)}
            />
            <label className="form-check-label text-secondary small" htmlFor="togglePassword">
              Show Password
            </label>
          </div>


          <button
            type="submit"
            className="btn btn-primary w-100 py-2 mb-3"
            disabled={loading}
          >
            {loading ? 'Registering...' : 'Register Administrator'}
          </button>
          
          <div className="text-center small">
            <span className="text-muted">Already registered? </span>
            <Link to="/login" className="text-decoration-none">Log in here</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
