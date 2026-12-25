
import { useState, useEffect } from "react";
import { Bell, UserCircle } from "lucide-react";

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
      localStorage.getItem(nameKey) ||
      user.name ||
      user.username ||
      "Researcher",

    photo:
      localStorage.getItem(photoKey) ||
      ""
  };
}

export default function Header() {
  const [user, setUser] = useState(getUserDetails);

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
            <img
              src={user.photo}
              alt="Profile"
              className="profile-image"
            />
          ) : (
            <UserCircle size={27} />
          )}

          <span>{user.name}</span>

        </div>

      </div>

    </header>
  );
}
