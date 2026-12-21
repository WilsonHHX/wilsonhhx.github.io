const root = document.documentElement;
const button = document.querySelector('.theme-toggle');
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
const storageKey = 'wilson-site-color-theme';

function syncButton() {
  const isDark = root.dataset.theme ? root.dataset.theme === 'dark' : systemTheme.matches;
  button.setAttribute('aria-pressed', String(isDark));
  button.textContent = 'Dark mode';
}

try {
  const savedTheme = window.localStorage.getItem(storageKey);
  if (savedTheme === 'dark' || savedTheme === 'light') root.dataset.theme = savedTheme;
} catch {
  // The theme still works for this page when storage is unavailable.
}

button.addEventListener('click', () => {
  const theme = button.getAttribute('aria-pressed') === 'true' ? 'light' : 'dark';
  root.dataset.theme = theme;
  try {
    window.localStorage.setItem(storageKey, theme);
  } catch {
    // Keep the active theme even if it cannot be saved.
  }
  syncButton();
});

systemTheme.addEventListener('change', syncButton);
syncButton();
button.hidden = false;
