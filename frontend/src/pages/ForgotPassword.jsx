import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { adminService } from '../services/api';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // Step 1: Username Check, Step 2: Security Question & Reset
  
  const [username, setUsername] = useState('');
  const [securityQuestion, setSecurityQuestion] = useState('');
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Step 1: Verify user exists and retrieve security question
  const handleVerifyUser = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!username.trim()) {
      setError('Please enter your username');
      setLoading(false);
      return;
    }

    try {
      const response = await adminService.verifyAdminUser({ username });
      setSecurityQuestion(response.data.securityQuestion);
      setStep(2); // Proceed to Step 2
    } catch (err) {
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to verify username. Check connection.');
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify answer and perform reset
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!securityAnswer.trim()) {
      setError('Please answer the security question');
      setLoading(false);
      return;
    }
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long');
      setLoading(false);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      const response = await adminService.resetAdminPassword({
        username,
        securityAnswer,
        newPassword
      });
      // Redirect back to login with success message
      navigate('/login', { state: { success: response.data.message } });
    } catch (err) {
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to reset password. Please try again.');
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '450px', marginTop: '80px' }}>
      <div className="card border-light-subtle shadow-sm p-4">
        <h3 className="fw-bold mb-2 text-dark text-center">Password Recovery</h3>
        
        {error && <div className="alert alert-danger small" role="alert">{error}</div>}

        {step === 1 ? (
          // STEP 1 FORM: Ask for Username
          <form onSubmit={handleVerifyUser}>
            <p className="text-muted text-center small mb-4">
              Enter your administrator username to retrieve your security question.
            </p>

            <div className="mb-4">
              <label htmlFor="username" className="form-label text-secondary fw-semibold">
                Username
              </label>
              <input
                type="text"
                className="form-control"
                id="username"
                name="username"
                placeholder="e.g. admin"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100 py-2 mb-3"
              disabled={loading}
            >
              {loading ? 'Verifying...' : 'Next'}
            </button>
            
            <div className="text-center small">
              <Link to="/login" className="text-decoration-none">Back to Sign In</Link>
            </div>
          </form>
        ) : (
          // STEP 2 FORM: Answer Question and Set New Password
          <form onSubmit={handleResetPassword}>
            <p className="text-muted text-center small mb-4">
              Answer your chosen security question to reset your password.
            </p>

            {/* Display Question (Read-Only) */}
            <div className="mb-3">
              <label className="form-label text-secondary fw-semibold">Security Question</label>
              <input
                type="text"
                className="form-control bg-light"
                value={securityQuestion}
                disabled
              />
            </div>

            {/* Answer Field */}
            <div className="mb-3">
              <label htmlFor="securityAnswer" className="form-label text-secondary fw-semibold">
                Your Answer
              </label>
              <input
                type="text"
                className="form-control"
                id="securityAnswer"
                placeholder="Answer you entered during setup"
                value={securityAnswer}
                onChange={(e) => setSecurityAnswer(e.target.value)}
                required
              />
            </div>

            {/* New Password */}
            <div className="mb-3">
              <label htmlFor="newPassword" className="form-label text-secondary fw-semibold">
                New Password
              </label>
              <input
                type={showPassword ? "text" : "password"}
                className="form-control"
                id="newPassword"
                placeholder="Min 6 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>

            {/* Confirm New Password */}
            <div className="mb-3">
              <label htmlFor="confirmPassword" className="form-label text-secondary fw-semibold">
                Confirm New Password
              </label>
              <input
                type={showPassword ? "text" : "password"}
                className="form-control"
                id="confirmPassword"
                placeholder="Retype new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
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
                Show Passwords
              </label>
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100 py-2 mb-3"
              disabled={loading}
            >
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>

            <div className="text-center small d-flex justify-content-between">
              <button
                type="button"
                className="btn btn-link p-0 text-decoration-none small text-secondary"
                onClick={() => setStep(1)}
              >
                ← Back
              </button>
              <Link to="/login" className="text-decoration-none">Cancel</Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
