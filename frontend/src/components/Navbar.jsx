import React, { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();
  // State to hold the logged-in admin user information
  const [admin, setAdmin] = useState(null);

  // Read admin user info from localStorage on mount and listen for login/logout events
  useEffect(() => {
    const checkUser = () => {
      const user = localStorage.getItem('adminUser');
      setAdmin(user ? JSON.parse(user) : null);
    };
    
    // Check initial state
    checkUser();

    // Listen to storage events so Navbar changes immediately on login/logout
    window.addEventListener('storage', checkUser);
    return () => window.removeEventListener('storage', checkUser);
  }, []);

  const handleLogout = () => {
    // Clear browser session storage
    localStorage.removeItem('adminUser');
    // Dispatch standard storage event so listener updates state
    window.dispatchEvent(new Event('storage'));
    // Redirect to login page
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark mb-4">
      <div className="container">
        {/* Brand Link */}
        <Link className="navbar-brand fw-bold" to={admin ? "/employees" : "/login"}>
          EMS
        </Link>
        
        {/* Collapsible Toggler for responsive mobile views */}
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Navigation Links (only visible if admin is logged in) */}
        <div className="collapse navbar-collapse" id="navbarNav">
          {admin ? (
            <>
              <ul className="navbar-nav me-auto">
                <li className="nav-item">
                  <NavLink 
                    className={({ isActive }) => `nav-link ${isActive ? 'active fw-semibold' : ''}`}
                    to="/employees"
                  >
                    Employees
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink 
                    className={({ isActive }) => `nav-link ${isActive ? 'active fw-semibold' : ''}`}
                    to="/departments"
                  >
                    Departments
                  </NavLink>
                </li>
              </ul>
              <div className="d-flex align-items-center gap-3">
                <span className="text-light-50 small text-white-50">
                  Logged in as: <strong className="text-white">{admin.username}</strong>
                </span>
                <button 
                  onClick={handleLogout} 
                  className="btn btn-sm btn-outline-danger"
                >
                  Logout
                </button>
              </div>
            </>
          ) : (
            <ul className="navbar-nav ms-auto">
              <li className="nav-item">
                <span className="nav-link text-white-50 small">Secure Admin Mode</span>
              </li>
            </ul>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
