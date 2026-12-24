import { useState } from 'react';

export function useSiteTheme() {
  const [night, setNight] = useState(() => document.documentElement.dataset.theme === 'dark');
  function toggleTheme() {
    const theme = night ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    setNight(!night);
    try { localStorage.setItem('veily-theme', theme); } catch { /* Storage unavailable */ }
  }
  return { night, toggleTheme };
}
