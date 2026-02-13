import React, { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
// import styles from "./Payment.module.css";
import api from "../api/axios";
import { toast } from "react-toastify";

function Payment() {
  const { state } = useLocation();
  const navigate = useNavigate();

  const product =
    state?.product || JSON.parse(localStorage.getItem("checkout_product") || "null");

  const quantity = Number(state?.quantity || 1);

  const [form, setForm] = useState({
    full_name: "",
    phone_number: "",
    street_address: "",
    city: "",
    state: "",
    pincode: "",
    payment_method: "cod",
  });

  const [loading, setLoading] = useState(false);

  const totalPrice = useMemo(() => {
    const price = Number(product?.price || 0);
    return price * quantity;
  }, [product, quantity]);

  if (!product) {
    return <p style={{ textAlign: "center" }}>No product selected.</p>;
  }

  const productImage =
    product.image?.startsWith("http") ? product.image : `http://127.0.0.1:8000${product.image}`;

  const onChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const validate = () => {
    if (!form.full_name.trim()) return "Full name is required";
    if (!/^[6-9]\d{9}$/.test(form.phone_number))
      return "Phone number must be 10 digits and start with 6-9";
    if (!form.street_address.trim()) return "Address is required";
    if (!form.city.trim()) return "City is required";
    if (!form.state.trim()) return "State is required";
    if (!/^\d{6}$/.test(form.pincode)) return "Pincode must be exactly 6 digits";
    if (!form.payment_method) return "Select a payment method";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!localStorage.getItem("access")) {
      toast.warning("Please login to continue");
      navigate("/login");
      return;
    }

    const errMsg = validate();
    if (errMsg) {
      toast.error(errMsg);
      return;
    }

    setLoading(true);
    try {
      await api.post("orders/create/", {
        ...form,
        from_cart: false, // ✅ single product order (buy now)
        items: [{ product: product.id, quantity }],
      });

      toast.success("Order placed successfully ✅");

      localStorage.removeItem("checkout_product");

      // ✅ update navbar cart badge (if product was in cart, backend removed it)
      window.dispatchEvent(new Event("cartUpdated"));

      navigate("/orders", { replace: true });
    } catch (err) {
      console.error("Order error:", err?.response?.status, err?.response?.data);

      const msg = err?.response?.data?.error || "Failed to place order";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <h2>Payment & Delivery</h2>

      <div className={styles.summary}>
        <img className={styles.productImg} src={productImage} alt={product.title} />
        <div>
          <h3>{product.title}</h3>
          <p>Price: ₹{product.price}</p>
          <p>Qty: {quantity}</p>
          <h4>Total: ₹{totalPrice}</h4>
        </div>
      </div>

      <form onSubmit={handleSubmit} className={styles.form}>
        <input name="full_name" placeholder="Full Name" value={form.full_name} onChange={onChange} />
        <input
          name="phone_number"
          placeholder="Phone Number (10 digits)"
          value={form.phone_number}
          onChange={onChange}
          maxLength={10}
        />
        <textarea
          name="street_address"
          placeholder="Street Address"
          value={form.street_address}
          onChange={onChange}
          rows={3}
        />
        <input name="city" placeholder="City" value={form.city} onChange={onChange} />
        <input name="state" placeholder="State" value={form.state} onChange={onChange} />
        <input
          name="pincode"
          placeholder="Pincode (6 digits)"
          value={form.pincode}
          onChange={onChange}
          maxLength={6}
        />

        <select name="payment_method" value={form.payment_method} onChange={onChange}>
          <option value="cod">Cash on Delivery</option>
          <option value="upi">UPI</option>
          <option value="card">Card</option>
        </select>

        <button type="submit" disabled={loading}>
          {loading ? "Placing Order..." : "Place Order"}
        </button>
      </form>
    </div>
  );
}

export default Payment;
