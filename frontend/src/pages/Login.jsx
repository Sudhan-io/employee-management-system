import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { adminService } from '../services/api';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });

  const [checking, setChecking] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [showPassword, setShowPassword] = useState(false); // State to toggle password visibility


  // Checks on mount if an admin exists. If not, redirect to registration.
  useEffect(() => {
    // Read optional success message passed via route state
    if (location.state && location.state.success) {
      setSuccessMsg(location.state.success);
    }

    // If user is already logged in, send them straight to dashboard
    if (localStorage.getItem('adminUser')) {
      navigate('/employees');
      return;
    }

    const checkSetup = async () => {
      try {
        const response = await adminService.checkAdminExists();
        if (!response.data.exists) {
          // If no admin is in the database, redirect to setup
          navigate('/register');
        }
      } catch (err) {
        setError('Connection to backend server failed. Make sure the backend server is running.');
        console.error(err);
      } finally {
        setChecking(false);
      }
    };
    checkSetup();
  }, [navigate, location.state]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const response = await adminService.loginAdmin(formData);
      // Save authenticated admin session details into localStorage
      localStorage.setItem('adminUser', JSON.stringify(response.data.admin));
      
      // Redirect to protected employee dashboard
      navigate('/employees');
      // Trigger a window event so that components (like Navbar) refresh their login state immediately
      window.dispatchEvent(new Event('storage'));
    } catch (err) {
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Login failed. Please check your inputs.');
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
        <h3 className="fw-bold mb-2 text-dark text-center">Admin Login</h3>
        <p className="text-muted text-center small mb-4">
          Provide your credentials to manage departments and employee files.
        </p>

        {successMsg && <div className="alert alert-success small" role="alert">{successMsg}</div>}
        {error && <div className="alert alert-danger small" role="alert">{error}</div>}

        <form onSubmit={handleSubmit}>
          {/* Username */}
          <div className="mb-3">
            <label htmlFor="username" className="form-label text-secondary fw-semibold">
              Username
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
              placeholder="Enter password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          {/* Show Password Toggle & Forgot Password Link */}
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div className="form-check m-0">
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
            <div>
              <Link to="/forgot-password" className="text-decoration-none small fw-semibold">
                Forgot Password?
              </Link>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary w-100 py-2"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Sign In'}
          </button>
          
          <div className="text-center small mt-3">
            <span className="text-muted">First time setup? </span>
            <Link to="/register" className="text-decoration-none fw-semibold">
              Register Admin
            </Link>
          </div>

        </form>
      </div>
    </div>
  );
};

export default Login;
