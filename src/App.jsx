import React from "react";
import { Route, Routes } from "react-router-dom";

import Login from "./components/Login";
import Registration from "./components/Registration";
import Home from "./components/Home";

import SignatureCollections from "./Category/SignatureCollections";
import IntenseCollections from "./Category/IntenseCollections";
import LimitedEditions from "./Category/LimitedEditions";

import Cartview from "./components/Cartview";
import About from "./components/About";
import ProductDetails from "./components/ProductDetails";
import Banner from "./components/Banner";
import Wishlist from "./components/Wishlist";
import Payment from "./components/Payment";
import Checkout from "./components/Checkout";
import Orders from "./components/Orders";

import ProfileView from "./components/ProfileView"; // ✅ correct (file must be ProfileView.jsx)

import Admin from "./admin/Admin";
import AddProduct from "./admin/AddProduct";
import EditProduct from "./admin/EditProduct";
import UpdateStatus from "./admin/UpdateStatus";
import Block from "./admin/Block";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import ProtectedRoute from "./components/ProtectedRoute";
import ForgotPassword from "./components/ForgotPassword";
import ResetPassword from "./components/ResetPassword";

function App() {
  return (
    <>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:uidb64/:token" element={<ResetPassword />} />


        <Route path="/registration" element={<Registration />} />
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Home />} />

        {/* Categories */}
       {/* Categories */}
<Route path="/signature-collections" element={<SignatureCollections />} />
<Route path="/intense-collections" element={<IntenseCollections />} />
<Route path="/limited-editions" element={<LimitedEditions />} />


        <Route path="/about" element={<About />} />
        <Route path="/banner" element={<Banner />} />

        {/* Product details */}
        <Route path="/productdetails/:id" element={<ProductDetails />} />
        <Route path="/product/:id" element={<ProductDetails />} />

        {/* User pages */}
        <Route path="/cart" element={<Cartview />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/profile" element={<ProfileView />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/orders" element={<Orders />} />

        {/* Protected payment (keep if you want) */}
        <Route
          path="/payment"
          element={
            <ProtectedRoute>
              <Payment />
            </ProtectedRoute>
          }
        />

        {/* Admin protected */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <Admin />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/add-product"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AddProduct />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/edit-product/:id"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <EditProduct />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/update-status/:orderId"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <UpdateStatus />
            </ProtectedRoute>
          }
        />

        {/* ✅ FIXED: dynamic route param */}
        <Route
          path="/admin/block/:id"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <Block />
            </ProtectedRoute>
          }
        />
      </Routes>

      <ToastContainer position="top-right" autoClose={2000} />
    </>
  );
}

export default App;
