import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { toast } from "react-toastify";

function Registration() {
  const navigate = useNavigate();

  const [formValue, setFormValue] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});

  // Handle input change
  const handleInput = (e) => {
    setFormValue({
      ...formValue,
      [e.target.name]: e.target.value,
    });
  };

  // Client-side validation
  const validate = () => {
    const err = {};

    if (!formValue.username || formValue.username.length < 3) {
      err.username = "Username must be at least 3 characters";
    }

    if (!formValue.email) {
      err.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formValue.email)) {
      err.email = "Invalid email format";
    }

    if (!formValue.password || formValue.password.length < 6) {
      err.password = "Password must be at least 6 characters";
    }

    if (formValue.password !== formValue.confirmPassword) {
      err.confirmPassword = "Passwords do not match";
    }

    return err;
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length !== 0) return;

    try {
      await api.post("/accounts/register/", {
        username: formValue.username,
        email: formValue.email,
        password: formValue.password,
      });

      toast.success("Registration successful 🎉");
      navigate("/login");
    } catch (error) {
      if (error.response?.data) {
        const messages = Object.entries(error.response.data)
          .map(([field, msgs]) =>
            Array.isArray(msgs)
              ? `${field}: ${msgs.join(", ")}`
              : `${field}: ${msgs}`
          )
          .join(" | ");
        toast.error(messages);
      } else {
        toast.error("Registration failed. Try again.");
      }
    }
  };

  const BG_URL =
    "https://i.pinimg.com/1200x/f0/74/ee/f074eec50235ddd02fb53affd8e5ab48.jpg";

  // Premium minimal underline input (same vibe as your login)
const inputClass =
  "w-full appearance-none bg-transparent !bg-transparent " +
  "!text-white !opacity-50 caret-white " +
  "!border-0 !outline-none !shadow-none " +
  "px-0 py-2 text-base font-semibold tracking-wide " +
  "placeholder-white/50 " +
  "focus:outline-none focus:ring-0";


  const fieldWrap = "relative group";

  const underline =
    "absolute bottom-0 left-0 w-110 h-[1px] bg-white/30 " +
    "group-focus-within:bg-white/70 transition-all duration-300";

  // const labelClass =
  //   "block text-white/70 text-xs font-medium mb-3 tracking-wide";

  return (
    <div className="min-h-screen flex items-center justify-center bg-black">
      {/* Blurred full-page background */}
      <div
        className="fixed inset-0 bg-cover bg-center scale-110 blur-xl"
        style={{ backgroundImage: `url(${BG_URL})` }}
      />
      <div className="fixed inset-0 bg-black/55" />

      {/* Card */}
      <div className="relative w-full max-w-6xl h-[560px]  max-h-[85vh] rounded-2xl overflow-hidden shadow-2xl border border-white/10">
        <div className="grid h-full grid-cols-1 md:grid-cols-2">
          {/* LEFT: Form panel */}
<div className="h-full flex flex-col justify-center items-center px-16">
<h2 className="text-center text-white text-2xl tracking-wide mb-10 font-['DM_Serif_Display']">
  Create a New Account
</h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-7">
              {/* Username */}
              <div className={fieldWrap}>
  <input
    type="text"
    name="username"
    placeholder="Username"
    value={formValue.username}
    onChange={handleInput}
    className={inputClass}
  />
  <div className={underline} />

  {errors.username && (
    <p className="text-red-300 text-xs mt-2 font-medium">
      {errors.username}
    </p>
  )}
</div>


              {/* Email */}
             <div className={fieldWrap}>
  <input
    type="email"
    name="email"
    placeholder="E-mail"
    value={formValue.email}
    onChange={handleInput}
    className={inputClass}
  />
  <div className={underline} />

  {errors.email && (
    <p className="text-red-300 text-xs mt-2 font-medium">
      {errors.email}
    </p>
  )}
</div>


              {/* Password */}
         <div className={fieldWrap}>
  <input
    type="password"
    name="password"
    placeholder="Password"
    value={formValue.password}
    onChange={handleInput}
    className={inputClass}
  />
  <div className={underline} />

  {errors.password && (
    <p className="text-red-300 text-xs mt-2 font-medium">
      {errors.password}
    </p>
  )}
</div>


              {/* Confirm Password */}
              <div className={fieldWrap}>
  <input
    type="password"
    name="confirmPassword"
    placeholder="Confirm Password"
    value={formValue.confirmPassword}
    onChange={handleInput}
    className={inputClass}
  />
  <div className={underline} />

  {errors.confirmPassword && (
    <p className="text-red-300 text-xs mt-2 font-medium">
      {errors.confirmPassword}
    </p>
  )}
</div>


              <button
                type="submit"
                className=" w-110 h-10 bg-black/90 hover:bg-black text-white font-semibold py-3 rounded-xl transition mt-1"
              >
                Sign Up
              </button>

              <p className="text-center text-white/70 text-sm pt-1">
                Already have an account?{" "}
                <Link to="/login" className="text-white font-semibold hover:underline">
                  Login
                </Link>
              </p>
            </form>
          </div>

          {/* RIGHT: image */}
          <div
            className="hidden md:block h-full bg-cover bg-center"
            style={{ backgroundImage: `url(${BG_URL})` }}
          />
        </div>
      </div>
    </div>
  );
}

export default Registration;
