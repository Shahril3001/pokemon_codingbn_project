import { useEffect, useState } from "react";

const THEME_KEY = "pokedex.theme";

function readChoice() {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null;
  }
}

export default function useTheme() {
  const [choice, setChoice] = useState(readChoice);
  const theme = choice ?? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setChoice(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Storage is blocked: the choice lasts until the page closes.
    }
  }

  return { isDark: theme === "dark", toggleTheme };
}
