import React, { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");
    setErr("");
    setLoading(true);

    try {
      const res = await api.post("accounts/forgot-password/", { email });
      setMsg(res.data.message || "If this email exists, a reset link has been sent.");
      setEmail("");
    } catch (error) {
      setErr("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 420, margin: "60px auto", padding: 20 }}>
      <h2>Forgot Password</h2>
      <p style={{ marginTop: 8, color: "#555" }}>
        Enter your email and we’ll send a reset link.
      </p>

      <form onSubmit={submit} style={{ marginTop: 16 }}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          required
          onChange={(e) => setEmail(e.target.value)}
          style={{ width: "100%", padding: 10, marginBottom: 10 }}
        />

        <button
          type="submit"
          disabled={loading}
          style={{ width: "100%", padding: 10, cursor: "pointer" }}
        >
          {loading ? "Sending..." : "Send Reset Link"}
        </button>
      </form>

      {msg && <p style={{ color: "green", marginTop: 12 }}>{msg}</p>}
      {err && <p style={{ color: "red", marginTop: 12 }}>{err}</p>}

      <p style={{ marginTop: 14 }}>
        <Link to="/login">Back to Login</Link>
      </p>
    </div>
  );
}
