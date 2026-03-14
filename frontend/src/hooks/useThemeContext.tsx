import React, { createContext, useContext, useState } from 'react';
import { TemaConfig } from '../services/catalogo.service';
import { useTheme } from './useTheme';

interface ThemeContextType {
  setTheme: (config: TemaConfig) => void;
  resetTheme: () => void;
  currentTheme: TemaConfig;
}

const DEFAULT_THEME: TemaConfig = {
  color_primario: '#3B82F6',
  color_secundario: '#1E40AF',
  color_fondo: '#FFFFFF',
  color_texto: '#111827',
  fuente: 'Inter',
  border_radius: '1rem',
};

const ThemeContext = createContext<ThemeContextType | null>(null);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setInternalTheme] = useState<TemaConfig>(DEFAULT_THEME);

  // Use the new hook logic internally
  useTheme(theme);

  const setTheme = (config: TemaConfig) => {
    setInternalTheme(config);
  };

  const resetTheme = () => {
    setInternalTheme(DEFAULT_THEME);
  };

  return (
    <ThemeContext.Provider value={{ setTheme, resetTheme, currentTheme: theme }}>
      <div 
        className="transition-all duration-300"
        style={{ 
          backgroundColor: 'var(--color-fondo)', 
          color: 'var(--color-texto)', 
          fontFamily: 'var(--font-family)',
          minHeight: '100vh' 
        }}
      >
        {children}
      </div>
    </ThemeContext.Provider>
  );
};

export const useThemeContext = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useThemeContext must be used within a ThemeProvider');
  }
  return context;
};
