import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Admin.css";
import { toast } from "react-toastify";
import api from "../api/axios"; // ✅ your axios instance with token + refresh

function AddProduct() {
  const navigate = useNavigate();

  const [saving, setSaving] = useState(false);

  // ✅ Use same field names as your backend product serializer (title is important)
  const [values, setValues] = useState({
    title: "",
    price: "",
    stock: "",
    category: "",
    image: "", // if your backend expects ImageField upload, tell me - I'll update to FormData
  });

  const handleChange = (e) => {
    setValues((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const validate = () => {
    if (!values.title.trim()) return "Title is required";
    if (!values.price) return "Price is required";
    if (Number(values.price) <= 0) return "Price must be greater than 0";
    if (!values.stock) return "Stock is required";
    if (Number(values.stock) < 0) return "Stock cannot be negative";
    if (!values.category.trim()) return "Category is required";
    return null;
  };

  const handleSubmit = async () => {
    const err = validate();
    if (err) {
      toast.error(err);
      return;
    }

    setSaving(true);
    try {
      // ✅ CHANGE ONLY THIS if your create endpoint is different
      // Example alternatives:
      // await api.post("products/", values);
      // await api.post("products/create/", values);
      const res = await api.post("products/create/", {
        title: values.title,
        price: values.price,
        stock: values.stock,
        category: values.category,
        image: values.image,
      });

      toast.success("Product added successfully ✅");
      navigate("/admin", { replace: true });
      return res.data;
    } catch (error) {
      console.error("Add product error:", error?.response?.status, error?.response?.data);

      const msg =
        error?.response?.data?.detail ||
        error?.response?.data?.error ||
        "Failed to add product. Try again.";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => navigate("/admin");

  const onLogout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("role");
    localStorage.removeItem("user");
    localStorage.removeItem("isLogged");
    window.location.href = "/login";
  };

  return (
    <div className="admin-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <h1 className="logo">Florae Admin</h1>
        <ul>
          <li onClick={() => navigate("/admin")}>📊 Dashboard</li>
        </ul>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="admin-header">
          <h2>Add New Product</h2>
          <button onClick={onLogout}>Logout</button>
        </header>

        {/* Add Product Form */}
        <section className="page-content">
          <div className="edit-product-container">
            {values.image && (
              <img src={values.image} alt="Preview" className="image-preview" />
            )}

            <label>Title</label>
            <input
              name="title"
              placeholder="Product title"
              value={values.title}
              onChange={handleChange}
            />

            <label>Price</label>
            <input
              name="price"
              type="number"
              placeholder="Price"
              value={values.price}
              onChange={handleChange}
            />

            <label>Stock</label>
            <input
              name="stock"
              type="number"
              placeholder="Stock"
              value={values.stock}
              onChange={handleChange}
            />

            <label>Category</label>
            <input
              name="category"
              placeholder="Category"
              value={values.category}
              onChange={handleChange}
            />

            <label>Image URL</label>
            <input
              name="image"
              placeholder="Image URL"
              value={values.image}
              onChange={handleChange}
            />

            <div className="edit-product-buttons" style={{ marginTop: "15px" }}>
              <button onClick={handleSubmit} disabled={saving}>
                {saving ? "Adding..." : "Add Product"}
              </button>

              <button
                onClick={handleCancel}
                disabled={saving}
                style={{ marginLeft: "10px", backgroundColor: "#ccc", color: "#000" }}
              >
                Cancel
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default AddProduct;
