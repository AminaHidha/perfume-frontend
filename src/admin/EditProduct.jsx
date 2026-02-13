import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./Admin.css";
import { toast } from "react-toastify";
import api from "../api/axios";

function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // backend-friendly fields
  const [values, setValues] = useState({
    title: "",
    description: "",
    price: "",
    stock: "",
    category: "",
  });

  // image handling
  const [existingImage, setExistingImage] = useState(""); // string url/path from backend
  const [imageFile, setImageFile] = useState(null); // File object
  const [previewUrl, setPreviewUrl] = useState("");

  const fixImageUrl = (url) => {
    if (!url) return "";
    if (typeof url === "string" && url.startsWith("http")) return url;
    return `http://127.0.0.1:8000${url}`;
  };

  // Load product
  useEffect(() => {
    const loadProduct = async () => {
      setLoading(true);
      try {
        const res = await api.get(`products/${id}/`);
        const p = res.data;

        const categoryValue =
          typeof p.category === "string"
            ? p.category
            : p.category?.name || p.category?.title || p.category?.id || p.category || "";

        setValues({
          title: p.title ?? p.name ?? "",
          description: p.description ?? "",
          price: p.price ?? "",
          stock: p.stock ?? "",
          category: categoryValue,
        });

        setExistingImage(p.image ?? "");
        setPreviewUrl(fixImageUrl(p.image ?? ""));
      } catch (err) {
        console.error("EditProduct load error:", err?.response?.status, err?.response?.data);

        if (err?.response?.status === 401) {
          toast.warning("Session expired. Please login again.");
          localStorage.clear();
          window.location.href = "/login";
          return;
        }

        toast.error("Failed to load product");
        navigate("/admin", { replace: true });
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [id, navigate]);

  const handleChange = (e) => {
    setValues((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const validate = () => {
    const title = String(values.title || "").trim();
    const description = String(values.description || "").trim();
    const category = String(values.category || "").trim();
    const price = Number(values.price);
    const stock = Number(values.stock);

    if (!title) return "Title is required";
    if (!description) return "Description is required";
    if (!category) return "Category is required";
    if (!Number.isFinite(price) || price <= 0) return "Valid price is required";
    if (!Number.isFinite(stock) || stock < 0) return "Valid stock is required";

    return null;
  };

  // Submit update (multipart)
  const handleSubmit = async () => {
    const err = validate();
    if (err) {
      toast.error(err);
      return;
    }

    setSaving(true);

    try {
      const form = new FormData();
      form.append("title", values.title);
      form.append("description", values.description);
      form.append("price", values.price);
      form.append("stock", values.stock);
      form.append("category", values.category);

      // ✅ only send image if user selected a new file
      if (imageFile) {
        form.append("image", imageFile);
      }

      // ✅ Use PATCH to avoid needing every backend-required field in PUT
      await api.patch(`products/${id}/`, form, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("Product updated successfully ✅");
      navigate("/admin", { replace: true });
    } catch (err2) {
      console.error("EditProduct update error:", err2?.response?.status, err2?.response?.data);

      if (err2?.response?.status === 401) {
        toast.warning("Session expired. Please login again.");
        localStorage.clear();
        window.location.href = "/login";
        return;
      }

      // show backend errors nicely
      const data = err2?.response?.data;
      if (data && typeof data === "object") {
        const msg = Object.entries(data)
          .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : String(v)}`)
          .join(" | ");
        toast.error(msg);
      } else {
        toast.error("Failed to update product");
      }
    } finally {
      setSaving(false);
    }
  };

  const onLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  if (loading) return <p style={{ padding: 20 }}>Loading product...</p>;

  return (
    <div className="admin-container">
      <aside className="sidebar">
        <h1 className="logo">Florae Admin</h1>
        <ul>
          <li onClick={() => navigate("/admin")}>📊 Dashboard</li>
        </ul>
      </aside>

      <main className="main-content">
        <header className="admin-header">
          <h2>Edit Product</h2>
          <button onClick={onLogout}>Logout</button>
        </header>

        <section className="page-content">
          <div className="edit-product-container">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Preview"
                className="image-preview"
                onError={(e) => {
                  e.currentTarget.src = "https://via.placeholder.com/200?text=No+Image";
                }}
              />
            ) : null}

            <label>Title</label>
            <input
              name="title"
              placeholder="Title"
              value={values.title}
              onChange={handleChange}
            />

            <label>Description</label>
            <textarea
              name="description"
              placeholder="Description"
              rows={4}
              value={values.description}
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
              value={String(values.category ?? "")}
              onChange={handleChange}
            />

            <label>Update Image (Upload)</label>
            <input type="file" accept="image/*" onChange={handleFileChange} />

            <div className="edit-product-buttons" style={{ marginTop: "15px" }}>
              <button onClick={handleSubmit} disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </button>

              <button
                onClick={() => navigate("/admin")}
                disabled={saving}
                style={{ marginLeft: "10px", backgroundColor: "#ccc", color: "#000" }}
              >
                Cancel
              </button>
            </div>

            {!imageFile && existingImage ? (
              <p style={{ marginTop: 10, fontSize: 12, opacity: 0.8 }}>
                Keeping existing image.
              </p>
            ) : null}
          </div>
        </section>
      </main>
    </div>
  );
}

export default EditProduct;
