import React, { useEffect, useMemo, useState } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import api from "../api/axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

export default function Wishlist() {
  const [products, setProducts] = useState([]);
  const [cartIds, setCartIds] = useState(new Set());
  const [loadingBtn, setLoadingBtn] = useState(null);

  const navigate = useNavigate();
  const isLoggedIn = !!localStorage.getItem("access");

  const fixImageUrl = (url) => {
    if (!url) return "https://via.placeholder.com/300x300?text=No+Image";
    return url.startsWith("http")
      ? url
      : `http://127.0.0.1:8000${url}`;
  };

  const loadWishlist = async () => {
    try {
      const res = await api.get("wishlist/");
      setProducts(res.data.products || []);
    } catch {
      toast.error("Failed to load wishlist");
    }
  };

  const loadCart = async () => {
    if (!isLoggedIn) return;
    try {
      const res = await api.get("cart/cart/");
      const ids = new Set(
        (res.data.items || []).map((i) => i.product ?? i.product_id)
      );
      setCartIds(ids);
    } catch {}
  };

  useEffect(() => {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }

    loadWishlist();
    loadCart();

    const w = () => loadWishlist();
    const c = () => loadCart();

    window.addEventListener("wishlistUpdated", w);
    window.addEventListener("cartUpdated", c);

    return () => {
      window.removeEventListener("wishlistUpdated", w);
      window.removeEventListener("cartUpdated", c);
    };
  }, [isLoggedIn]);

  const removeItem = async (id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    try {
      await api.delete("wishlist/", { data: { product: id } });
      toast.success("Removed from wishlist");
    } catch {
      toast.error("Remove failed");
      loadWishlist();
    }
  };

  const addToBag = async (product) => {
    if (cartIds.has(product.id)) {
      navigate("/cart");
      return;
    }

    setLoadingBtn(product.id);
    try {
      await api.post("cart/cart/", {
        product: product.id,
        quantity: 1,
      });

      setCartIds((prev) => new Set(prev).add(product.id));
      toast.success("Added to cart 🛒");
    } catch {
      toast.error("Failed to add");
    } finally {
      setLoadingBtn(null);
    }
  };

  const sortedProducts = useMemo(
    () =>
      [...products].sort((a, b) =>
        String(a.title).localeCompare(String(b.title))
      ),
    [products]
  );

  return (
    <>
      <Navbar />

      {/* Perfect centered container */}
      <div className="min-h-screen bg-[#f3f3f3] flex justify-center px-6 py-20">
  <div className="w-full max-w-[900px]">


          {/* Title */}
          <h1 className="text-center text-[30px] tracking-[0.35em] uppercase">
            Wishlist
          </h1>

          <div className="mt-6 h-px bg-black/20 w-full" />

          {sortedProducts.length === 0 ? (
            <div className="text-center py-24 text-black/60">
              Wishlist is empty.
            </div>
          ) : (
            <div className="mt-14 space-y-16">

              {sortedProducts.map((item) => {
                const inCart = cartIds.has(item.id);

                return (
                  <div
                    key={item.id}
                    className="border border-black/10 bg-white shadow-sm"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-[1fr_220px] gap-10 px-10 py-10">

                      {/* LEFT */}
                      <div className="space-y-3">

                        <h2 className="text-[20px] font-medium">
                          {item.title}
                        </h2>

                        <p className="text-[17px] text-black/80">
                          ₹{item.price}
                        </p>

                        <p className="text-[15px] text-black/60">
                          Size <span className="text-black">One size</span>
                        </p>

                        {/* ✅ Buttons directly below size */}
                      {/* Buttons */}
{/* BUTTONS */}
<div className="mt-6 flex flex-col items-start gap-4">

  {/* ADD TO CART */}
  <button
    onClick={() => handleCartClick(item)}
    className="w-[220px] h-10 bg-black text-white
               text-[11px] uppercase tracking-[0.28em]
               transition hover:bg-black/90"
  >
    ADD TO BAG
  </button>

  {/* REMOVE ITEM BELOW */}
  <button
    onClick={() => removeItem(item.id)}
    className="w-[220px] h-10 border border-black
               text-[11px] uppercase tracking-[0.28em]
               transition hover:bg-black hover:text-white"
  >
    REMOVE ITEM
  </button>

</div>


                      </div>

                      {/* RIGHT IMAGE */}
                      <div className="flex justify-center md:justify-end">
                        <img
                          src={fixImageUrl(item.image)}
                          alt={item.title}
                          className="h-[190px] w-[190px] object-cover"
                        />
                      </div>

                    </div>
                  </div>
                );
              })}

            </div>
          )}
        </div>
      </div>

      <Footer />
    </>
  );
}
