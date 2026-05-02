import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { API_URL } from '../utils/constants';

const AuthContext = createContext(null);

// Export useAuth separately - not alongside component
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Refresh token to extend session
  const refreshToken = useCallback(async (currentToken) => {
    try {
      const response = await axios.post(
        `${API_URL}/api/auth/refresh-token`,
        {},
        { headers: { Authorization: `Bearer ${currentToken}` } }
      );

      if (response.data.success && response.data.token) {
        const newToken = response.data.token;
        localStorage.setItem('token', newToken);
        setToken(newToken);
        axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
      }
    } catch (error) {
      console.error('Token refresh error:', error);
      // Don't logout on refresh error, just log it
    }
  }, []);

  // Clear auth data
  const clearAuthData = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  // Initialize auth state from localStorage
  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedToken = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');

        if (storedToken && storedUser) {
          // FIRST: Trust localStorage and restore session immediately
          // This prevents logout on page refresh even if backend is slow
          let parsedUser;
          try {
            parsedUser = JSON.parse(storedUser);
          } catch (parseError) {
            console.error('Failed to parse stored user:', parseError);
            clearAuthData();
            setLoading(false);
            return;
          }

          // Immediately restore auth state from localStorage
          setToken(storedToken);
          setUser(parsedUser);
          setIsAuthenticated(true);
          axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
          
          // THEN: Verify token in background (optional validation)
          // Don't block the user or logout on verification failure
          try {
            const response = await axios.get(`${API_URL}/api/auth/verify-token`, {
              headers: { Authorization: `Bearer ${storedToken}` },
              timeout: 10000 // 10 second timeout
            });

            if (response.data.success && response.data.valid) {
              // Token is valid, try to refresh it for extended session
              refreshToken(storedToken);
            } else if (response.data.valid === false) {
              // Explicit invalid response from server - token is truly expired
              console.log('Token explicitly invalid, logging out');
              clearAuthData();
            }
            // If response doesn't have valid field, keep user logged in
          } catch (verifyError) {
            // Only logout on explicit 401 Unauthorized
            if (verifyError.response?.status === 401) {
              console.log('Token verification returned 401, logging out');
              clearAuthData();
            } else {
              // For network errors, timeouts, 500s, etc. - keep user logged in
              // The token is still in localStorage and might work for other requests
              console.warn('Token verification failed, but keeping session:', verifyError.message);
            }
          }
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        // Don't clear auth on general errors - only on explicit 401
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, [refreshToken, clearAuthData]);

  // Setup token refresh interval (every 7 days)
  useEffect(() => {
    if (token && isAuthenticated) {
      const refreshInterval = setInterval(() => {
        refreshToken(token);
      }, 7 * 24 * 60 * 60 * 1000); // 7 days

      return () => clearInterval(refreshInterval);
    }
  }, [token, isAuthenticated, refreshToken]);

  // Login function
  const login = async (email, password, isAdmin = false) => {
    try {
      const endpoint = isAdmin 
        ? `${API_URL}/api/auth/admin/login`
        : `${API_URL}/api/auth/user/login`;
      
      const response = await axios.post(endpoint, { email, password });

      if (response.data.token) {
        const { token: newToken, user: userData } = response.data;
        
        // Store in localStorage for persistence
        localStorage.setItem('token', newToken);
        localStorage.setItem('user', JSON.stringify(userData));
        
        // Update state
        setToken(newToken);
        setUser(userData);
        setIsAuthenticated(true);
        
        // Setup axios default header
        axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;

        return { success: true, user: userData };
      }
      
      return { success: false, message: response.data.message || 'Login failed' };
    } catch (error) {
      console.error('Login error:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Login failed' 
      };
    }
  };

  // Register function
  const register = async (userData) => {
    try {
      const response = await axios.post(`${API_URL}/api/auth/user/register`, userData);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Register error:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Registration failed' 
      };
    }
  };

  // Verify OTP
  const verifyOtp = async (otp, verificationToken) => {
    try {
      const response = await axios.post(`${API_URL}/api/auth/user/verify`, { 
        otp, 
        token: verificationToken 
      });
      return { success: true, data: response.data };
    } catch (error) {
      console.error('OTP verification error:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Verification failed' 
      };
    }
  };

  // Logout function
  const logout = () => {
    clearAuthData();
    // Redirect to login page
    window.location.href = '/login';
  };

  // Admin logout
  const adminLogout = () => {
    clearAuthData();
    window.location.href = '/admin/login';
  };

  // Update user data
  const updateUser = (userData) => {
    const updatedUser = { ...user, ...userData };
    localStorage.setItem('user', JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  // Check if user is admin
  const isAdmin = user?.role === 'admin';

  // Get current user profile
  const getProfile = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/auth/user/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.user) {
        updateUser(response.data.user);
      }
      return { success: true, data: response.data.user };
    } catch (error) {
      console.error('Get profile error:', error);
      return { success: false, message: 'Failed to get profile' };
    }
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated,
    isAdmin,
    login,
    register,
    verifyOtp,
    logout,
    adminLogout,
    updateUser,
    getProfile,
    refreshToken: () => refreshToken(token)
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;