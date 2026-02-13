import React, { useEffect, useState, useCallback, useContext, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaUserCircle } from "react-icons/fa";
import { FiSearch, FiBox, FiShoppingBag, FiHeart } from "react-icons/fi";
import { Context } from "./SearchContext";
import api from "../api/axios";

function Navbar() {
  const { search, setSearch } = useContext(Context);
  const navigate = useNavigate();

  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [openMenu, setOpenMenu] = useState(false);

  const menuRef = useRef(null);
  const isLoggedIn = !!localStorage.getItem("access");

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpenMenu(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchCartCount = useCallback(async () => {
    if (!isLoggedIn) return setCartCount(0);
    try {
      const res = await api.get("cart/cart/");
      const items = res.data.items || [];
      const uniqueCount = items.filter((i) => (i.quantity || 0) > 0).length;
      setCartCount(uniqueCount);
    } catch {
      setCartCount(0);
    }
  }, [isLoggedIn]);

  const fetchWishlistCount = useCallback(async () => {
    if (!isLoggedIn) return setWishlistCount(0);
    try {
      const res = await api.get("wishlist/");
      setWishlistCount(res.data.products?.length || 0);
    } catch {
      setWishlistCount(0);
    }
  }, [isLoggedIn]);

  useEffect(() => {
    fetchCartCount();
    window.addEventListener("cartUpdated", fetchCartCount);
    return () => window.removeEventListener("cartUpdated", fetchCartCount);
  }, [fetchCartCount]);

  useEffect(() => {
    fetchWishlistCount();
    window.addEventListener("wishlistUpdated", fetchWishlistCount);
    return () => window.removeEventListener("wishlistUpdated", fetchWishlistCount);
  }, [fetchWishlistCount]);

  const onLogout = async () => {
    try {
      const refresh = localStorage.getItem("refresh");
      if (refresh) await api.post("accounts/logout/", { refresh });
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      localStorage.clear();
      setOpenMenu(false);
      navigate("/login");
    }
  };

  const goToProfile = () => {
    setOpenMenu(false);
    navigate("/profile");
  };

  const handleSearchSubmit = (e) => e.preventDefault();

  return (
    <>
      {/* ✅ FIXED NAVBAR */}
      <nav className="fixed top-0 left-0 right-0 z-50 w-full bg-white/90 backdrop-blur-md border-b border-black/10">
        <div className="mx-auto max-w-9xl px-4">
          <div className="h-16 flex items-center">
            {/* LEFT: Logo */}
            <div className="flex items-center">
              <Link
                to="/"
                className="pl-6 text-black/80 font-['Playfair_Display'] italic tracking-[0.16em] text-xl"
              >
                VELOURA
              </Link>
            </div>

            {/* CENTER: Home/About + Search */}
            <div className="flex flex-1 items-center justify-center gap-6">
              <Link
                to="/home"
                className="text-[13px] uppercase tracking-[0.22em] text-black/60 hover:text-black transition"
              >
                Home
              </Link>

              <Link
                to="/about"
                className="text-[13px] uppercase tracking-[0.22em] text-black/60 hover:text-black transition"
              >
                About
              </Link>

              <form onSubmit={handleSearchSubmit} className="hidden md:block">
                <div className="relative w-[420px]">
                  <input
                    type="text"
                    placeholder="Search flowers..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full h-11 rounded-full bg-[#f5f5f5] border border-black/10
                               pl-5 pr-9 text-sm text-black/80 placeholder:text-black/40
                               outline-none focus:border-black/30 focus:bg-white transition"
                  />
                  <button
                    type="submit"
                    className="absolute inset-y-0 right-2 flex items-center text-black/50 hover:text-black transition"
                  >
                    {/* <FiSearch className="text-lg" /> */}
                  </button>
                </div>
              </form>
            </div>

            {/* RIGHT: Icons */}
            <div className="flex items-center gap-2">
              {isLoggedIn && (
                <button
                  type="button"
                  onClick={() => navigate("/orders")}
                  className="relative grid h-9 w-9 place-items-center rounded-full hover:bg-black/5 transition text-black/60"
                  title="Orders"
                >
                  <FiBox className="text-[22px]" />
                </button>
              )}

              <button
                type="button"
                onClick={() => navigate("/cart")}
                className="relative grid h-9 w-9 place-items-center rounded-full hover:bg-black/5 transition text-black/60"
                title="Cart"
              >
                <FiShoppingBag className="text-[22px]" />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-black text-white text-[10px] font-semibold grid place-items-center">
                    {cartCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => navigate("/wishlist")}
                className="relative grid h-9 w-9 place-items-center rounded-full hover:bg-black/5 transition text-black/60"
                title="Wishlist"
              >
                <FiHeart className="text-[22px]" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-black text-white text-[10px] font-semibold grid place-items-center">
                    {wishlistCount}
                  </span>
                )}
              </button>

              {isLoggedIn ? (
                <div className="relative" ref={menuRef}>
                  <button
                    type="button"
                    onClick={() => setOpenMenu((p) => !p)}
                    className="grid h-9 w-9 place-items-center rounded-full hover:bg-black/5 transition text-black/60"
                    title="Profile"
                  >
                    <FaUserCircle className="text-[22px]" />
                  </button>

                  {openMenu && (
                    <div className="absolute right-0 mt-3 w-52 z-[9999]">
                      {/* small pointer */}
                      <div className="absolute right-4 -top-2 h-4 w-4 rotate-45 bg-white border-l border-t border-black/10" />

                      <div className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-[0_20px_50px_rgba(0,0,0,0.12)]">
                        <button
                          onClick={goToProfile}
                          type="button"
                          className="w-full px-5 py-3 text-left text-[12px] tracking-[0.12em] uppercase text-black/70 hover:bg-black/5 transition"
                        >
                          View Profile
                        </button>

                        <div className="h-px bg-black/10" />

                        <button
                          onClick={onLogout}
                          type="button"
                          className="w-full px-5 py-3 text-left text-[12px] tracking-[0.12em] uppercase text-black/70 hover:bg-black/5 transition"
                        >
                          Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  to="/login"
                  className="ml-2 text-[15px] uppercase tracking-[0.22em] text-black/60 hover:text-black transition"
                >
                  Login
                </Link>
              )}
            </div>
          </div>

          {/* Mobile search */}
          <div className="md:hidden pb-3">
            <form onSubmit={handleSearchSubmit} className="relative">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-black/35 text-sm" />
              <input
                type="text"
                placeholder="Search flowers..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-full border border-black/10 bg-white
                           pl-9 pr-3 py-2 text-[12px] text-black/70
                           placeholder:text-black/35 outline-none
                           focus:border-black/25"
              />
            </form>
          </div>
        </div>
      </nav>

      {/* ✅ Spacer so content starts below fixed navbar */}
      <div className="h-16" />
    </>
  );
}

export default Navbar;
