import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./Block.css";
import { toast } from "react-toastify";
import api from "../api/axios";

function Block() {
  const { id } = useParams(); // user id from route
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);

  const onLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  // ✅ Fetch user details from Django admin endpoint
  useEffect(() => {
    const loadUser = async () => {
      setLoading(true);
      try {
        const res = await api.get(`admin/users/${id}/`);
        setUser(res.data);
      } catch (err) {
        console.error("Admin user fetch error:", err?.response?.status, err?.response?.data);

        if (err?.response?.status === 401) {
          toast.warning("Session expired. Please login again.");
          onLogout();
          return;
        }

        if (err?.response?.status === 403) {
          toast.error("Access denied (admin only).");
          navigate("/home", { replace: true });
          return;
        }

        toast.error("Failed to load user");
        navigate("/admin", { replace: true });
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [id, navigate]);

  // ✅ Toggle active/inactive using Django toggle endpoint
  const handleToggleActive = async () => {
    if (!user || toggling) return;

    setToggling(true);
    try {
      const res = await api.patch(`admin/users/${id}/toggle-active/`);

      // Update UI immediately
      setUser((prev) => ({
        ...prev,
        is_active: res.data.is_active,
      }));

      toast.success(res.data.is_active ? "User activated ✅" : "User disabled 🚫");

      // Optional: go back to admin after toggle
      navigate("/admin", { replace: true });
    } catch (err) {
      console.error("Toggle active error:", err?.response?.status, err?.response?.data);

      if (err?.response?.status === 401) {
        toast.warning("Session expired. Please login again.");
        onLogout();
        return;
      }

      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.detail ||
        "Failed to update user status";
      toast.error(msg);
    } finally {
      setToggling(false);
    }
  };

  if (loading) return <p style={{ padding: 20 }}>Loading user...</p>;
  if (!user) return null;

  return (
    <div className="block-container">
      <h2>👤 Manage User</h2>

      <p>
        <strong>Username:</strong> {user.username || "—"}
      </p>
      <p>
        <strong>Email:</strong> {user.email || "—"}
      </p>

      <p className="block-status">
        <strong>Status:</strong>{" "}
        {user.is_active ? "✅ Active" : "🚫 Disabled"}
      </p>

      <div className="block-buttons">
        <button
          className={`block-btn ${user.is_active ? "block" : "unblock"}`}
          onClick={handleToggleActive}
          disabled={toggling}
        >
          {toggling
            ? "Updating..."
            : user.is_active
            ? "Disable User"
            : "Activate User"}
        </button>

        <button
          className="block-btn cancel"
          onClick={() => navigate("/admin")}
          disabled={toggling}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

export default Block;
