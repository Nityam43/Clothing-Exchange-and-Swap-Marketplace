import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { detectLocation, getCachedLocation, formatLocation } from '../utils/locationService';
import { getApiBaseUrl } from '../utils/apiConfig';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentLocation, setCurrentLocation] = useState(() => getCachedLocation());
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);

  // Configure global axios defaults
  // Uses VITE_API_URL, auto-detects Render backend in production, or falls back to localhost:5000 in dev
  axios.defaults.baseURL = getApiBaseUrl();
  axios.defaults.withCredentials = true;

  // Sync token from localStorage on initial load
  const initialToken = localStorage.getItem('auth_token');
  if (initialToken) {
    axios.defaults.headers.common['Authorization'] = `Bearer ${initialToken}`;
  }

  // Request interceptor: ensure Authorization header is always attached if token exists
  useEffect(() => {
    const reqInterceptor = axios.interceptors.request.use((config) => {
      const token = localStorage.getItem('auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    const resInterceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('auth_token');
          delete axios.defaults.headers.common['Authorization'];
          setUser(null);
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.request.eject(reqInterceptor);
      axios.interceptors.response.eject(resInterceptor);
    };
  }, []);

  // Check auth on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem('auth_token');
        const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
        const res = await axios.get('/api/auth/me', config);
        setUser(res.data.data.user);
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  // Proactively detect user's current physical/network node location on mount
  const refreshLocation = useCallback(async () => {
    setIsDetectingLocation(true);
    try {
      const loc = await detectLocation();
      if (loc) {
        setCurrentLocation(loc);
      }
      return loc;
    } catch (_) {
      return null;
    } finally {
      setIsDetectingLocation(false);
    }
  }, []);

  useEffect(() => {
    refreshLocation();
  }, [refreshLocation]);

  const login = async (email, password) => {
    // Check location fresh on every login
    let loc = currentLocation;
    try {
      loc = await detectLocation();
      if (loc) setCurrentLocation(loc);
    } catch (_) {}

    const res = await axios.post('/api/auth/login', { 
      email: email.trim().toLowerCase(), 
      password,
      city: loc?.city || '',
      state: loc?.state || '',
      country: loc?.country || 'India'
    });

    const userData = res.data?.data?.user;
    const token = res.data?.data?.token;

    if (token) {
      localStorage.setItem('auth_token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }

    setUser(userData);
    return res.data;
  };

  const register = async (userData) => {
    // Check location fresh on every register
    let loc = currentLocation;
    try {
      loc = await detectLocation();
      if (loc) setCurrentLocation(loc);
    } catch (_) {}

    const res = await axios.post('/api/auth/register', {
      ...userData,
      email: userData.email.trim().toLowerCase(),
      city: userData.city || loc?.city || '',
      state: userData.state || loc?.state || '',
      country: userData.country || loc?.country || 'India'
    });

    const newUser = res.data?.data?.user;
    const token = res.data?.data?.token;

    if (token) {
      localStorage.setItem('auth_token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }

    setUser(newUser);
    return res.data;
  };

  const logout = async () => {
    try {
      await axios.post('/api/auth/logout');
    } catch (_) {}
    localStorage.removeItem('auth_token');
    localStorage.removeItem('last_chat_id');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  };

  const updateProfile = (updatedUser) => {
    setUser(updatedUser);
  };

  const value = {
    user,
    loading,
    currentLocation,
    isDetectingLocation,
    refreshLocation,
    login,
    register,
    logout,
    updateProfile,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'ADMIN',
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
