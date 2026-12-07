"use strict";

const preferenceKeys = { language: "annual-review-language", theme: "annual-review-theme" };

function readPreference(name, fallback, options) {
  try {
    const saved = localStorage.getItem(preferenceKeys[name]);
    return options.includes(saved) ? saved : fallback;
  } catch {
    return fallback;
  }
}

function savePreference(name, value) {
  try {
    localStorage.setItem(preferenceKeys[name], value);
  } catch {
    // The preference still applies for this visit if storage is unavailable.
  }
}

const root = document.documentElement;
const systemColorScheme = matchMedia("(prefers-color-scheme: dark)");
let themePreference = readPreference("theme", "system", ["system", "light", "dark"]);

function syncTheme() {
  const systemTheme = systemColorScheme.matches ? "dark" : "light";
  root.dataset.theme = themePreference === "system" ? systemTheme : themePreference;
}

root.lang = readPreference("language", "es", ["es", "en"]);
syncTheme();
