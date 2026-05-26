// bpsc-frontend-app/src/Login.js
import React, { useState } from 'react'; // Reverted: Removed useEffect, useRef
import { useAuth } from './AuthContext';
import './Login.css';
// Reverted: Removed import for ThreeBackground functions

// Login functional component. It receives a prop 'onSwitchToRegister' to navigate to registration.
const Login = ({ onSwitchToRegister }) => {
  const { login } = useAuth();

  // Reverted: Removed canvasRef

  // State for form inputs
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  // State for loading and error messages
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Reverted: Removed useEffect for Three.js initialization

  // Handler for form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await login(identifier, password);
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      {/* Reverted: Using a div for CSS background animation */}
      <div className="animated-background-simple"></div>
      <div className="auth-card">
        <h2 className="auth-title">Login</h2>
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="identifier">Email or Phone Number:</label>
            <input
              type="text"
              id="identifier"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
              className="form-input"
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password:</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="form-input"
            />
          </div>
          {error && <p className="error-message">{error}</p>}
          <button type="submit" className="auth-button" disabled={loading}>
            {loading ? 'Logging In...' : 'Login'}
          </button>
        </form>
        <p className="auth-switch-text">
          Don't have an account?{' '}
          <button onClick={onSwitchToRegister} className="switch-button">
            Register
          </button>
        </p>
      </div>
    </div>
  );
};

export default Login;
