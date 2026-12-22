// Runs before first paint so saved preferences never flash the defaults.
try {
    const root = document.documentElement;
    const theme = localStorage.getItem('modeling-atlas-theme');
    const depth = localStorage.getItem('atlas-depth');
    if (['light', 'dark', 'system'].includes(theme)) root.dataset.theme = theme;
    if (['simple', 'standard', 'formal'].includes(depth)) root.dataset.depth = depth;
} catch {}
