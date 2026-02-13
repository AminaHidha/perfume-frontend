// src/admin/Admin.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Admin.css";
import api from "../api/axios"; // ✅ use your axios instance
import { Bar, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { toast } from "react-toastify";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

function Admin() {
  const navigate = useNavigate();

  const [activePage, setActivePage] = useState("dashboard");

  // Dashboard stats from backend
  const [dash, setDash] = useState(null);

  // Data
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);

  // Loading
  const [loading, setLoading] = useState(true);

  // Search
  const [productSearch, setProductSearch] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [orderSearch, setOrderSearch] = useState("");

  // Prevent duplicate API calls in React StrictMode (DEV)
  const fetchedOnce = useRef(false);

  const chartWrapperStyle = {
    width: "100%",
    backgroundColor: "#ffffff",
    padding: "20px",
    borderRadius: "12px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
    marginTop: "30px",
  };

  // -------------------------
  // Endpoints (match backend)
  // -------------------------
  const ENDPOINTS = useMemo(
    () => ({
      dashboard: "admin/dashboard/",
      users: "admin/users/",
      toggleActive: (id) => `admin/users/${id}/toggle-active/`,
      orders: "admin/orders/",
      updateOrderStatus: (id) => `admin/orders/${id}/status/`,

      // ✅ products app
      // If your products endpoint is NOT /api/products/, change this line only.
      products: "products/",
      deleteProduct: (id) => `products/${id}/`,
    }),
    []
  );

  // -------------------------
  // Load all admin data
  // -------------------------
  const loadAll = async () => {
    setLoading(true);
    try {
      // ✅ run in parallel
      const [dashRes, usersRes, ordersRes, productsRes] = await Promise.all([
        api.get(ENDPOINTS.dashboard),
        api.get(ENDPOINTS.users),
        api.get(ENDPOINTS.orders),
        api.get(ENDPOINTS.products),
      ]);

      setDash(dashRes.data);
      setUsers(Array.isArray(usersRes.data) ? usersRes.data : []);
      setOrders(Array.isArray(ordersRes.data) ? ordersRes.data : []);
      setProducts(Array.isArray(productsRes.data) ? productsRes.data : []);

    } catch (err) {
      console.error("Admin load error:", err?.response?.status, err?.response?.data);
      toast.error("Failed to load admin data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (fetchedOnce.current) return;
    fetchedOnce.current = true;
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // -------------------------
  // Product delete
  // -------------------------
  const handleDeleteProduct = async (productId) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;

    try {
      await api.delete(ENDPOINTS.deleteProduct(productId));
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      toast.success("Product deleted successfully!");
    } catch (err) {
      console.error("Delete product error:", err?.response?.status, err?.response?.data);
      toast.error("Failed to delete product");
    }
  };

  // -------------------------
  // Toggle user active (block/unblock)
  // -------------------------
  const handleToggleActive = async (userId) => {
    try {
      const res = await api.patch(ENDPOINTS.toggleActive(userId));
      const isActive = res.data?.is_active;

      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, is_active: isActive } : u))
      );

      toast.success(isActive ? "User unblocked ✅" : "User blocked 🚫");
    } catch (err) {
      console.error("Toggle user error:", err?.response?.status, err?.response?.data);
      toast.error(err?.response?.data?.error || "Failed to update user");
    }
  };

  // -------------------------
  // Update order status
  // -------------------------
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await api.patch(ENDPOINTS.updateOrderStatus(orderId), {
        status: newStatus,
      });

      // backend returns updated order (AdminOrderListSerializer)
      setOrders((prev) => prev.map((o) => (o.id === orderId ? res.data : o)));

      toast.success("Order status updated ✅");
    } catch (err) {
      console.error("Update status error:", err?.response?.status, err?.response?.data);
      toast.error(err?.response?.data?.error || "Failed to update order status");
    }
  };

  // -------------------------
  // Helpers
  // -------------------------
  const formatDate = (iso) => {
    if (!iso) return "—";
    try {
      return new Date(iso).toLocaleString();
    } catch {
      return "—";
    }
  };

  const statusColor = (s) => {
    switch (s) {
      case "pending":
        return "orange";
      case "paid":
        return "blue";
      case "shipped":
        return "purple";
      case "delivered":
        return "green";
      case "cancelled":
        return "red";
      default:
        return "#333";
    }
  };

  // -------------------------
  // Charts (based on real orders)
  // -------------------------
  const monthNames = useMemo(
    () => ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    []
  );

  const ordersPerMonth = useMemo(() => {
    const arr = new Array(12).fill(0);
    orders.forEach((o) => {
      if (o.created_at) {
        const m = new Date(o.created_at).getMonth();
        arr[m] += 1;
      }
    });
    return arr;
  }, [orders]);

  const barData = useMemo(
    () => ({
      labels: monthNames,
      datasets: [
        {
          label: "Orders per Month",
          data: ordersPerMonth,
          borderRadius: 6,
        },
      ],
    }),
    [monthNames, ordersPerMonth]
  );

  const barOptions = useMemo(
    () => ({
      responsive: true,
      plugins: {
        legend: { display: true, position: "top" },
        title: { display: true, text: "Monthly Orders Overview" },
      },
      scales: { y: { beginAtZero: true } },
    }),
    []
  );

  const doughnutData = useMemo(() => {
    const categoryCounts = {};
    products.forEach((p) => {
      const cat = p.category || "unknown";
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });

    return {
      labels: Object.keys(categoryCounts),
      datasets: [
        {
          label: "Category Distribution",
          data: Object.values(categoryCounts),
          hoverOffset: 4,
        },
      ],
    };
  }, [products]);

  // -------------------------
  // Filters
  // -------------------------
  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) => (p.category || "").toLowerCase().includes(q));
  }, [products, productSearch]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) => {
      return (
        (u.username || "").toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q)
      );
    });
  }, [users, userSearch]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    if (!q) return orders;

    return orders.filter((o) => {
      const uname = (o.user_username || "").toLowerCase();
      const email = (o.user_email || "").toLowerCase();
      const status = (o.status || "").toLowerCase();
      return uname.includes(q) || email.includes(q) || status.includes(q) || String(o.id).includes(q);
    });
  }, [orders, orderSearch]);

  // -------------------------
  // Logout (use your tokens)
  // -------------------------
  const logout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  // -------------------------
  // Render Pages
  // -------------------------
  const renderPage = () => {
    if (loading) return <p>Loading admin data...</p>;

    switch (activePage) {
      case "dashboard":
        return (
          <div className="dashboard">
            <div className="stat-card">📦 Orders: {dash?.total_orders ?? 0}</div>
            <div className="stat-card">🌸 Products: {products.length}</div>
            <div className="stat-card">👤 Users: {dash?.total_users ?? 0}</div>

            <div style={chartWrapperStyle}>
              <Bar data={barData} options={barOptions} height={100} />
            </div>

            <div style={{ width: "30%", marginTop: "20px", textAlign: "center" }}>
              <Doughnut data={doughnutData} height={100} />
            </div>
          </div>
        );

      case "products":
        return (
          <div>
            <div className="products-header">
              <h2>🌸 Manage Products</h2>
              <button
                className="add-product-btn"
                onClick={() => navigate("/admin/add-product")}
              >
                + Add Product
              </button>
            </div>

            <input
              type="text"
              placeholder="Search by category..."
              value={productSearch}
              className="search-bar"
              onChange={(e) => setProductSearch(e.target.value)}
            />

            <ul>
              {filteredProducts.map((p) => (
                <li key={p.id}>
                  <img
                    src={
                      p.image?.startsWith("http")
                        ? p.image
                        : `http://127.0.0.1:8000${p.image}`
                    }
                    alt={p.title || p.name || "Product"}
                  />
                  {(p.title || p.name) ?? "—"} - ₹{p.price}
                  <div>
                    <button onClick={() => navigate(`/admin/edit-product/${p.id}`)}>
                      Edit
                    </button>
                    <button onClick={() => handleDeleteProduct(p.id)}>Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        );

      case "orders":
        return (
          <div>
            <h2>📦 Manage Orders</h2>

            <input
              type="text"
              placeholder="Search by order id / username / email / status..."
              value={orderSearch}
              className="search-bar"
              onChange={(e) => setOrderSearch(e.target.value)}
            />

            <div className="orders-container">
              {filteredOrders.length === 0 ? (
                <p className="no-orders">No orders found</p>
              ) : (
                filteredOrders.map((o) => (
                  <div key={o.id} className="user-card">
                    <div className="user-header">
                      <h3>Order #{o.id}</h3>
                      <span
                        className="user-status active"
                        style={{ color: statusColor(o.status) }}
                      >
                        {o.status}
                      </span>
                    </div>

                    <p className="user-email">
                      <strong>User:</strong> {o.user_username} ({o.user_email})
                    </p>

                    <p className="order-count">
                      <strong>Date:</strong> {formatDate(o.created_at)}
                    </p>

                    <p className="order-count">
                      <strong>Total:</strong> ₹{o.final_amount ?? o.total_price ?? "—"}
                    </p>

                    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                      <label style={{ fontWeight: 600 }}>Update Status:</label>
                      <select
                        value={o.status}
                        onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value)}
                        style={{ padding: 8, borderRadius: 6 }}
                        disabled={o.status === "delivered" || o.status === "cancelled"}
                      >
                        <option value="pending">pending</option>
                        <option value="paid">paid</option>
                        <option value="shipped">shipped</option>
                        <option value="delivered">delivered</option>
                        <option value="cancelled">cancelled</option>
                      </select>
                    </div>

                    <div style={{ marginTop: 10 }}>
                      <strong>Items:</strong>
                      <ul className="order-list">
                        {(o.items || []).map((it) => (
                          <li key={it.id} className="order-item">
                            <span>
                              {it.product_title} × {it.quantity}
                            </span>
                            <span style={{ fontWeight: 700 }}>₹{it.price}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );

      case "users":
        return (
          <div>
            <h2>👤 Manage Users</h2>

            <input
              type="text"
              placeholder="Search by username or email..."
              value={userSearch}
              className="search-bar"
              onChange={(e) => setUserSearch(e.target.value)}
            />

            <ul>
              {filteredUsers.map((u) => (
                <li key={u.id}>
                  {u.username} - {u.email}
                  <button
                    onClick={() => handleToggleActive(u.id)}
                    style={{
                      backgroundColor: u.is_active ? "#f44336" : "#4CAF50",
                      color: "#fff",
                      marginLeft: "10px",
                      padding: "5px 10px",
                      borderRadius: "6px",
                      border: "none",
                      cursor: "pointer",
                    }}
                  >
                    {u.is_active ? "Block" : "Unblock"}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        );

      default:
        return <h2>Welcome to Admin Panel</h2>;
    }
  };

  return (
    <div className="admin-container">
      <aside className="sidebar">
        <h1 className="logo">Florae Admin</h1>
        <ul>
          <li onClick={() => setActivePage("dashboard")}>📊 Dashboard</li>
          <li onClick={() => setActivePage("products")}>🌸 Products</li>
          <li onClick={() => setActivePage("orders")}>📦 Orders</li>
          <li onClick={() => setActivePage("users")}>👤 Users</li>
        </ul>
      </aside>

      <main className="main-content">
        <header className="admin-header">
          <h2>Admin Panel</h2>
          <button onClick={logout}>Logout</button>
        </header>

        <section className="page-content">{renderPage()}</section>
      </main>
    </div>
  );
}

export default Admin;
