/**
 * Light and dark themes. The page follows the system setting until someone
 * picks a theme. Embedded wireframes take the theme of the page around them.
 */
export type Theme = "light" | "dark";

const KEY = "growth-patterns-theme";
const EVENT = "growth-patterns:theme";

function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark";
}

function storedTheme(): Theme | null {
  try {
    const value = localStorage.getItem(KEY);
    return isTheme(value) ? value : null;
  } catch {
    return null; // Storage can be blocked, for example in a sandboxed host.
  }
}

function systemTheme(): Theme {
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function parentTheme(): Theme | null {
  if (window.parent === window) return null;
  try {
    const value = window.parent.document.documentElement.dataset.theme;
    return isTheme(value) ? value : null;
  } catch {
    return null; // A cross-origin host.
  }
}

export function currentTheme(): Theme {
  const value = document.documentElement.dataset.theme;
  return isTheme(value) ? value : "light";
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  for (const frame of document.querySelectorAll("iframe")) {
    try {
      const root = frame.contentDocument?.documentElement;
      if (root) root.dataset.theme = theme;
    } catch {
      // Not this app.
    }
  }
  window.dispatchEvent(new Event(EVENT));
}

export function setTheme(theme: Theme) {
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // The choice then lasts for this visit only.
  }
  applyTheme(theme);
}

export function onThemeChange(listener: () => void) {
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}

export function initTheme() {
  const inherited = parentTheme();
  applyTheme(inherited ?? storedTheme() ?? systemTheme());
  if (inherited) return;
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if (!storedTheme()) applyTheme(systemTheme());
  });
  window.addEventListener("storage", (event) => {
    if (event.key === KEY && isTheme(event.newValue))
      applyTheme(event.newValue);
  });
}
