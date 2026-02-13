import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "./Navbar";
import api from "../api/axios";
import { toast } from "react-toastify";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  const isLoggedIn = !!localStorage.getItem("access");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const res = await api.get(`products/${id}/`);
        setDetail(res.data);
      } catch (err) {
        console.error("Error fetching product:", err);
        toast.error("Product not found");
        navigate("/home");
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id, navigate]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && navigate(-1);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate]);

  const handleAddToCart = async () => {
    if (!isLoggedIn) {
      toast.warning("Please login to add items to cart");
      navigate("/login");
      return;
    }

    try {
      await api.post("cart/cart/", { product: detail.id, quantity: 1 });
      toast.success("Product added to cart ✅");
      window.dispatchEvent(new Event("cartUpdated"));
    } catch (err) {
      console.error("Add to cart error:", err);
      toast.error("Failed to add to cart");
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="p-8 text-black/70">Loading...</div>
      </>
    );
  }

  if (!detail) return null;

  const imageUrl =
    detail.image && detail.image.startsWith("http")
      ? detail.image
      : detail.image
      ? `http://127.0.0.1:8000${detail.image}`
      : "";

  return (
    <>
      <Navbar />

      {/* Backdrop */}
      <div className="fixed inset-0 z-[60] bg-black/35">
        {/* outside click */}
        <button
          className="absolute inset-0 cursor-default"
          onClick={() => navigate(-1)}
          aria-label="Close modal overlay"
        />

        {/* Modal */}
        <div className="relative z-[61] mx-auto flex min-h-screen items-center justify-center px-4">
          <div
            className="w-full max-w-4xl bg-white shadow-2xl border border-black/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="grid grid-cols-1 md:grid-cols-2">
              {/* Image */}
              <div className="bg-white">
                <div className="aspect-[4/5] w-full">
                  <img
                    src={imageUrl}
                    alt={detail.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              {/* Details */}
              <div className="relative flex flex-col">
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="absolute right-5 top-5 text-black/50 hover:text-black"
                >
                  ✕
                </button>

                <div className="p-8">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-black/45">
                    {detail.category_name || "Signature Collection"}
                  </p>

                  <h2 className="mt-4 text-3xl uppercase tracking-[0.08em] text-black leading-tight">
                    {detail.title}
                  </h2>

                  <div className="mt-6 h-px w-full bg-black/10" />

                  <p className="mt-6 text-sm leading-relaxed text-black/60">
                    {detail.description ||
                      "A refined composition crafted to linger—minimal, modern, unmistakably yours."}
                  </p>

                  <p className="mt-7 text-2xl text-black tracking-wide">
                    ₹{detail.price}
                  </p>
                </div>

                <div className="mt-auto border-t border-black/10 p-8">
                  <button
                    onClick={handleAddToCart}
                    className="w-full bg-black py-3 text-xs uppercase tracking-[0.22em] text-white hover:bg-black/90"
                  >
                    Add to Collection
                  </button>

                  <p className="mt-4 text-center text-[11px] text-black/40">
                    Click outside or press <span className="text-black/60">ESC</span> to close
                  </p>
                </div>
              </div>
            </div>
            {/* end */}
          </div>
        </div>
      </div>
    </>
  );
}

export default ProductDetails;
