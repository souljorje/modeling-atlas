// The site header works the same on every page.
const settingsButton = document.getElementById('settings-toggle');
const settings = document.getElementById('reading-options');
function closeSettings(restoreFocus = false) {
    if (settings.hidden) return;
    settings.hidden = true;
    settingsButton.setAttribute('aria-expanded', 'false');
    if (restoreFocus) settingsButton.focus({ preventScroll: true });
}
settingsButton.addEventListener('click', () => {
    if (!settings.hidden) return closeSettings(true);
    settings.hidden = false;
    settingsButton.setAttribute('aria-expanded', 'true');
    settings.scrollTop = 0;
});
document.getElementById('settings-close').addEventListener('click', () => closeSettings(true));
for (const type of ['click', 'focusin']) {
    document.addEventListener(type, event => {
        if (!event.target.closest('.reading-settings')) closeSettings();
    });
}
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !settings.hidden) {
        event.preventDefault();
        closeSettings(true);
    }
});

// Draw a hidden select as a row of buttons that share its value and change handlers.
function connectChoices(select) {
    const group = document.querySelector(`.choices[data-select="${select.id}"]`);
    for (const option of select.options) {
        const choice = document.createElement('button');
        choice.type = 'button';
        choice.textContent = option.textContent;
        choice.addEventListener('click', () => {
            select.value = option.value;
            select.dispatchEvent(new Event('change', { bubbles: true }));
        });
        const sync = () => choice.setAttribute('aria-pressed', String(option.selected));
        select.addEventListener('change', sync);
        sync();
        group.append(choice);
    }
}

// preferences.js has already applied the saved theme. It stays in this browser.
const themeSelect = document.getElementById('theme');
themeSelect.value = document.documentElement.dataset.theme;
themeSelect.addEventListener('change', () => {
    document.documentElement.dataset.theme = themeSelect.value;
    try {
        localStorage.setItem('modeling-atlas-theme', themeSelect.value);
    } catch {}
});
connectChoices(themeSelect);
window.addEventListener('storage', (event) => {
    if (event.key !== 'modeling-atlas-theme' || !['system', 'light', 'dark'].includes(event.newValue)) return;
    themeSelect.value = event.newValue;
    themeSelect.dispatchEvent(new Event('change'));
});
