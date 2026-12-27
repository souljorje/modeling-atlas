// Runs before first paint so saved preferences never flash the defaults.
try {
    const root = document.documentElement;
    const theme = localStorage.getItem('modeling-atlas-theme');
    const depth = localStorage.getItem('atlas-depth');
    if (theme && ['light', 'dark', 'system'].includes(theme)) root.dataset.theme = theme;
    if (depth && ['simple', 'standard', 'formal'].includes(depth)) root.dataset.depth = depth;
} catch {
    // Storage can be blocked. The page then keeps its defaults.
}
