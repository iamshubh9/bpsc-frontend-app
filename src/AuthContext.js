// bpsc-frontend-app/src/AuthContext.js
import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

// Create the AuthContext
const AuthContext = createContext(null);

// Base URL for your backend authentication API
//const AUTH_API_BASE_URL = 'http://localhost:8081/api/auth';
const AUTH_API_BASE_URL = 'https://prep-x-backend-8298402392.us-central1.run.app/api/auth';

// AuthProvider component to wrap your application and provide authentication state
export const AuthProvider = ({ children }) => {
  // State to hold the current user's information (userId, email, name, token)
  const [currentUser, setCurrentUser] = useState(null);
  // State to indicate if the authentication state is still being loaded (e.g., checking local storage)
  const [loading, setLoading] = useState(true);

  // useEffect to load user from local storage on initial app load
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('currentUser');
      if (storedUser) {
        setCurrentUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Failed to parse user from local storage:", error);
      localStorage.removeItem('currentUser'); // Clear invalid data
    } finally {
      setLoading(false);
    }
  }, []);

  // Function to handle user registration
  const register = async (name, email, password, phoneNumber) => {
    try {
      const response = await axios.post(`${AUTH_API_BASE_URL}/register`, {
        name,
        email,
        password,
        phoneNumber
      });
      // On successful registration, set the current user and store in local storage
      setCurrentUser(response.data);
      localStorage.setItem('currentUser', JSON.stringify(response.data));
      return response.data; // Return user data
    } catch (error) {
      console.error("Registration failed:", error.response?.data || error.message);
      throw new Error(error.response?.data || "Registration failed."); // Throw error for UI to catch
    }
  };

  // Function to handle user login
  const login = async (identifier, password) => {
    try {
      const response = await axios.post(`${AUTH_API_BASE_URL}/login`, {
        identifier,
        password
      });
      // On successful login, set the current user and store in local storage
      setCurrentUser(response.data);
      localStorage.setItem('currentUser', JSON.stringify(response.data));
      return response.data; // Return user data
    } catch (error) {
      console.error("Login failed:", error.response?.data || error.message);
      throw new Error(error.response?.data || "Login failed."); // Throw error for UI to catch
    }
  };

  // Function to handle user logout
  const logout = () => {
    setCurrentUser(null); // Clear the current user state
    localStorage.removeItem('currentUser'); // Remove user from local storage
    // In a real JWT setup, you might also send a request to the backend to invalidate the token if necessary
  };

  // The value provided by the context to its children
  const authContextValue = {
    currentUser,
    loading,
    register,
    login,
    logout
  };

  return (
    <AuthContext.Provider value={authContextValue}>
      {!loading && children} {/* Only render children once authentication state is loaded */}
    </AuthContext.Provider>
  );
};

// Custom hook to easily consume the AuthContext in any component
export const useAuth = () => {
  return useContext(AuthContext);
};
