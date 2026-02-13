import React, { useEffect, useState, useContext, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { Context } from "../components/SearchContext";
import api from "../api/axios";
import { AiOutlineHeart, AiFillHeart } from "react-icons/ai";
import { toast } from "react-toastify";

function SignatureCollections() {
  const navigate = useNavigate();
  const { search } = useContext(Context);

  const [products, setProducts] = useState([]);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [cartIds, setCartIds] = useState(new Set());
  const [loadingBtn, setLoadingBtn] = useState(null);

  const isLoggedIn = !!localStorage.getItem("access");

  const fixImageUrl = (url) => {
    if (!url) return "https://via.placeholder.com/600x600?text=No+Image";
    return url.startsWith("http") ? url : `http://127.0.0.1:8000${url}`;
  };

  /* ================= FETCH PRODUCTS ================= */
  useEffect(() => {
    api
      .get("products/")
      .then((res) => {
        const filtered = (res.data || []).filter(
          (p) =>
            (p.category_name || "")
              .toLowerCase()
              .trim() === "signature collections"
        );
        setProducts(filtered);
      })
      .catch(() => toast.error("Failed to load Signature Collections products"));
  }, []);

  /* ================= LOAD WISHLIST ================= */
  const loadWishlist = async () => {
    if (!isLoggedIn) {
      setWishlistIds([]);
      return;
    }

    try {
      const res = await api.get("wishlist/");
      setWishlistIds((res.data.products || []).map((p) => p.id));
    } catch {
      setWishlistIds([]);
    }
  };

  useEffect(() => {
    loadWishlist();
    const handler = () => loadWishlist();
    window.addEventListener("wishlistUpdated", handler);
    return () => window.removeEventListener("wishlistUpdated", handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn]);

  /* ================= LOAD CART IDS ================= */
  const loadCartIds = async () => {
    if (!isLoggedIn) {
      setCartIds(new Set());
      return;
    }

    try {
      const res = await api.get("cart/cart/");
      const ids = new Set((res.data.items || []).map((i) => i.product));
      setCartIds(ids);
    } catch {
      setCartIds(new Set());
    }
  };

  useEffect(() => {
    loadCartIds();
    const handler = () => loadCartIds();
    window.addEventListener("cartUpdated", handler);
    return () => window.removeEventListener("cartUpdated", handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn]);

  /* ================= TOGGLE WISHLIST ================= */
  const toggleWishlist = async (e, product) => {
    e.stopPropagation();

    if (!isLoggedIn) {
      toast.warning("Please login to use wishlist");
      navigate("/login");
      return;
    }

    const isIn = wishlistIds.includes(product.id);

    setWishlistIds((prev) =>
      isIn ? prev.filter((id) => id !== product.id) : [...prev, product.id]
    );

    try {
      if (isIn) {
        await api.delete("wishlist/", { data: { product: product.id } });
        toast.info("Removed from wishlist");
      } else {
        await api.post("wishlist/", { product: product.id });
        toast.success("Added to wishlist ❤️");
      }

      window.dispatchEvent(new Event("wishlistUpdated"));
    } catch {
      toast.error("Wishlist action failed");
      loadWishlist();
    }
  };

  /* ================= ADD TO CART / GO TO CART ================= */
  const handleCartClick = async (product, e) => {
    e.stopPropagation();

    if (!isLoggedIn) {
      toast.warning("Please login first");
      navigate("/login");
      return;
    }

    if (cartIds.has(product.id)) {
      navigate("/cart");
      return;
    }

    setLoadingBtn(product.id);

    try {
      await api.post("cart/cart/", { product: product.id, quantity: 1 });
      setCartIds((prev) => new Set(prev).add(product.id));
      toast.success(`${product.title} added to cart 🛒`);
      window.dispatchEvent(new Event("cartUpdated"));
    } catch {
      toast.error("Failed to add to cart");
      loadCartIds();
    } finally {
      setLoadingBtn(null);
    }
  };

  /* ================= BUY NOW ================= */
  const handleBuyNow = (e, product) => {
    e.stopPropagation();

    if (!isLoggedIn) {
      toast.warning("Please login first");
      navigate("/login");
      return;
    }

    navigate("/checkout", {
      state: { product, quantity: 1 },
    });
  };

  /* ================= SEARCH FILTER ================= */
  const visibleProducts = useMemo(() => {
    return products.filter((p) =>
      search.trim()
        ? (p.title || "").toLowerCase().includes(search.toLowerCase())
        : true
    );
  }, [products, search]);

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#f3f3f3] px-6 py-16">
        <div className="mx-auto max-w-[1200px]">
          {/* Header */}
          <div className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.4em] text-black/40">
                Veloura
              </p>
              <h1 className="mt-3 text-3xl font-semibold text-black">
                Signature Collections
              </h1>
              <p className="mt-3 text-sm text-black/55">
                Iconic fragrances crafted for everyday elegance.
              </p>
            </div>

            <div className="text-sm text-black/60">
              {visibleProducts.length}{" "}
              {visibleProducts.length === 1 ? "item" : "items"}
            </div>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visibleProducts.map((product) => (
              <div
                key={product.id}
                className="group cursor-pointer overflow-hidden border border-black/10 bg-white shadow-[0_10px_30px_rgba(0,0,0,0.05)] transition hover:shadow-[0_15px_40px_rgba(0,0,0,0.08)]"
                onClick={() => navigate(`/productdetails/${product.id}`)}
              >
                {/* Image */}
                <div className="relative aspect-square bg-black/5">
                  <img
                    src={fixImageUrl(product.image)}
                    alt={product.title}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    onError={(e) => {
                      e.currentTarget.src =
                        "https://via.placeholder.com/600x600?text=No+Image";
                    }}
                  />

                  {/* Wishlist */}
                  <button
                    onClick={(e) => toggleWishlist(e, product)}
                    className="absolute right-4 top-4 bg-white/90 p-2 shadow hover:bg-white"
                    aria-label="Toggle wishlist"
                  >
                    {wishlistIds.includes(product.id) ? (
                      <AiFillHeart className="text-red-500 text-lg" />
                    ) : (
                      <AiOutlineHeart className="text-black/70 text-lg" />
                    )}
                  </button>
                </div>

                {/* Body */}
                <div className="flex flex-col p-6">
                  <h3 className="min-h-[40px] text-sm font-medium text-black/90">
                    {product.title}
                  </h3>

                  <p className="mt-2 text-base font-semibold text-black">
                    ₹{product.price}
                  </p>

                  <div className="mt-6 space-y-3">
                    {/* Cart */}
                    <button
                      onClick={(e) => handleCartClick(product, e)}
                      disabled={loadingBtn === product.id}
                      className="w-full border border-black/10 bg-white py-3 text-sm uppercase tracking-[0.3em] text-black transition hover:bg-black hover:text-white disabled:opacity-60"
                    >
                      {loadingBtn === product.id
                        ? "Adding..."
                        : cartIds.has(product.id)
                        ? "Go to Cart"
                        : "Add to Cart"}
                    </button>

                    {/* Buy Now */}
                    <button
                      onClick={(e) => handleBuyNow(e, product)}
                      className="w-full bg-black py-3 text-sm uppercase tracking-[0.3em] text-white hover:bg-black/90"
                    >
                      Buy Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Empty */}
          {visibleProducts.length === 0 && (
            <div className="mt-20 text-center text-sm text-black/50">
              No products found.
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default SignatureCollections;
