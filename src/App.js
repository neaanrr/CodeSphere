import React from "react";
import {
  BrowserRouter as Router, Routes, Route, NavLink, Navigate,
} from "react-router-dom";
import { useAuth } from "./AuthContext";
import { RequireAuth, RequireAdmin, GuestOnly } from "./ProtectedRoute";

import LandingPage      from "./pages/LandingPage";
import TestPage         from "./pages/TestPage";
import InstantTest      from "./pages/InstantTest";
import ResultsDashboard from "./pages/ResultsDashboard";
import AdminPanel       from "./pages/AdminPanel";
import ScheduledTest    from "./pages/ScheduledTest";
import LoginPage        from "./pages/LoginPage";
import RegisterPage     from "./pages/RegisterPage";

/* ─── Navbar ─────────────────────────────────────────── */
function Navbar() {
  const { user, logout } = useAuth();

  const initials = user?.name
    ? user.name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  return (
    <nav className="navbar">
      <NavLink to="/" className="navbar-brand">
        <span className="dot" />
        Code<span style={{ color: "var(--indigo-lt)" }}>Sphere</span>
      </NavLink>

      {user && (
        <ul className="navbar-links">
          {user.role === "student" && (
            <>
              <li>
                <NavLink to="/" end className={({ isActive }) => isActive ? "active" : ""}>
                  Home
                </NavLink>
              </li>
              <li>
                <NavLink to="/test" className={({ isActive }) => isActive ? "active" : ""}>
                  Practice
                </NavLink>
              </li>
              <li>
                <NavLink to="/results" className={({ isActive }) => isActive ? "active" : ""}>
                  My Results
                </NavLink>
              </li>
            </>
          )}

          {user.role === "admin" && (
            <>
              <li>
                <NavLink to="/admin" className={({ isActive }) => isActive ? "active" : ""}>
                  Dashboard
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/questions" className={({ isActive }) => isActive ? "active" : ""}>
                  Questions
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/submissions" className={({ isActive }) => isActive ? "active" : ""}>
                  Submissions
                </NavLink>
              </li>
            </>
          )}
        </ul>
      )}

      <div className="navbar-user">
        {user ? (
          <>
            <div style={{ fontSize: "0.8rem", color: "var(--text-2)", display: "flex", flexDirection: "column", alignItems: "flex-end", lineHeight: 1.3 }}>
              <span style={{ color: "var(--text-1)", fontWeight: 600, fontSize: "0.82rem" }}>{user.name}</span>
              <span className={user.role === "admin" ? "badge badge-warn" : "badge badge-info"} style={{ fontSize: "0.62rem", padding: "0.1rem 0.4rem" }}>
                {user.role}
              </span>
            </div>
            <div className="navbar-avatar">{initials}</div>
            <button
              onClick={logout}
              className="btn btn-ghost btn-sm"
              style={{ padding: "0.35rem 0.75rem", fontSize: "0.78rem" }}
            >
              Sign out
            </button>
          </>
        ) : (
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <NavLink to="/login"    className="btn btn-ghost btn-sm">Sign in</NavLink>
            <NavLink to="/register" className="btn btn-primary btn-sm">Register</NavLink>
          </div>
        )}
      </div>
    </nav>
  );
}

/* ─── App ─────────────────────────────────────────────── */
export default function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        {/* Public */}
        <Route path="/login"    element={<GuestOnly><LoginPage /></GuestOnly>} />
        <Route path="/register" element={<GuestOnly><RegisterPage /></GuestOnly>} />

        {/* Student */}
        <Route path="/"              element={<RequireAuth><LandingPage /></RequireAuth>} />
        <Route path="/test"          element={<RequireAuth><TestPage /></RequireAuth>} />
        <Route path="/instant-test"  element={<RequireAuth><InstantTest /></RequireAuth>} />
        <Route path="/scheduled-test"element={<RequireAuth><ScheduledTest /></RequireAuth>} />
        <Route path="/results"       element={<RequireAuth><ResultsDashboard /></RequireAuth>} />

        {/* Admin only */}
        <Route path="/admin"             element={<RequireAdmin><AdminPanel tab="dashboard" /></RequireAdmin>} />
        <Route path="/admin/questions"   element={<RequireAdmin><AdminPanel tab="questions" /></RequireAdmin>} />
        <Route path="/admin/submissions" element={<RequireAdmin><AdminPanel tab="submissions" /></RequireAdmin>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
