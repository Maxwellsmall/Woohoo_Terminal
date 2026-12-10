import { usePreferences, type ThemePreference } from "../app/PreferencesContext";
import TokenSelector from "../components/ui/TokenSelector";

export default function Settings() {
  const { theme, setTheme, storageError } = usePreferences();

  return (
    <div className="page">
      <section className="terminal-panel page-narrow page-card" aria-label="Display and market settings">
        <h1 className="token-market-heading" style={{ fontSize: "1.125rem" }}>Settings</h1>

        <div className="settings-section" style={{ marginTop: "1.25rem" }}>
          <span className="settings-label" id="theme-options-label">Theme</span>
          <div className="settings-theme-options" role="group" aria-labelledby="theme-options-label">
            {(["dark", "light", "system"] as const).map((option: ThemePreference) => (
              <button
                key={option}
                type="button"
                aria-pressed={theme === option}
                onClick={() => setTheme(option)}
              >
                {option[0].toUpperCase() + option.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="settings-section" style={{ marginTop: "1.25rem" }}>
          <TokenSelector />
        </div>

        {storageError && (
          <p className="settings-storage-error" role="status">{storageError}</p>
        )}
      </section>
    </div>
  );
}