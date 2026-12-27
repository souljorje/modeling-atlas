import { child, element } from './dom.ts';

// The site header works the same on every page.
const settingsButton = element('settings-toggle', HTMLElement);
const settings = element('reading-options', HTMLElement);
export function closeSettings(restoreFocus = false) {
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
element('settings-close', HTMLElement).addEventListener('click', () => closeSettings(true));
for (const type of ['click', 'focusin']) {
    document.addEventListener(type, (event) => {
        if (event.target instanceof Element && !event.target.closest('.reading-settings'))
            closeSettings();
    });
}
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !settings.hidden) {
        event.preventDefault();
        closeSettings(true);
    }
});

// Draw a hidden select as a row of buttons that share its value and change handlers.
export function connectChoices(select: HTMLSelectElement) {
    const group = child(document, `.choices[data-select="${select.id}"]`, Element);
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

// preferences.ts has already applied the saved theme. It stays in this browser.
const themeSelect = element('theme', HTMLSelectElement);
themeSelect.value = String(document.documentElement.dataset.theme);
themeSelect.addEventListener('change', () => {
    document.documentElement.dataset.theme = themeSelect.value;
    try {
        localStorage.setItem('modeling-atlas-theme', themeSelect.value);
    } catch {
        // Storage can be blocked. The choice then lasts for this visit.
    }
});
connectChoices(themeSelect);
window.addEventListener('storage', (event) => {
    if (
        event.key !== 'modeling-atlas-theme' ||
        event.newValue === null ||
        !['system', 'light', 'dark'].includes(event.newValue)
    )
        return;
    themeSelect.value = event.newValue;
    themeSelect.dispatchEvent(new Event('change'));
});
