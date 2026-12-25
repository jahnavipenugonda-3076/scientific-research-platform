
import { useState, useEffect } from "react";
import { Bell, UserCircle, X } from "lucide-react";
import api from "../services/api.js";

function getUserDetails() {
  let user = {};

  try {
    user = JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    user = {};
  }

  const identity =
    user.id || user.email || user.username;

  if (!identity) {
    return { name: "Researcher", photo: "" };
  }

  return {
    name:
      localStorage.getItem(`researcherName_${identity}`) ||
      user.name ||
      user.username ||
      "Researcher",

    photo:
      localStorage.getItem(`researcherPhoto_${identity}`) ||
      user.profile_photo ||
      user.profilePhoto ||
      user.photo ||
      ""
  };
}

export default function Header() {
  const [user, setUser] = useState(getUserDetails);
  const [showProfile, setShowProfile] = useState(false);

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      try {
        const response = await api.get("/api/auth/profile");

        if (!active) return;

        const profile =
          response.data?.user || response.data || {};

        const name =
          profile.name ||
          profile.username ||
          "Researcher";

        const photo =
          profile.profile_photo ||
          profile.profilePhoto ||
          profile.photo ||
          "";

        let storedUser = {};

        try {
          storedUser = JSON.parse(
            localStorage.getItem("user") || "{}"
          );
        } catch {
          storedUser = {};
        }

        const identity =
          profile.id ||
          profile.email ||
          profile.username ||
          storedUser.id ||
          storedUser.email ||
          storedUser.username;

        const updatedUser = {
          ...storedUser,
          ...profile,
          name,
          profile_photo: photo
        };

        localStorage.setItem(
          "user",
          JSON.stringify(updatedUser)
        );

        if (identity) {
          localStorage.setItem(
            `researcherName_${identity}`,
            name
          );

          if (photo) {
            localStorage.setItem(
              `researcherPhoto_${identity}`,
              photo
            );
          }
        }

        setUser({ name, photo });
      } catch (error) {
        console.error("HEADER PROFILE ERROR:", error);

        if (active) {
          setUser(getUserDetails());
        }
      }
    };

    loadProfile();

    const updateProfile = () => {
      setUser(getUserDetails());
    };

    window.addEventListener("storage", updateProfile);
    window.addEventListener("researcherNameChanged", updateProfile);
    window.addEventListener("profileUpdated", updateProfile);

    return () => {
      active = false;
      window.removeEventListener("storage", updateProfile);
      window.removeEventListener("researcherNameChanged", updateProfile);
      window.removeEventListener("profileUpdated", updateProfile);
    };
  }, []);

  return (
    <>
      <header className="header">
        <div>
          <h2>Scientific Research Workspace</h2>
          <p>AI-powered research management</p>
        </div>

        <div className="header-actions">
          <button
            className="icon-button"
            aria-label="Notifications"
          >
            <Bell size={20} />
          </button>

          <div className="profile">
            {user.photo ? (
              <button
                type="button"
                className="profile-photo-button"
                onClick={() => setShowProfile(true)}
                aria-label="View profile photo"
              >
                <img
                  src={user.photo}
                  alt="Profile"
                  className="profile-image"
                />
              </button>
            ) : (
              <UserCircle size={27} />
            )}

            <span>{user.name}</span>
          </div>
        </div>
      </header>

      {showProfile && user.photo && (
        <div
          className="profile-modal-overlay"
          onClick={() => setShowProfile(false)}
        >
          <div
            className="profile-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="profile-modal-close"
              onClick={() => setShowProfile(false)}
              aria-label="Close profile photo"
            >
              <X size={22} />
            </button>

            <img
              src={user.photo}
              alt={`${user.name} profile`}
              className="profile-large-image"
            />

            <h3>{user.name}</h3>
          </div>
        </div>
      )}
    </>
  );
}
