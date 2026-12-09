/* eslint-disable react-refresh/only-export-components */

import { createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";

export type ResolvedTheme = "dark" | "light";
export type ThemePreference = ResolvedTheme | "system";

interface PreferencesContextValue {
  theme: ThemePreference;
  resolvedTheme: ResolvedTheme;
  storageError: string | null;
  setTheme: (theme: ThemePreference) => void;
}

const STORAGE_KEY = "woohoo-terminal-preferences";
const SYSTEM_LIGHT = "(prefers-color-scheme: light)";
const PreferencesContext = createContext<PreferencesContextValue | undefined>(undefined);

function readTheme(): { theme: ThemePreference; error: string | null } {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return { theme: "light", error: null };            // was "dark"
    const value: unknown = JSON.parse(stored);
    if (typeof value === "object" && value !== null && "theme" in value &&
      (value.theme === "dark" || value.theme === "light" || value.theme === "system")) {
      return { theme: value.theme, error: null };
    }
  } catch {
    // Use the default theme when preferences cannot be read.
  }
  return { theme: "light", error: "Saved theme could not be read. Using light mode." };  // was "dark"
}

function subscribeToSystemTheme(notify: () => void) {
  const media = window.matchMedia(SYSTEM_LIGHT);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

function readSystemTheme() {
  return window.matchMedia(SYSTEM_LIGHT).matches;
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(readTheme);
  const [theme, setPreference] = useState(initial.theme);
  const [storageError, setStorageError] = useState(initial.error);
  const systemIsLight = useSyncExternalStore(subscribeToSystemTheme, readSystemTheme);
  const resolvedTheme = theme === "system" ? systemIsLight ? "light" : "dark" : theme;

  useEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme;
  }, [resolvedTheme]);

  function setTheme(next: ThemePreference) {
    setPreference(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ theme: next }));
      setStorageError(null);
    } catch {
      setStorageError("The theme could not be saved in this browser.");
    }
  }

  return (
    <PreferencesContext.Provider value={{ theme, resolvedTheme, storageError, setTheme }}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (!context) throw new Error("usePreferences must be used inside PreferencesProvider");
  return context;
}
