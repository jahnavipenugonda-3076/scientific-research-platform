

import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  FlaskConical,
  Bot,
  Database,
  FileText,
  ChartBar,
  Microscope,
  BookOpen,
  Settings
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "Research", path: "/research", icon: FlaskConical },
  { name: "AI Agents", path: "/agents", icon: Bot },
  { name: "Literature Review", path: "/literature", icon: BookOpen },
  { name: "Datasets", path: "/datasets", icon: Database },
  { name: "Results", path: "/results", icon: ChartBar },
  { name: "Reports", path: "/reports", icon: FileText },
  { name: "Settings", path: "/settings", icon: Settings }
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <Microscope size={30} />
        <span>ResearchAI</span>
      </div>

      <p className="menu-label">WORKSPACE</p>

      <nav>
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                isActive ? "nav-item active" : "nav-item"
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        Scientific Research Platform
        <small>Version 1.0</small>
      </div>
    </aside>
  );
}
