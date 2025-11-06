import React, { createContext, useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';

export const UserProfileContext = createContext();

export const UserProfileProvider = ({ children }) => {
  const [userProfile, setUserProfile] = useState(null);
  const [themeSettings, setThemeSettings] = useState({
    selectedTheme: 'simple-elegant-bw',
    customColors: { primary: 'rgba(0, 123, 255, 1)' },
    customFont: 'Arial, sans-serif'
  });
  const [token, setToken] = useState(() => {
    const storedToken = localStorage.getItem('token');
    // Clear invalid tokens on mount
    if (storedToken === 'undefined' || storedToken === null || storedToken === undefined || storedToken.length === 0) {
      localStorage.removeItem('token');
      return null;
    }
    return storedToken;
  });

  const fetchUserProfile = useCallback(async () => {
    if (!token || token === 'undefined' || token.length === 0) {
      setUserProfile(null);
      localStorage.removeItem('token');
      return;
    }
    try {
      const response = await fetch('http://localhost:5000/api/auth/user/details', {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setUserProfile(data);
      } else {
        // Clear token on auth failure
        setToken(null);
        localStorage.removeItem('token');
        setUserProfile(null);
        toast.error('Session expired. Please log in again.');
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
      toast.error('Error fetching user profile');
      setUserProfile(null);
    }
  }, [token]);

  const fetchThemeSettings = useCallback(async () => {
    if (!token || token === 'undefined' || token.length === 0) return;
    try {
      const response = await fetch('http://localhost:5000/api/auth/user/theme', {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setThemeSettings({
          selectedTheme: data.selectedTheme || 'simple-elegant-bw',
          customColors: data.customColors || { primary: 'rgba(0, 123, 255, 1)' },
          customFont: data.customFont || 'Arial, sans-serif'
        });
      }
    } catch (error) {
      console.error('Error fetching theme settings:', error);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchUserProfile();
      fetchThemeSettings();
    }
  }, [token, fetchUserProfile, fetchThemeSettings]);

  const updateUserProfile = (updatedProfile) => {
    setUserProfile(updatedProfile);
  };

  const updateThemeSettings = (newThemeSettings) => {
    setThemeSettings(newThemeSettings);
  };

  const updateToken = (newToken) => {
    if (!newToken || newToken === 'undefined' || newToken.length === 0) {
      setToken(null);
      localStorage.removeItem('token');
      setUserProfile(null);
      return;
    }
    setToken(newToken);
    localStorage.setItem('token', newToken);
  };

  return (
    <UserProfileContext.Provider value={{
      userProfile,
      setUserProfile: updateUserProfile,
      fetchUserProfile,
      updateToken,
      themeSettings,
      setThemeSettings: updateThemeSettings,
      fetchThemeSettings
    }}>
      {children}
    </UserProfileContext.Provider>
  );
};
