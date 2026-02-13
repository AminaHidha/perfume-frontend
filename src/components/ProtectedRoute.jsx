import React from "react";
import { Navigate, useLocation } from "react-router-dom";

function ProtectedRoute({ children, allowedRoles = null }) {
  const location = useLocation();

  // Prefer token-based login check (since you store "access")
  const token = localStorage.getItem("access");
  const role = localStorage.getItem("role"); // "admin" or "user"

  // Not logged in -> go to login
  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // If route requires specific roles (admin pages)
  if (Array.isArray(allowedRoles) && !allowedRoles.includes(role)) {
    return <Navigate to="/home" replace />;
  }

  // If you used allowedRoles={true} for admin, support it too
  if (allowedRoles === true && role !== "admin") {
    return <Navigate to="/home" replace />;
  }

  return children;
}

export default ProtectedRoute;
