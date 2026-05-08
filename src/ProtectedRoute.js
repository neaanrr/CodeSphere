import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

// Show spinner while token is being verified
function Loader() {
  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <span className="spin" style={{ width: 36, height: 36 }} />
    </div>
  );
}

// Any logged-in user
export function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  if (!user)   return <Navigate to="/login" replace />;
  return children;
}

// Admin only
export function RequireAdmin({ children }) {
  const { user, loading } = useAuth();
  if (loading)             return <Loader />;
  if (!user)               return <Navigate to="/login" replace />;
  if (user.role !== "admin") return <Navigate to="/" replace />;
  return children;
}

// Redirect already-logged-in users away from login/register
export function GuestOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  if (user)    return <Navigate to={user.role === "admin" ? "/admin" : "/"} replace />;
  return children;
}
