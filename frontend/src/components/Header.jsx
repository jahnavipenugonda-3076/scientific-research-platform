

import { useState, useEffect } from "react";
import { Bell, UserCircle } from "lucide-react";

export default function Header() {
  const [name, setName] = useState(
    localStorage.getItem("researcherName") ||
    JSON.parse(localStorage.getItem("user") || "{}").name ||
    "Researcher"
  );

  useEffect(() => {
    const updateName = () => {
      setName(
        localStorage.getItem("researcherName") ||
        JSON.parse(localStorage.getItem("user") || "{}").name ||
        "Researcher"
      );
    };

    window.addEventListener("storage", updateName);
    window.addEventListener("researcherNameChanged", updateName);

    return () => {
      window.removeEventListener("storage", updateName);
      window.removeEventListener("researcherNameChanged", updateName);
    };
  }, []);

  return (
    <header className="header">
      <div>
        <h2>Scientific Research Workspace</h2>
        <p>AI-powered research management</p>
      </div>

      <div className="header-actions">
        <button className="icon-button" aria-label="Notifications">
          <Bell size={20} />
        </button>

        <div className="profile">
          <UserCircle size={27} />
          <span>{name}</span>
        </div>
      </div>
    </header>
  );
}
