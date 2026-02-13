import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./Admin.css";
import { toast } from "react-toastify";
import api from "../api/axios";

function UpdateStatus() {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const statusOptions = useMemo(
    () => [
      { value: "pending", label: "Pending" },
      { value: "paid", label: "Paid" },
      { value: "shipped", label: "Shipped" },
      { value: "delivered", label: "Delivered" },
      { value: "cancelled", label: "Cancelled" },
    ],
    []
  );

  const onLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  // Load order detail (by fetching admin orders list and finding the one we need)
  useEffect(() => {
    const loadOrder = async () => {
      setLoading(true);
      try {
        const res = await api.get("admin/orders/");
        const found = (res.data || []).find((o) => String(o.id) === String(orderId));

        if (!found) {
          toast.error("Order not found");
          navigate("/admin", { replace: true });
          return;
        }

        setOrder(found);
        setStatus(found.status || "pending");
      } catch (err) {
        console.error("UpdateStatus load error:", err?.response?.status, err?.response?.data);

        if (err?.response?.status === 401) {
          toast.warning("Session expired. Please login again.");
          localStorage.clear();
          window.location.href = "/login";
          return;
        }

        toast.error("Failed to load order");
        navigate("/admin", { replace: true });
      } finally {
        setLoading(false);
      }
    };

    loadOrder();
  }, [orderId, navigate]);

  const handleUpdate = async () => {
    if (!order) return;

    // backend safety: cannot update delivered/cancelled orders
    if (order.status === "delivered" || order.status === "cancelled") {
      toast.error(`Cannot change status of a ${order.status} order.`);
      return;
    }

    setSaving(true);
    try {
      const res = await api.patch(`admin/orders/${order.id}/status/`, { status });

      toast.success("Order status updated ✅");
      setOrder(res.data); // backend returns updated order
      navigate("/admin", { replace: true });
    } catch (err) {
      console.error("UpdateStatus update error:", err?.response?.status, err?.response?.data);

      if (err?.response?.status === 401) {
        toast.warning("Session expired. Please login again.");
        localStorage.clear();
        window.location.href = "/login";
        return;
      }

      const data = err?.response?.data;
      if (data && typeof data === "object") {
        const msg = Object.entries(data)
          .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : String(v)}`)
          .join(" | ");
        toast.error(msg);
      } else {
        toast.error("Failed to update status");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p style={{ padding: 20 }}>Loading order...</p>;
  if (!order) return null;

  return (
    <div className="admin-container">
      <aside className="sidebar">
        <h1 className="logo">Florae Admin</h1>
        <ul>
          <li onClick={() => navigate("/admin")}>📊 Dashboard</li>
          <li onClick={() => navigate("/admin")}>🌸 Products</li>
          <li onClick={() => navigate("/admin")}>📦 Orders</li>
          <li onClick={() => navigate("/admin")}>👤 Users</li>
        </ul>
      </aside>

      <main className="main-content">
        <header className="admin-header">
          <h2>Update Order</h2>
          <button onClick={onLogout}>Logout</button>
        </header>

        <section className="page-content">
          <div className="edit-product-container">
            <h2>Update Order Status</h2>

            <p><strong>Order ID:</strong> #{order.id}</p>
            <p><strong>Date:</strong> {order.created_at ? new Date(order.created_at).toLocaleString() : "—"}</p>

            <p>
              <strong>Customer:</strong>{" "}
              {order.user_username || "—"} ({order.user_email || "—"})
            </p>

            <p>
              <strong>Total:</strong>{" "}
              ₹{order.final_amount ?? order.total_price ?? "—"}
            </p>

            <label>Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              style={{ padding: "10px", borderRadius: "6px" }}
              disabled={saving || order.status === "delivered" || order.status === "cancelled"}
            >
              {statusOptions.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>

            <div style={{ marginTop: "15px", display: "flex", gap: "10px" }}>
              <button onClick={handleUpdate} disabled={saving}>
                {saving ? "Saving..." : "Save Status"}
              </button>

              <button
                style={{ backgroundColor: "#ccc", color: "#000" }}
                onClick={() => navigate("/admin")}
                disabled={saving}
              >
                Cancel
              </button>
            </div>

            {(order.status === "delivered" || order.status === "cancelled") && (
              <p style={{ marginTop: 10, fontSize: 12, opacity: 0.8 }}>
                This order is <b>{order.status}</b>, so status cannot be changed.
              </p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default UpdateStatus;
