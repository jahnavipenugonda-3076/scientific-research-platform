
import { useState, useEffect } from "react";
import { Bell, UserCircle, X } from "lucide-react";

function getUserDetails() {
  let user = {};

  try {
    user = JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    user = {};
  }

  const identity = user.id || user.email || user.username;

  const nameKey = identity
    ? `researcherName_${identity}`
    : "researcherName";

  const photoKey = identity
    ? `researcherPhoto_${identity}`
    : "researcherPhoto";

  return {
    name:
      localStorage.getItem("researcherName") ||
      user.name ||
      user.username ||
      localStorage.getItem(nameKey) ||
      "Researcher",

    photo:
      localStorage.getItem("researcherPhoto") ||
      user.profile_photo ||
      user.profilePhoto ||
      user.photo ||
      localStorage.getItem(photoKey) ||
      ""
  };
}

export default function Header() {
  const [user, setUser] = useState(getUserDetails);
  const [showProfile, setShowProfile] = useState(false);

  useEffect(() => {
    const updateProfile = () => {
      setUser(getUserDetails());
    };

    window.addEventListener("storage", updateProfile);
    window.addEventListener("researcherNameChanged", updateProfile);
    window.addEventListener("profileUpdated", updateProfile);

    return () => {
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
