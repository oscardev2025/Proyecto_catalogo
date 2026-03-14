import { useEffect } from 'react';
import { TemaConfig } from '../services/catalogo.service';

/**
 * Hook to apply catalog themes dynamically.
 * Handles CSS variables and Google Fonts loading.
 */
export const useTheme = (config: TemaConfig | null | undefined) => {
  useEffect(() => {
    if (!config) return;

    const root = document.documentElement;
    
    // Apply CSS Variables
    root.style.setProperty('--color-primario', config.color_primario);
    root.style.setProperty('--color-secundario', config.color_secundario);
    root.style.setProperty('--color-fondo', config.color_fondo);
    root.style.setProperty('--color-texto', config.color_texto);
    root.style.setProperty('--font-family', config.fuente);
    root.style.setProperty('--border-radius', config.border_radius || '1rem');

    // Dynamic Google Fonts loading
    if (config.fuente && config.fuente !== 'Inter' && config.fuente !== 'system-ui') {
      const fontId = `google-font-${config.fuente.replace(/\s+/g, '-').toLowerCase()}`;
      
      if (!document.getElementById(fontId)) {
        const link = document.createElement('link');
        link.id = fontId;
        link.rel = 'stylesheet';
        link.href = `https://fonts.googleapis.com/css2?family=${config.fuente.replace(/\s+/g, '+')}:wght@400;500;600;700&display=swap`;
        document.head.appendChild(link);
      }
    }
  }, [config]);
};

// Also keep the Provider version if needed for global state, 
// but the user requested a hook that applies to :root.
// I'll update the previous useTheme.tsx to use this logic or just provide this one.
