
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";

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

import { checkBackend } from "./services/api.js";
import "./index.css";

export default function App() {
  const [backendStatus, setBackendStatus] = useState("Checking...");

  useEffect(() => {
    checkBackend()
      .then(() => setBackendStatus("Connected"))
      .catch(() => setBackendStatus("Disconnected"));
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/*" element={
          localStorage.getItem("token") ? (
            <div className="app-layout">
              <Sidebar />
              <main className="main-area">
                <Header />
                <div>
                  Backend Status: {backendStatus}
                </div>
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/research" element={<Research />} />
                  <Route path="/agents" element={<Agents />} />
                  <Route path="/literature" element={<Literature />} />
                  <Route path="/datasets" element={<Dataset />} />
                  <Route path="/results" element={<Results />} />
                  <Route path="/reports" element={<Reports />} />
                  <Route path="/settings" element={<SettingsPage />} />
                </Routes>
              </main>
            </div>
          ) : <Navigate to="/login" replace />
        } />
      </Routes>
    </BrowserRouter>
  );
}
