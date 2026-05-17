import React, { createContext, useState, useContext, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    console.error('useTheme must be used within a ThemeProvider');
    return { darkMode: false, toggleDarkMode: () => {}, setDarkMode: () => {} };
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved === 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      console.log('Theme changed to DARK - dark class added');
      // Verify
      console.log('HTML classes:', root.classList);
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      console.log('Theme changed to LIGHT - dark class removed');
      console.log('HTML classes:', root.classList);
    }
  }, [darkMode]);

  const toggleDarkMode = () => {
    console.log('Toggling dark mode from:', darkMode, 'to:', !darkMode);
    setDarkMode(prev => !prev);
  };

  const value = {
    darkMode,
    setDarkMode,
    toggleDarkMode
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};