import React, { useEffect, useState } from "react";
import api from "../api/axios";
import styles from "./ProfileView.module.css";
import Navbar from "./Navbar";

const ProfileView = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      // GET /api/accounts/profile/
      const res = await api.get("accounts/profile/");
      setProfile(res.data);
    } catch (err) {
      console.error("Profile fetch error:", err);
      setError("Failed to load profile. Please login again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleRefresh = () => {
    fetchProfile();
  };

  // Loading state
  if (loading) {
    return <div className={styles.loading}>Loading profile...</div>;
  }

  // Error state
  if (error) {
    return <div className={styles.error}>{error}</div>;
  }

  // Empty state
  if (!profile) {
    return <div className={styles.empty}>No profile data found.</div>;
  }

  return (
    <>
    <Navbar/>
    <div className={styles.container}>
      <div className={styles.card}>
        <h2 className={styles.title}>My Profile</h2>

        <div className={styles.row}>
          <span className={styles.label}>Username</span>
          <span className={styles.value}>{profile.username}</span>
        </div>

        <div className={styles.row}>
          <span className={styles.label}>Email</span>
          <span className={styles.value}>{profile.email}</span>
        </div>

        {"phone" in profile && (
          <div className={styles.row}>
            <span className={styles.label}>Phone</span>
            <span className={styles.value}>
              {profile.phone || "Not set"}
            </span>
          </div>
        )}

        <div className={styles.row}>
          <span className={styles.label}>Role</span>
          <span className={styles.value}>{profile.role}</span>
        </div>

        <div className={styles.row}>
          <span className={styles.label}>Status</span>
          <span className={styles.value}>{profile.status}</span>
        </div>

        <div className={styles.row}>
          <span className={styles.label}>Active</span>
          <span className={styles.value}>
            {profile.is_active ? "Yes" : "No"}
          </span>
        </div>

        <div className={styles.row}>
          <span className={styles.label}>Joined</span>
          <span className={styles.value}>
            {profile.date_joined
              ? new Date(profile.date_joined).toLocaleString()
              : "N/A"}
          </span>
        </div>

        <div className={styles.actions}>
          <button className={styles.button} onClick={handleRefresh}>
            Refresh Profile
          </button>
        </div>
      </div>
    </div>
    </>
  );
};

export default ProfileView;
