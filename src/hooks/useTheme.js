import { useState, useEffect } from "react";

const THEMES = {
  dark: {
    "--bg-primary":   "#080b12",
    "--bg-secondary": "#0a0e19",
    "--bg-card":      "#0d1117",
    "--border":       "#1c2438",
    "--border-active":"#2a3550",
    "--text-primary": "#c9d1e0",
    "--text-secondary":"#4b5563",
    "--text-muted":   "#374151",
    "--accent":       "#f59e0b",
    "--accent-bg":    "#f59e0b18",
    "--scrollbar-bg": "#0a0d15",
    "--scrollbar-thumb":"#1c2438",
  },
  amber: {
    "--bg-primary":   "#120e08",
    "--bg-secondary": "#19140a",
    "--bg-card":      "#1a1408",
    "--border":       "#38280c",
    "--border-active":"#55410f",
    "--text-primary": "#e0d4c0",
    "--text-secondary":"#8b7355",
    "--text-muted":   "#6b5a3a",
    "--accent":       "#f59e0b",
    "--accent-bg":    "#f59e0b22",
    "--scrollbar-bg": "#150f05",
    "--scrollbar-thumb":"#38280c",
  },
};

export function useTheme() {
  const [theme, setThemeState] = useState(() => {
    try { return localStorage.getItem("smc_theme") || "dark"; }
    catch { return "dark"; }
  });

  useEffect(() => {
    const vars = THEMES[theme] || THEMES.dark;
    const root = document.documentElement;
    Object.entries(vars).forEach(([key, val]) => root.style.setProperty(key, val));
    root.setAttribute("data-theme", theme);
    try { localStorage.setItem("smc_theme", theme); } catch {}
  }, [theme]);

  const toggle = () => setThemeState(t => t === "dark" ? "amber" : "dark");

  return { theme, toggle };
}
