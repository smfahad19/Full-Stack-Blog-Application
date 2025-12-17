import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = () => {
      try {
        const savedUser = localStorage.getItem('user');
        const token = localStorage.getItem('token');
        
        if (savedUser && token) {
          const parsedUser = JSON.parse(savedUser);
          // ✅ Validate user structure
          if (parsedUser && typeof parsedUser === 'object' && parsedUser.id) {
            setUser(parsedUser);
          } else {
            // ✅ Invalid user data, clear storage
            localStorage.removeItem('user');
            localStorage.removeItem('token');
          }
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        // ✅ Clear corrupted data
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const updateUser = (userData) => {
    try {
      // ✅ Validate userData before setting
      if (userData && typeof userData === 'object' && userData.id) {
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
      } else {
        console.error('Invalid user data provided to updateUser');
      }
    } catch (error) {
      console.error('Error updating user:', error);
    }
  };

  const login = async (userData, token) => {
    try {
      // ✅ Validate inputs
      if (!userData || !token) {
        throw new Error('User data and token are required');
      }
      
      if (!userData.id || !userData.email) {
        throw new Error('Invalid user data structure');
      }

      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('token', token);
    } catch (error) {
      console.error('Login error:', error);
      throw error; // Re-throw for handling in component
    }
  };

  const logout = () => {
    try {
      setUser(null);
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      // ✅ Optional: Clear all storage for clean logout
      // localStorage.clear();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // ✅ Safe value object with defaults
  const value = {
    user: user || null, // Ensure never undefined
    login,
    logout,
    updateUser,
    loading: loading !== false // Ensure boolean
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};