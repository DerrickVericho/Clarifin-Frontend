"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";

type Theme = "system" | "light" | "dark";

const NEXT: Record<Theme, Theme> = {
  system: "light",
  light: "dark",
  dark: "system",
};
const ICON = { system: Monitor, light: Sun, dark: Moon };

// The <html> data-theme attribute is the source of truth; the root layout's
// script sets it from localStorage before the first paint.
function subscribe(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

function readTheme(): Theme {
  const theme = document.documentElement.dataset.theme;
  return theme === "light" || theme === "dark" ? theme : "system";
}

function saveTheme(theme: Theme): void {
  if (theme === "system") {
    delete document.documentElement.dataset.theme;
  } else {
    document.documentElement.dataset.theme = theme;
  }

  try {
    if (theme === "system") {
      localStorage.removeItem("theme");
    } else {
      localStorage.setItem("theme", theme);
    }
  } catch {
    // Storage can be blocked; the choice then lasts until the page reloads.
  }
}

// Cycles the colour theme: system, light, dark.
export function ThemeToggle() {
  const theme = useSyncExternalStore(
    subscribe,
    readTheme,
    (): Theme => "system",
  );
  const Icon = ICON[theme];

  return (
    <button
      type="button"
      onClick={() => saveTheme(NEXT[theme])}
      aria-label={`Switch theme (current: ${theme})`}
      className="grid size-10 place-items-center rounded-full text-ink transition-colors hover:bg-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
    >
      <Icon className="size-5" strokeWidth={1.5} />
    </button>
  );
}
