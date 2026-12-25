
import { useEffect, useState } from "react";
import api from "../services/api.js";

// Compress selected image before uploading.
const compressImage = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const image = new Image();

      image.onload = () => {
        const canvas = document.createElement("canvas");

        let width = image.width;
        let height = image.height;

        const maxDimension = 1200;

        if (width > maxDimension || height > maxDimension) {
          const scale = maxDimension / Math.max(width, height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }

        canvas.width = width;
        canvas.height = height;

        const context = canvas.getContext("2d");

        if (!context) {
          reject(new Error("Image compression failed."));
          return;
        }

        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, width, height);
        context.drawImage(image, 0, 0, width, height);

        let quality = 0.85;
        let output = canvas.toDataURL("image/jpeg", quality);

        while (
          output.length * 0.75 > 1.2 * 1024 * 1024 &&
          quality > 0.35
        ) {
          quality -= 0.1;
          output = canvas.toDataURL("image/jpeg", quality);
        }

        if (output.length * 0.75 > 1.3 * 1024 * 1024) {
          reject(
            new Error("Image is too large even after compression.")
          );
          return;
        }

        resolve(output);
      };

      image.onerror = () => {
        reject(new Error("Unable to process selected image."));
      };

      image.src = reader.result;
    };

    reader.onerror = () => {
      reject(new Error("Unable to read selected image."));
    };

    reader.readAsDataURL(file);
  });
};

// Update profile information in localStorage.
const syncUserDetails = (user, updatedName, updatedPhoto) => {
  let existingUser = {};

  try {
    existingUser = JSON.parse(
      localStorage.getItem("user") || "{}"
    );
  } catch {
    existingUser = {};
  }

  const updatedUser = {
    ...existingUser,
    ...user,
    name: updatedName || user?.name || existingUser.name,
    profile_photo:
      updatedPhoto ||
      user?.profile_photo ||
      existingUser.profile_photo ||
      ""
  };

  localStorage.setItem("user", JSON.stringify(updatedUser));

  if (updatedUser.name) {
    localStorage.setItem("researcherName", updatedUser.name);

    const identity =
      updatedUser.id ||
      updatedUser.email ||
      updatedUser.username;

    if (identity) {
      localStorage.setItem(
        `researcherName_${identity}`,
        updatedUser.name
      );
    }
  }

  if (updatedUser.profile_photo) {
    localStorage.setItem(
      "researcherPhoto",
      updatedUser.profile_photo
    );

    const identity =
      updatedUser.id ||
      updatedUser.email ||
      updatedUser.username;

    if (identity) {
      localStorage.setItem(
        `researcherPhoto_${identity}`,
        updatedUser.profile_photo
      );
    }
  }

  window.dispatchEvent(new Event("researcherNameChanged"));
  window.dispatchEvent(new Event("profileUpdated"));

  return updatedUser;
};

export default function SettingsPage() {
  const [name, setName] = useState("");
  const [theme, setTheme] = useState("Light");
  const [notifications, setNotifications] = useState(true);
  const [profilePhoto, setProfilePhoto] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  // Load account settings.
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await api.get("/api/auth/profile");
        const user = response.data.user;

        setName(user.name || "");
        setTheme(user.theme || "Light");
        setNotifications(user.notifications ?? true);
        setProfilePhoto(user.profile_photo || "");

        syncUserDetails(user, user.name, user.profile_photo);

        document.documentElement.setAttribute(
          "data-theme",
          (user.theme || "Light").toLowerCase()
        );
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

  // Select profile photo.
  const handlePhotoSelect = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
      setMessage("Please select a JPG, PNG or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setMessage("Please select an image smaller than 10 MB.");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
    setMessage("Image selected. Click Upload Photo to continue.");
  };

  // Upload compressed profile photo.
  const handlePhotoUpload = async () => {
    if (!selectedFile) {
      setMessage("Please choose a photo first.");
      return;
    }

    try {
      setSaving(true);
      setMessage("Compressing and uploading photo...");

      const photo = await compressImage(selectedFile);

      await api.put("/api/auth/profile-photo", {
        photo
      });

      const response = await api.get("/api/auth/profile");
      const user = response.data.user;

      setProfilePhoto(user.profile_photo || photo);
      setSelectedFile(null);

      syncUserDetails(
        user,
        user.name || name,
        user.profile_photo || photo
      );

      setMessage("Profile photo updated successfully.");
    } catch (error) {
      console.error("PHOTO UPLOAD ERROR:", error);

      setMessage(
        error.response?.data?.detail ||
        error.message ||
        "Unable to upload profile photo."
      );
    } finally {
      setSaving(false);
    }
  };

  // Save name, theme and notification preferences.
  const handleSaveSettings = async () => {
    if (!name.trim()) {
      setMessage("Please enter your researcher name.");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      const updatedName = name.trim();

      await api.put("/api/auth/profile", {
        name: updatedName,
        theme,
        notifications
      });

      document.documentElement.setAttribute(
        "data-theme",
        theme.toLowerCase()
      );

      const response = await api.get("/api/auth/profile");
      const user = response.data.user;

      const finalUser = {
        ...user,
        name: updatedName,
        theme,
        notifications
      };

      syncUserDetails(
        finalUser,
        updatedName,
        finalUser.profile_photo
      );

      setName(updatedName);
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

        <p>
          Maximum selected image size: 10 MB.
          Images are automatically compressed before upload.
        </p>

        {selectedFile && (
          <p>Selected: {selectedFile.name}</p>
        )}

        <button
          type="button"
          onClick={handlePhotoUpload}
          disabled={!selectedFile || saving}
        >
          {saving ? "Uploading..." : "Upload Photo"}
        </button>

        <br />
        <br />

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
