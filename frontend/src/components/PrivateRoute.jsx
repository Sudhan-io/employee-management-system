import React from 'react';
import { Navigate } from 'react-router-dom';

// Simple Route Guard.
// Checks if the user is authenticated by looking up 'adminUser' in localStorage.
// If logged in, renders the nested route elements. If not, redirects to the /login page.
const PrivateRoute = ({ children }) => {
  const adminUser = localStorage.getItem('adminUser');
  
  if (!adminUser) {
    // Redirect to login if user session does not exist
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default PrivateRoute;
