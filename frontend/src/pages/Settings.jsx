
import { useState, useEffect } from "react";

export default function SettingsPage() {
  const [name, setName] = useState(
    localStorage.getItem("researcherName") || "Researcher"
  );

  const [theme, setTheme] = useState(
    localStorage.getItem("researchTheme") || "Light"
  );

  const [notifications, setNotifications] = useState(
    localStorage.getItem("researchNotifications") !== "false"
  );

  useEffect(() => {
  localStorage.setItem("researcherName", name);
  localStorage.setItem("researchTheme", theme);
  localStorage.setItem("researchNotifications", notifications);

  window.dispatchEvent(new Event("researcherNameChanged"));
}, [name, theme, notifications]);
  useEffect(() => {
  document.documentElement.setAttribute(
    "data-theme",
    theme.toLowerCase()
  );
}, [theme]);
  return (
    <div className="page">
      <h1>Settings</h1>
      <p>Manage your research platform preferences.</p>

      <section className="panel">
        <h2>Profile Settings</h2>
        <label>Researcher Name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter your name"
        />
      </section>

      <section className="panel">
        <h2>Appearance</h2>
        <label>Theme</label>
        <select
          value={theme}
          onChange={(e) => setTheme(e.target.value)}
        >
          <option>Light</option>
          <option>Dark</option>
        </select>
      </section>

      <section className="panel">
        <h2>Notifications</h2>
        <label>
          <input
            type="checkbox"
            checked={notifications}
            onChange={(e) => setNotifications(e.target.checked)}
          />
          Enable notifications
        </label>
      </section>

      <p>Settings are saved in this browser.</p>
    </div>
  );
}
