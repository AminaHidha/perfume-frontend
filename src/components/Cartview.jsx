import { useEffect, useState, useContext, useCallback, useRef } from "react";
import Navbar from "./Navbar";
import { Context } from "./SearchContext";
import Footer from "./Footer";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { toast } from "react-toastify";

export default function Cartview() {
  const { search } = useContext(Context);
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const [voucher, setVoucher] = useState("");
  const [voucherApplied, setVoucherApplied] = useState(false);

  const navigate = useNavigate();
  const isLoggedIn = !!localStorage.getItem("access");
  const syncTimerRef = useRef(null);

  const fixImageUrl = (url) => {
    if (!url) return "";
    if (url.startsWith("http")) return url;
    return `http://127.0.0.1:8000${url}`;
  };

  const mergeCartKeepingOrder = (prev, fresh) => {
    const freshMap = new Map(fresh.map((f) => [f.id, f]));
    const merged = [];

    for (const item of prev) {
      const updated = freshMap.get(item.id);
      if (updated && updated.quantity > 0) merged.push({ ...item, ...updated });
    }

    const prevIds = new Set(prev.map((p) => p.id));
    for (const f of fresh) {
      if (f.quantity > 0 && !prevIds.has(f.id)) merged.push(f);
    }

    return merged;
  };

  const loadCart = useCallback(
    async ({ silent = false } = {}) => {
      if (!isLoggedIn) {
        setCartItems([]);
        setLoading(false);
        return;
      }
      if (!silent) setLoading(true);

      try {
        const res = await api.get("cart/cart/");
        const fresh = (res.data.items || []).filter((it) => it.quantity > 0);
        setCartItems((prev) => mergeCartKeepingOrder(prev, fresh));
      } catch (err) {
        console.error("Cart fetch error:", err?.response?.status);
        if (!silent) toast.error("Unable to load cart");
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [isLoggedIn]
  );

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const scheduleSilentSync = () => {
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    syncTimerRef.current = setTimeout(() => loadCart({ silent: true }), 500);
  };

  const updateQuantity = async (item, change) => {
    if (change < 0 && item.quantity <= 1) return;

    setCartItems((prev) =>
      prev.map((x) =>
        x.id === item.id ? { ...x, quantity: x.quantity + change } : x
      )
    );

    try {
      await api.post("cart/cart/", { product: item.product, quantity: change });
      window.dispatchEvent(new Event("cartUpdated"));
      scheduleSilentSync();
    } catch (err) {
      toast.error("Failed to update quantity");
      loadCart();
    }
  };

  const removeItem = async (item) => {
    setCartItems((prev) => prev.filter((x) => x.id !== item.id));

    try {
      await api.post("cart/cart/", {
        product: item.product,
        quantity: -item.quantity,
      });
      window.dispatchEvent(new Event("cartUpdated"));
      scheduleSilentSync();
    } catch (err) {
      toast.error("Failed to remove item");
      loadCart();
    }
  };

  const filteredItems = cartItems.filter((item) =>
    search.trim()
      ? item.product_title?.toLowerCase().includes(search.toLowerCase())
      : true
  );

  const subtotal = filteredItems.reduce(
    (sum, item) =>
      sum + Number(item.product_price || 0) * Number(item.quantity || 0),
    0
  );

  // ✅ Like reference image: discount + delivery
  const discount = voucherApplied ? Math.min(subtotal * 0.1, 500) : 0; // 10% max 500
  const delivery = filteredItems.length ? 100 : 0;
  const total = Math.max(subtotal - discount + delivery, 0);

  const getCartImage = (item) => {
    if (item.product_image) return fixImageUrl(item.product_image);
    return "https://via.placeholder.com/96?text=No+Image";
  };

  const handleCheckout = () => {
    if (!isLoggedIn) {
      toast.warning("Please login to continue");
      navigate("/login");
      return;
    }
    if (filteredItems.length === 0) {
      toast.info("Your cart is empty");
      return;
    }

    const itemsPayload = filteredItems.map((item) => ({
      product: item.product,
      quantity: item.quantity,
    }));

    localStorage.setItem("checkout_cart_items", JSON.stringify(itemsPayload));
    localStorage.setItem("checkout_cart_total", JSON.stringify(total));

    navigate("/checkout", {
      state: { fromCart: true, items: itemsPayload, cartTotal: total },
    });
  };

  const applyVoucher = () => {
    if (!voucher.trim()) {
      toast.info("Enter a voucher code");
      return;
    }
    // ✅ simple client-side demo
    setVoucherApplied(true);
    toast.success("Voucher applied ✅");
  };

  return (
    <>
      <Navbar />

      {/* Page */}
      <div className="min-h-screen bg-[#f4f4f4] flex items-center justify-center px-6">
  <div className="w-full max-w-[1150px]">

          {/* Layout */}
<div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_420px] lg:items-start">
            {/* LEFT - Cart table card */}
            <section className="rounded-2xl border border-black/10 bg-white shadow-sm">
              <div className="flex items-center justify-between px-8 py-6">
                <h1 className="text-[18px] font-semibold tracking-[0.08em] uppercase leading-[40px] ">
                  Shopping Cart
                </h1>
                <p className="text-sm text-black/50">
                  {filteredItems.length} {filteredItems.length === 1 ? "item" : "items"}
                </p>
              </div>

              <div className="h-px bg-black/10" />

              {/* Table header (like reference) */}
              <div className=" leading-[40px] hidden md:grid grid-cols-[1.2fr_140px_120px_60px] px-8 py-4 text-[11px] uppercase tracking-[0.24em] text-black/50">
                <div>Product</div>
                <div className="text-center">Quantity</div>
                <div className="text-right">Total</div>
                <div className="text-right">Action</div>
              </div>

              <div className="h-px bg-black/10 hidden md:block" />

              {/* Items */}
              <div className="divide-y divide-black/10">
                {loading ? (
                  <div className="px-8 py-10 text-sm text-black/60">
                    Loading cart...
                  </div>
                ) : filteredItems.length === 0 ? (
                  <div className="px-8 py-16 text-center">
                    <p className="text-sm text-black/60">Your cart is empty.</p>
                  </div>
                ) : (
                  filteredItems.map((item) => {
                    const lineTotal =
                      Number(item.product_price || 0) * Number(item.quantity || 0);

                    return (
                      <div
                        key={item.id}
                        className="grid grid-cols-1 md:grid-cols-[1.2fr_140px_120px_60px] gap-6 px-8 py-6 items-center"
                      >
                        {/* Product */}
                        <div className="flex items-center gap-5">
                          <img
                            src={getCartImage(item)}
                            alt={item.product_title}
                            className="h-16 w-16 rounded-xl object-cover bg-black/5"
                            onError={(e) => {
                              e.currentTarget.src =
                                "https://via.placeholder.com/96?text=No+Image";
                            }}
                          />
                          <div className="min-w-0">
                            <p className="truncate text-[14px] font-medium text-black">
                              {item.product_title}
                            </p>
                            <p className="mt-1 text-[12px] text-black/50">
                              ₹{Number(item.product_price || 0).toFixed(2)} each
                            </p>
                          </div>
                        </div>

                        {/* Quantity pill */}
                        <div className="flex justify-start md:justify-center">
                          <div className="inline-flex items-center rounded-full border border-black/15 bg-white px-2 py-1">
                            <button
                              onClick={() => updateQuantity(item, -1)}
                              disabled={item.quantity <= 1}
                              className="h-7 w-7 rounded-full text-black/70 hover:bg-black/5 disabled:opacity-40"
                            >
                              −
                            </button>
                            <span className="min-w-[34px] text-center text-sm text-black">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item, 1)}
                              className="h-7 w-7 rounded-full text-black/70 hover:bg-black/5"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        {/* Total */}
                        <div className="text-left md:text-right">
                          <p className="text-[14px] font-semibold text-black">
                            ₹{lineTotal.toFixed(2)}
                          </p>
                        </div>

                        {/* Action */}
                        <div className="flex justify-start md:justify-end">
                          <button
                            onClick={() => removeItem(item)}
                            className="grid h-9 w-9 place-items-center rounded-full border border-black/10 text-black/50 hover:text-black hover:bg-black/5"
                            title="Remove"
                          >
                            🗑
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>

            {/* RIGHT - Summary card */}
{/* RIGHT - Summary card */}
{/* RIGHT - Summary card (FIXED SIZE) */}
<aside className="w-full max-w-[420px]">
  <div className="rounded-2xl border border-black/10 bg-white shadow-sm h-[560px] flex flex-col">
    {/* Top padding area */}
    <div className="p-10 leading-[40px]">
      <h2 className="text-[14px] font-semibold uppercase tracking-[0.22em] flex justify-center">
        Order Summary
      </h2>

      <div className="h-8" />

      {/* Voucher */}
      <div className="mt-10 flex gap-3 ml-6">
        <input
          value={voucher}
          onChange={(e) => setVoucher(e.target.value)}
          placeholder="Discount voucher"
          className="h-11 w-[250px] border border-black/20 px-4 text-sm outline-none focus:border-black/40"
        />
        <button
          onClick={applyVoucher}
          className="h-11 w-30 px-6 bg-black text-[11px] uppercase tracking-[0.24em] text-white hover:bg-black/90"
        >
          Apply
        </button>
      </div>
    </div>

    {/* Middle (scrollable if needed) */}
    <div className="px-10 flex-1 overflow-auto">
      <div className="space-y-4 text-[14px]">
        <div className="flex items-center justify-between">
          <span className="text-black/70 leading-[40px] pl-16 pr-8 pt-10 pb-10">Sub Total</span>
          <span className="font-medium text-black">₹{subtotal.toFixed(2)}</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-black/70 leading-[40px]">Discount (10%)</span>
          <span className="font-medium text-black">- ₹{discount.toFixed(2)}</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-black/70 leading-[40px]">Delivery fee</span>
          <span className="font-medium text-black">₹{delivery.toFixed(2)}</span>
        </div>
      </div>
    </div>

    {/* Bottom fixed */}
    <div className="px-10 pb-10 pt-6 border-t border-black/10">
      <div className="flex items-center justify-between text-[16px] font-semibold">
        <span>Total</span>
        <span>₹{total.toFixed(2)}</span>
      </div>

      <div className="h-6" />

      <button
        onClick={handleCheckout}
        className="w-full h-12 bg-black text-[12px] uppercase tracking-[0.28em] text-white hover:bg-black/90"
      >
        Checkout Now
      </button>

      <div className="h-4" />

      <p className="text-center text-[12px] text-black/50">
        Secure checkout • Minimal luxury
      </p>
    </div>
  </div>
</aside>


          </div>
        </div>
      </div>

      <Footer />
    </>
  );
}
