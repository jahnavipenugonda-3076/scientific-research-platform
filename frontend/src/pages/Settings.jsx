
import { useEffect, useState } from "react";
import api from "../services/api.js";

export default function SettingsPage() {
  const [name, setName] = useState("");
  const [theme, setTheme] = useState("Light");
  const [notifications, setNotifications] = useState(true);
  const [profilePhoto, setProfilePhoto] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  // Load account settings from backend
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await api.get("/api/auth/profile");
        const user = response.data.user;

        setName(user.name || "");
        setTheme(user.theme || "Light");
        setNotifications(user.notifications ?? true);
        setProfilePhoto(user.profile_photo || "");

        localStorage.setItem("user", JSON.stringify(user));

        document.documentElement.setAttribute(
          "data-theme",
          (user.theme || "Light").toLowerCase()
        );

        window.dispatchEvent(new Event("researcherNameChanged"));
      } catch (error) {
        console.error("PROFILE LOAD ERROR:", error);
        setMessage(
          error.response?.data?.detail ||
          "Unable to load profile settings."
        );
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  // Select profile photo
  const handlePhotoSelect = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setMessage("Please select a JPG, PNG or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 1.4 * 1024 * 1024) {
      setMessage("Please select an image smaller than 1.4 MB.");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
    setMessage("");
  };

  // Upload profile photo to backend
  const handlePhotoUpload = () => {
    if (!selectedFile) {
      setMessage("Please choose a photo first.");
      return;
    }

    const reader = new FileReader();

    reader.onload = async () => {
      try {
        setSaving(true);

        const photo = reader.result;

        await api.put("/api/auth/profile-photo", { photo });

        setProfilePhoto(photo);
        setSelectedFile(null);

        const response = await api.get("/api/auth/profile");
        localStorage.setItem(
          "user",
          JSON.stringify(response.data.user)
        );

        window.dispatchEvent(new Event("researcherNameChanged"));

        setMessage("Profile photo updated successfully.");
      } catch (error) {
        console.error("PHOTO UPLOAD ERROR:", error);
        setMessage(
          error.response?.data?.detail ||
          "Unable to upload profile photo."
        );
      } finally {
        setSaving(false);
      }
    };

    reader.onerror = () => {
      setMessage("Unable to read the selected image.");
      setSaving(false);
    };

    reader.readAsDataURL(selectedFile);
  };

  // Save name, theme and notification preferences
  const handleSaveSettings = async () => {
    if (!name.trim()) {
      setMessage("Please enter your researcher name.");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      await api.put("/api/auth/profile", {
        name: name.trim(),
        theme,
        notifications
      });

      document.documentElement.setAttribute(
        "data-theme",
        theme.toLowerCase()
      );

      const response = await api.get("/api/auth/profile");
      const user = response.data.user;

      localStorage.setItem("user", JSON.stringify(user));

      window.dispatchEvent(new Event("researcherNameChanged"));

      setMessage("Settings saved successfully.");
    } catch (error) {
      console.error("SETTINGS SAVE ERROR:", error);
      setMessage(
        error.response?.data?.detail ||
        "Unable to save settings."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="page">
        <h1>Settings</h1>
        <p>Loading your account settings...</p>
      </div>
    );
  }

  return (
    <div className="page">
      <h1>Settings</h1>
      <p>Manage your account preferences.</p>

      <section className="panel">
        <h2>Profile Settings</h2>

        <div style={{ marginBottom: "20px" }}>
          {profilePhoto ? (
            <img
              src={profilePhoto}
              alt="Profile"
              style={{
                width: "120px",
                height: "120px",
                borderRadius: "50%",
                objectFit: "cover",
                border: "2px solid #ddd"
              }}
            />
          ) : (
            <div
              style={{
                width: "120px",
                height: "120px",
                borderRadius: "50%",
                background: "#e5e7eb",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              No Photo
            </div>
          )}
        </div>

        <label>Profile Photo</label>

        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handlePhotoSelect}
        />

        <button
          type="button"
          onClick={handlePhotoUpload}
          disabled={!selectedFile || saving}
        >
          {saving ? "Uploading..." : "Upload Photo"}
        </button>

        <br /><br />

        <label>Researcher Name</label>

        <input
          type="text"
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
          <option value="Light">Light</option>
          <option value="Dark">Dark</option>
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

      <button
        type="button"
        onClick={handleSaveSettings}
        disabled={saving}
      >
        {saving ? "Saving..." : "Save Settings"}
      </button>

      {message && (
        <p style={{ marginTop: "15px" }}>
          {message}
        </p>
      )}
    </div>
  );
}
