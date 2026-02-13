import React, { useEffect, useState, useContext } from "react";
import { Context } from "../components/SearchContext";
import { useNavigate } from "react-router-dom";
import { AiOutlineHeart, AiFillHeart } from "react-icons/ai";
import api from "../api/axios";
import { toast } from "react-toastify";

function Products() {
  const navigate = useNavigate();
  const { search } = useContext(Context);

  const [products, setProducts] = useState([]);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [cartIds, setCartIds] = useState(new Set());
  const [loadingCartBtn, setLoadingCartBtn] = useState(null);

  const isLoggedIn = !!localStorage.getItem("access");

  // Load Products
  useEffect(() => {
    api
      .get("products/")
      .then((res) => setProducts(res.data || []))
      .catch((error) => console.error("Error fetching products:", error));
  }, []);

  // Load Wishlist
  const loadWishlist = async () => {
    if (!isLoggedIn) {
      setWishlistIds([]);
      return;
    }
    try {
      const res = await api.get("wishlist/");
      const ids = (res.data.products || []).map((p) => p.id);
      setWishlistIds(ids);
    } catch (err) {
      console.error(
        "Wishlist fetch error:",
        err?.response?.status,
        err?.response?.data
      );
      if (err?.response?.status === 401) setWishlistIds([]);
    }
  };

  useEffect(() => {
    loadWishlist();
    const handler = () => loadWishlist();
    window.addEventListener("wishlistUpdated", handler);
    return () => window.removeEventListener("wishlistUpdated", handler);
  }, [isLoggedIn]);

  // Load Cart
  const loadCart = async () => {
    if (!isLoggedIn) {
      setCartIds(new Set());
      return;
    }
    try {
      const res = await api.get("cart/cart/");
      const items = res.data.items || [];
      const ids = new Set(
        items
          .map((item) => item.product ?? item.product_id)
          .filter((id) => id !== undefined && id !== null)
      );
      setCartIds(ids);
    } catch (err) {
      console.error("Cart fetch error:", err?.response?.status, err?.response?.data);
      setCartIds(new Set());
    }
  };

  useEffect(() => {
    loadCart();
    const handler = () => loadCart();
    window.addEventListener("cartUpdated", handler);
    return () => window.removeEventListener("cartUpdated", handler);
  }, [isLoggedIn]);

  // Wishlist toggle
  const toggleWishlist = async (e, product) => {
    e.stopPropagation();

    if (!isLoggedIn) {
      toast.warning("Please login to use wishlist");
      navigate("/login");
      return;
    }

    const isIn = wishlistIds.includes(product.id);

    // optimistic UI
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
    } catch (err) {
      console.error(
        "Wishlist toggle error:",
        err?.response?.status,
        err?.response?.data
      );
      toast.error("Wishlist action failed");

      // rollback
      setWishlistIds((prev) =>
        isIn ? [...prev, product.id] : prev.filter((id) => id !== product.id)
      );
    }
  };

  // Add to Cart -> Go to Cart
  const handleCartClick = async (product, e) => {
    e.stopPropagation();

    if (!isLoggedIn) {
      toast.warning("Please login to add items to cart");
      navigate("/login");
      return;
    }

    if (cartIds.has(product.id)) {
      navigate("/cart");
      return;
    }

    setLoadingCartBtn(product.id);

    try {
      await api.post("cart/cart/", { product: product.id, quantity: 1 });
      toast.success(`${product.title} added to cart 🛒`);

      setCartIds((prev) => {
        const next = new Set(prev);
        next.add(product.id);
        return next;
      });

      window.dispatchEvent(new Event("cartUpdated"));
    } catch (error) {
      console.error(
        "Add to cart error:",
        error?.response?.status,
        error?.response?.data
      );
      toast.error("Failed to add to cart");
    } finally {
      setLoadingCartBtn(null);
    }
  };

  // Buy Now
  const handleBuyNow = (e, product) => {
    e.stopPropagation();

    if (!isLoggedIn) {
      toast.warning("Please login to continue");
      navigate("/login");
      return;
    }

    navigate("/checkout", { state: { product, quantity: 1 } });
  };

  const filtered = products.filter((product) =>
    search.trim() === ""
      ? true
      : product.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
  <section className="bg-white">
    <div className="mx-auto max-w-[1500px] px-8 py-12">

      {/* 5 PRODUCTS PER ROW */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-10 gap-y-16">

        {filtered.map((product) => {
          const imgSrc = product.image?.startsWith("http")
            ? product.image
            : `http://127.0.0.1:8000${product.image}`;

          const inWishlist = wishlistIds.includes(product.id);
          const inCart = cartIds.has(product.id);

          return (
            <article
              key={product.id}
              onClick={() => navigate(`/productdetails/${product.id}`)}
              className="group cursor-pointer"
            >
              {/* IMAGE */}
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-neutral-100">
                <img
                  src={imgSrc}
                  alt={product.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />

                {/* PROFESSIONAL WISHLIST ICON */}
              <button
  onClick={(e) => toggleWishlist(e, product)}
  className="absolute right-4 top-4 z-10 p-0 bg-transparent border-0 shadow-none"
>
  {inWishlist ? (
    <AiFillHeart className="h-6 w-6 text-red-500 transition duration-200" />
  ) : (
    <AiOutlineHeart className="h-6 w-6 text-white hover:text-red-400 transition duration-200" />
  )}
</button>

              </div>

              {/* CONTENT */}
              <div className="pt-4">
                <h3 className="text-[13px] uppercase tracking-[0.18em] text-black">
                  {product.title}
                </h3>

                <p className="mt-2 text-[12px] text-black/50 line-clamp-1">
                  {product.description || "Refined composition for presence."}
                </p>

                <p className="mt-2 text-[15px] font-medium text-black">
                  ₹{product.price}
                </p>

                {/* BUTTONS */}
                <div className="mt-4 space-y-3">
                  <button
                    onClick={(e) => handleCartClick(product, e)}
                    disabled={loadingCartBtn === product.id}
                    className="w-full h-10 bg-black text-white text-[11px]
                               uppercase tracking-[0.22em]
                               transition hover:bg-black/90 disabled:opacity-50"
                  >
                    {loadingCartBtn === product.id
                      ? "Adding..."
                      : inCart
                      ? "Go to cart"
                      : "Add to collection"}
                  </button>

                  <button
                    onClick={(e) => handleBuyNow(e, product)}
                    className="w-full h-10 border border-black text-black text-[11px]
                               uppercase tracking-[0.22em]
                               transition hover:bg-black hover:text-white"
                  >
                    Buy now
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="py-24 text-center text-black/50">
          {search.trim() === ""
            ? "No products available"
            : `No results for "${search}"`}
        </div>
      )}
    </div>
  </section>
);

}

export default Products;
