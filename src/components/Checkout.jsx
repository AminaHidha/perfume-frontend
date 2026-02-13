import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { toast } from "react-toastify";
import Navbar from "./Navbar";

function Checkout() {
  const { state } = useLocation();
  const navigate = useNavigate();

  const isLoggedIn = !!localStorage.getItem("access");
  const fromCart = state?.fromCart === true;

  const [items, setItems] = useState([]);
  const [placing, setPlacing] = useState(false);

  const [form, setForm] = useState({
    full_name: "",
    phone_number: "",
    street_address: "",
    city: "",
    state: "",
    pincode: "",
    payment_method: "cod",
  });

  useEffect(() => {
    const loadItems = async () => {
      try {
        if (fromCart) {
          const res = await api.get("cart/cart/");
          const mapped = (res.data.items || [])
            .filter((it) => Number(it.quantity) > 0)
            .map((it) => ({
              product: it.product,
              title: it.product_title,
              price: Number(it.product_price),
              quantity: Number(it.quantity),
              image: it.product_image,
            }));
          setItems(mapped);
        } else if (state?.product) {
          setItems([
            {
              product: state.product.id,
              title: state.product.title,
              price: Number(state.product.price),
              quantity: Number(state.quantity || 1),
              image: state.product.image,
            },
          ]);
        } else {
          setItems([]);
        }
      } catch (err) {
        console.error(
          "Checkout load error:",
          err?.response?.status,
          err?.response?.data
        );
        toast.error("Failed to load checkout items");
        setItems([]);
      }
    };

    loadItems();
  }, [fromCart, state]);

  const fixImage = (url) => {
    if (!url) return "https://via.placeholder.com/70?text=No+Image";
    return url.startsWith("http") ? url : `http://127.0.0.1:8000${url}`;
  };

  const total = useMemo(
    () => items.reduce((s, i) => s + i.price * i.quantity, 0),
    [items]
  );

  const onChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const validate = () => {
    if (!form.full_name.trim()) return "Full name is required";

    if (!/^[6-9]\d{9}$/.test(form.phone_number))
      return "Phone number must be 10 digits and start with 6-9";

    if (!form.street_address.trim()) return "Address is required";
    if (!form.city.trim()) return "City is required";
    if (!form.state.trim()) return "State is required";

    if (!/^\d{6}$/.test(form.pincode)) return "Pincode must be exactly 6 digits";

    if (!form.payment_method) return "Select a payment method";

    if (!items.length) return "No items to place order";
    return null;
  };

  const placeOrder = async () => {
    if (!isLoggedIn) {
      toast.warning("Please login to continue");
      navigate("/login");
      return;
    }

    const errMsg = validate();
    if (errMsg) {
      toast.error(errMsg);
      return;
    }

    setPlacing(true);
    try {
      await api.post("orders/create/", {
        ...form,
        from_cart: fromCart,
        items: items.map((i) => ({
          product: i.product,
          quantity: i.quantity,
        })),
      });

      toast.success("Order placed ✅");

      localStorage.removeItem("checkout_cart_items");
      localStorage.removeItem("checkout_cart_total");
      localStorage.removeItem("checkout_product");

      window.dispatchEvent(new Event("cartUpdated"));

      navigate("/orders", { replace: true });
    } catch (err) {
      console.error("Order create error:", err?.response?.status, err?.response?.data);
      const msg =
        err?.response?.data?.error ||
        "Failed to place order (backend rejected request)";
      toast.error(msg);
    } finally {
      setPlacing(false);
    }
  };

  if (!items.length) {
    return (
      <>
        <Navbar />
        <div className="min-h-[60vh] grid place-items-center bg-[#f3f3f3] px-6">
          <p className="text-sm text-black/60">No product selected</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />

      {/* Page */}
      <div className="min-h-screen bg-[#f3f3f3] flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-[1120px]">
          <div className="border border-black/10 bg-white shadow-[0_10px_40px_rgba(0,0,0,0.06)] overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-12 py-10">
              <h3 className="text-[30px] font-semibold text-black">Checkout</h3>
              <p className="text-md text-black/60">
                {items.length} {items.length === 1 ? "item" : "items"}
              </p>
            </div>

            <div className="h-px bg-black/10" />

            {/* Layout */}
<div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] items-stretch">
              {/* LEFT */}
              <section className="px-12 py-12">
                <p className="text-[15px] uppercase tracking-[0.34em] text-black/40">
                  Order items
                </p>

                {/* Items Box */}
                <div className="mt-8 border border-black/10 bg-white">
                  <div className="divide-y divide-black/10">
                    {items.map((it, idx) => (
                      <div
                        key={`${it.product}-${idx}`}
                        className="flex items-center gap-6 px-6 py-5"
                      >
                        <img
                          src={fixImage(it.image)}
                          alt={it.title}
                          className="h-14 w-14 rounded-xl object-cover bg-black/5"
                        />

                        <div className="flex-1 min-w-0">
                          <p className="truncate text-[18px] font-medium text-black/90">
                            {it.title}
                          </p>
                          <p className="mt-1 text-[15px] text-black/45">
                            ₹{it.price} × {it.quantity}
                          </p>
                        </div>

                        <p className="text-[14px] font-semibold text-black/90">
                          ₹{it.price * it.quantity}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ✅ TOTAL moved to the BOTTOM line (same level as "Secure checkout") */}
                <div className="mt-auto border-t border-black/10 pt-8 flex items-end justify-between">
  <p className="text-[15px] uppercase tracking-[0.34em] text-black/40">
    Total Amount
  </p>
  <p className="text-[22px] font-semibold text-black">₹{total}</p>
</div>

              </section>

              {/* RIGHT */}
              <aside className="bg-[#f6f6f6] border-l border-black/10 px-12 py-12 flex flex-col">
                <p className="text-[14px] uppercase tracking-[0.34em] text-black/40">
                  Shipping details
                </p>

                <div className="mt-8 space-y-5">
                  <input
                    name="full_name"
                    placeholder="Full name"
                    value={form.full_name}
                    onChange={onChange}
                    className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm outline-none focus:border-black/30"
                  />

                  <input
                    name="phone_number"
                    placeholder="Phone number"
                    maxLength={10}
                    value={form.phone_number}
                    onChange={onChange}
                    className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm outline-none focus:border-black/30"
                  />

                  <textarea
                    name="street_address"
                    placeholder="Address"
                    rows={3}
                    value={form.street_address}
                    onChange={onChange}
                    className="w-full resize-none rounded-xl border border-black/10 bg-white px-4 py-3 text-sm outline-none focus:border-black/30"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <input
                      name="city"
                      placeholder="City"
                      value={form.city}
                      onChange={onChange}
                      className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm outline-none focus:border-black/30"
                    />
                    <input
                      name="state"
                      placeholder="State"
                      value={form.state}
                      onChange={onChange}
                      className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm outline-none focus:border-black/30"
                    />
                  </div>

                  <input
                    name="pincode"
                    placeholder="Pincode"
                    maxLength={6}
                    value={form.pincode}
                    onChange={onChange}
                    className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm outline-none focus:border-black/30"
                  />

                  <select
                    name="payment_method"
                    value={form.payment_method}
                    onChange={onChange}
                    className="w-full border border-black/10 bg-white px-4 py-3 text-lg outline-none focus:border-black/30"
                  >
                    <option value="cod">Cash on Delivery</option>
                    <option value="upi">UPI</option>
                    <option value="card">Card</option>
                  </select>

                  <button
                    onClick={placeOrder}
                    disabled={placing}
                    className="mt-4 w-full bg-black py-4 text-[18px] uppercase tracking-[0.34em] text-white hover:bg-black/90 disabled:opacity-60"
                  >
                    {placing ? "Placing..." : "Place Order"}
                  </button>

                  <p className="text-center text-sm text-black/45 pt-2">
                    Secure checkout • Minimal luxury
                  </p>
                </div>
              </aside>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Checkout;
