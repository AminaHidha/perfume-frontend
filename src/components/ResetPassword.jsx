import React, { useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import api from "../api/axios";

export default function ResetPassword() {
  const { uidb64, token } = useParams();
  const navigate = useNavigate();

  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");
    setErr("");

    if (newPassword.length < 6) {
      setErr("Password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirm) {
      setErr("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("accounts/reset-password/", {
        uidb64,
        token,
        new_password: newPassword,
      });

      setMsg(res.data.message || "Password reset successful. Redirecting to login...");
      setTimeout(() => navigate("/login"), 1200);
    } catch (error) {
      setErr("Reset link invalid/expired. Please request a new one.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 420, margin: "60px auto", padding: 20 }}>
      <h2>Reset Password</h2>

      <form onSubmit={submit} style={{ marginTop: 16 }}>
        <input
          type="password"
          placeholder="New password"
          value={newPassword}
          required
          onChange={(e) => setNewPassword(e.target.value)}
          style={{ width: "100%", padding: 10, marginBottom: 10 }}
        />
        <input
          type="password"
          placeholder="Confirm new password"
          value={confirm}
          required
          onChange={(e) => setConfirm(e.target.value)}
          style={{ width: "100%", padding: 10, marginBottom: 10 }}
        />

        <button
          type="submit"
          disabled={loading}
          style={{ width: "100%", padding: 10, cursor: "pointer" }}
        >
          {loading ? "Resetting..." : "Reset Password"}
        </button>
      </form>

      {msg && <p style={{ color: "green", marginTop: 12 }}>{msg}</p>}
      {err && <p style={{ color: "red", marginTop: 12 }}>{err}</p>}

      <p style={{ marginTop: 14 }}>
        <Link to="/forgot-password">Request new link</Link>
      </p>
    </div>
  );
}
