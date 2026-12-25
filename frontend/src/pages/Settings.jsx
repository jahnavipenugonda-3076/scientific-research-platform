
import { useState, useEffect } from "react";

function getUserKey(prefix) {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const identity = user.id || user.email || user.username;

    return identity
      ? `${prefix}_${identity}`
      : prefix;
  } catch {
    return prefix;
  }
}

function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (event) => {
      const image = new Image();

      image.onload = () => {
        const canvas = document.createElement("canvas");
        const maxSize = 512;

        let width = image.width;
        let height = image.height;

        if (width > height && width > maxSize) {
          height = Math.round(height * maxSize / width);
          width = maxSize;
        } else if (height > maxSize) {
          width = Math.round(width * maxSize / height);
          height = maxSize;
        }

        canvas.width = width;
        canvas.height = height;

        const context = canvas.getContext("2d");
        context.drawImage(image, 0, 0, width, height);

        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };

      image.onerror = reject;
      image.src = event.target.result;
    };

    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function SettingsPage() {
  const nameKey = getUserKey("researcherName");
  const photoKey = getUserKey("researcherPhoto");

  const [name, setName] = useState(
    localStorage.getItem(nameKey) ||
    JSON.parse(localStorage.getItem("user") || "{}").name ||
    "Researcher"
  );

  const [photo, setPhoto] = useState(
    localStorage.getItem(photoKey) || ""
  );

  const [theme, setTheme] = useState(
    localStorage.getItem("researchTheme") || "Light"
  );

  const [notifications, setNotifications] = useState(
    localStorage.getItem("researchNotifications") !== "false"
  );

  const [message, setMessage] = useState("");

  useEffect(() => {
    localStorage.setItem(nameKey, name);
    localStorage.setItem("researchTheme", theme);
    localStorage.setItem(
      "researchNotifications",
      String(notifications)
    );

    window.dispatchEvent(new Event("researcherNameChanged"));
  }, [name, theme, notifications, nameKey]);

  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      theme.toLowerCase()
    );
  }, [theme]);

  const handlePhotoUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Please select an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Please select an image smaller than 5 MB.");
      return;
    }

    try {
      const compressedPhoto = await compressImage(file);

      localStorage.setItem(photoKey, compressedPhoto);
      setPhoto(compressedPhoto);

      window.dispatchEvent(new Event("profileUpdated"));
      setMessage("Profile photo updated successfully!");
    } catch {
      setMessage("Unable to upload photo. Please try again.");
    }

    event.target.value = "";
  };

  const removePhoto = () => {
    localStorage.removeItem(photoKey);
    setPhoto("");
    window.dispatchEvent(new Event("profileUpdated"));
    setMessage("Profile photo removed.");
  };

  return (
    <div className="page">
      <h1>Settings</h1>
      <p>Manage your research platform preferences.</p>

      <section className="panel">
        <h2>Profile Settings</h2>

        <div className="profile-settings">
          {photo ? (
            <img
              src={photo}
              alt="Researcher Profile"
              className="settings-profile-image"
            />
          ) : (
            <div className="settings-profile-placeholder">
              No Photo
            </div>
          )}

          <div>
            <label htmlFor="profilePhoto">
              Profile Photo
            </label>

            <input
              id="profilePhoto"
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
            />

            {photo && (
              <button type="button" onClick={removePhoto}>
                Remove Photo
              </button>
            )}
          </div>
        </div>

        <label>Researcher Name</label>

        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter your name"
        />

        {message && <p>{message}</p>}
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
            onChange={(e) =>
              setNotifications(e.target.checked)
            }
          />
          Enable notifications
        </label>
      </section>

      <p>Settings are saved in this browser.</p>
    </div>
  );
}
