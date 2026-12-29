try {
  const mode = localStorage.getItem('gym-theme');
  if (mode === 'light' || mode === 'dark') document.documentElement.dataset.theme = mode;
} catch { /* Preferencia del sistema */ }
