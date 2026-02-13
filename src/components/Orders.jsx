import React, { useEffect, useMemo, useState } from "react";
import api from "../api/axios";
import Navbar from "./Navbar";
import { toast } from "react-toastify";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const isLoggedIn = !!localStorage.getItem("access");

  const statusLabel = useMemo(
    () => ({
      pending: "Pending",
      paid: "Paid",
      shipped: "Shipped",
      delivered: "Delivered",
      cancelled: "Cancelled",
    }),
    []
  );

  const fixImageUrl = (url) => {
    if (!url) return "https://via.placeholder.com/60?text=No+Image";
    return url.startsWith("http")
      ? url
      : `http://127.0.0.1:8000${url}`;
  };

  const fetchOrders = async () => {
    if (!isLoggedIn) {
      setOrders([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const res = await api.get("orders/");
      setOrders(Array.isArray(res.data) ? res.data : []);
    } catch {
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    // eslint-disable-next-line
  }, [isLoggedIn]);

  const formatDate = (value) => {
    if (!value) return "—";
    return new Date(value).toLocaleDateString();
  };

  const orderTotal = (order) =>
    order?.final_amount ?? order?.total_price ?? "—";

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-white flex justify-center">
        <div className="w-full max-w-[950px] px-6 py-20">

          {/* Title */}
          <div className="text-center mb-20">
            <h1 className="text-3xl font-semibold tracking-[0.25em] uppercase text-black">
              My Orders
            </h1>
            <p className="mt-4 text-sm text-black/50">
              Track your purchases and order history
            </p>
          </div>

          {loading ? (
            <div className="text-center py-16 border border-black/10">
              Loading orders...
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-16 border border-black/10">
              No orders found.
            </div>
          ) : (
            <div className="flex flex-col gap-20">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="border border-black/10 bg-white shadow-sm"
                >
                  {/* HEADER */}
                  <div className="px-10 py-10 flex flex-col sm:flex-row sm:justify-between gap-10">

                    {/* LEFT SIDE DETAILS */}
                    <div className="space-y-5">
                      <p className="text-xs uppercase tracking-[0.35em] text-black/50">
                        Order #{order.id}
                      </p>

                      <p className="text-sm text-black/70">
                        Date: {formatDate(order.created_at)}
                      </p>

                      <p className="text-sm text-black/70">
                        Payment: {(order.payment_method || "—").toUpperCase()}
                      </p>

                      <p className="text-sm font-semibold text-black">
                        Total: ₹{orderTotal(order)}
                      </p>
                    </div>

                    {/* STATUS */}
                    <div className="self-start text-xs uppercase tracking-[0.35em] border border-black/20 px-4 py-1">
                      {statusLabel[order.status] || order.status}
                    </div>
                  </div>

                  <div className="h-px bg-black/10" />

                  {/* ITEMS */}
                  <div className="px-10 py-8 space-y-6">
                    {(order.items || []).map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-6"
                      >
                        <div className="flex items-center gap-5">
                          <img
                            src={fixImageUrl(item.product_image)}
                            alt={item.product_title}
                            className="h-16 w-16 object-cover bg-black/5"
                          />

                          <div>
                            <p className="text-sm font-medium text-black">
                              {item.product_title}
                            </p>
                            <p className="text-xs text-black/50">
                              Qty: {item.quantity}
                            </p>
                          </div>
                        </div>

                        <p className="text-sm font-semibold text-black">
                          ₹{item.price}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* FOOTER TOTAL */}
                  <div className="border-t border-black/10 px-10 py-6 flex justify-end">
                    <p className="text-sm font-semibold tracking-[0.25em] uppercase">
                      Total ₹{orderTotal(order)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default Orders;
