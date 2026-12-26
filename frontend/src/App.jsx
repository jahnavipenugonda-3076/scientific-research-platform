
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Sidebar from "./components/Sidebar.jsx";
import Header from "./components/Header.jsx";

import Dashboard from "./pages/Dashboard.jsx";
import Research from "./pages/Research.jsx";
import Agents from "./pages/Agents.jsx";
import Dataset from "./pages/Dataset.jsx";
import Results from "./pages/Results.jsx";
import Reports from "./pages/Reports.jsx";
import Literature from "./pages/Literature.jsx";
import SettingsPage from "./pages/Settings.jsx";

import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";

import "./index.css";

export default function App() {
  const isAuthenticated = Boolean(localStorage.getItem("token"));

  return (
    <BrowserRouter>
      <Routes>
        {/* Website opening page */}
        <Route
          path="/"
          element={<Navigate to="/register" replace />}
        />

        {/* Authentication pages */}
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        {/* Protected application pages */}
        <Route
          path="/*"
          element={
            isAuthenticated ? (
              <div className="app-layout">
                <Sidebar />

                <main className="main-area">
                  <Header />

                  <Routes>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/research" element={<Research />} />
                    <Route path="/agents" element={<Agents />} />
                    <Route path="/literature" element={<Literature />} />
                    <Route path="/datasets" element={<Dataset />} />
                    <Route path="/results" element={<Results />} />
                    <Route path="/reports" element={<Reports />} />
                    <Route path="/settings" element={<SettingsPage />} />

                    <Route
                      path="*"
                      element={<Navigate to="/dashboard" replace />}
                    />
                  </Routes>
                </main>
              </div>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
