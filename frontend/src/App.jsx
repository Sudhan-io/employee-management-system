import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';
import EmployeeList from './pages/EmployeeList';
import EmployeeForm from './pages/EmployeeForm';
import DepartmentList from './pages/DepartmentList';
import DepartmentForm from './pages/DepartmentForm';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import './App.css';

function App() {
  return (
    <Router>
      {/* Navigation header visible across all pages, updates based on login state */}
      <Navbar />

      {/* Main page content wrapper */}
      <div className="container pb-5">
        <Routes>
          {/* Public Authentication Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Protected Employee Routes */}
          <Route 
            path="/employees" 
            element={
              <PrivateRoute>
                <EmployeeList />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/employees/new" 
            element={
              <PrivateRoute>
                <EmployeeForm />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/employees/edit/:id" 
            element={
              <PrivateRoute>
                <EmployeeForm />
              </PrivateRoute>
            } 
          />

          {/* Protected Department Routes */}
          <Route 
            path="/departments" 
            element={
              <PrivateRoute>
                <DepartmentList />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/departments/new" 
            element={
              <PrivateRoute>
                <DepartmentForm />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/departments/edit/:id" 
            element={
              <PrivateRoute>
                <DepartmentForm />
              </PrivateRoute>
            } 
          />

          {/* Fallback route to redirect to employee list (which checks auth) */}
          <Route path="*" element={<Navigate to="/employees" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
