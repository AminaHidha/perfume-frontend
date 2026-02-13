import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { toast } from "react-toastify";
import { GoogleLogin } from "@react-oauth/google";

function Login() {
  const navigate = useNavigate();

  const [formValue, setFormValue] = useState({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const token = localStorage.getItem("access");
    const role = localStorage.getItem("role");
    if (token) {
      navigate(role === "admin" ? "/admin" : "/home", { replace: true });
    }
  }, [navigate]);

  const handleInput = (e) => {
    setFormValue({ ...formValue, [e.target.name]: e.target.value });
  };

  const validate = () => {
    const err = {};
    if (!formValue.email) err.email = "Email is required";
    if (!formValue.password) err.password = "Password is required";
    else if (formValue.password.length < 6)
      err.password = "Password must be at least 6 characters";
    return err;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    setErrors(err);
    if (Object.keys(err).length !== 0) return;

    try {
      const res = await api.post("accounts/login/", {
        email: formValue.email,
        password: formValue.password,
      });

      localStorage.setItem("access", res.data.access);
      localStorage.setItem("refresh", res.data.refresh);
      localStorage.setItem("role", res.data.user.role);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      toast.success("Login successful");
      navigate(res.data.user.role === "admin" ? "/admin" : "/home");
    } catch (error) {
      toast.error("Invalid email or password");
    }
  };

  const handleGoogleLogin = async (credentialResponse) => {
    try {
      const res = await api.post("accounts/google-login/", {
        credential: credentialResponse.credential,
      });

      localStorage.setItem("access", res.data.access);
      localStorage.setItem("refresh", res.data.refresh);
      localStorage.setItem("role", res.data.user.role);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      toast.success("Logged in with Google");
      navigate(res.data.user.role === "admin" ? "/admin" : "/home");
    } catch (err) {
      console.error(err);
      toast.error("Google login failed");
    }
  };

  const BG_URL =
    "https://i.pinimg.com/1200x/08/34/d9/0834d9705c3831dbd6253200fd880ac3.jpg";

  const inputClass =
    "w-full appearance-none bg-transparent !bg-transparent " +
    "!text-white !opacity-50 caret-white "+
    "!border-0 !border-t-0 !border-r-0 !border-l-0 !rounded-none !shadow-none " +
    " px-0 py-2.5 text-white placeholder-white/40 " +
    "focus:outline-none focus:ring-0 focus:border-white/60";

  return (
    <div className="min-h-screen flex">
      {/* LEFT SIDE */}
      <div
        className="hidden lg:block lg:w-1/2 bg-cover bg-center"
        style={{ backgroundImage: `url('${BG_URL}')` }}
      />

      {/* RIGHT SIDE */}
      <div className="relative w-full lg:w-1/2 flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center scale-110 blur-md"
          style={{ backgroundImage: `url('${BG_URL}')` }}
        />
        <div className="absolute inset-0 bg-black/35" />

        <div className="relative w-full max-w-md px-8">
          <div className="px-10 py-9">
            {/* Heading */}
            <div className="text-center mb-20px-10 pt-9 pb-16">
              <h2 className="text-2xl font-semibold text-white tracking-tight">
                Welcome back
              </h2>
              <p className="text-white/60 text-xs mt-1 pb-50 ">
                Please enter your details.
              </p>
            </div>

            {/* ✅ FLEX + GAP (this will 100% create spacing) */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-9">
              {/* Email */}
              <div className="relative">
  <label className="block text-white/80 text-xs font-medium mb-3">
    E-mail
  </label>

  <input
    type="email"
    name="email"
    placeholder="Enter your e-mail"
    value={formValue.email}
    onChange={handleInput}
    className={inputClass}
  />

  {/* Extended underline */}
  <div className="absolute bottom-0 left-0 w-[100%] h-[1px] bg-white/40"></div>
</div>


              {/* Password */}
              <div className="relative">
  <label className="block text-white/80 text-xs font-medium mb-3">
    Password
  </label>

  <input
    type="password"
    name="password"
    placeholder="Enter your password"
    value={formValue.password}
    onChange={handleInput}
    className={inputClass}
  />

  {/* Extended underline */}
  <div className="absolute bottom-0 left-0 w-[100%] h-[1px] bg-white/40"></div>

  {errors.password && (
    <p className="text-red-300 text-[11px] mt-2 font-medium">
      {errors.password}
    </p>
  )}
</div>

              {/* Remember + Forgot */}
            <div className="w-full text-right">
  <Link
    to="/forgot-password"
    className="text-white/70 text-sm hover:text-white hover:underline transition"
  >
    Forgot your password?
  </Link>
</div>


              {/* Login */}
              <button
                type="submit"
                className="w-full h-10 bg-black/90 hover:bg-black text-white font-semibold py-2.5 rounded-md transition"
              >
                Log in
              </button>

              {/* OR */}
              <div className="relative flex items-center">
                <div className="flex-grow border-t border-white/15" />
                <span className="px-4 text-white/45 text-xs">OR</span>
                <div className="flex-grow border-t border-white/15" />
              </div>

              {/* Google */}
              <div className="w-full">
                <GoogleLogin
                  onSuccess={handleGoogleLogin}
                  onError={() => toast.error("Google login failed")}
                  shape="rectangular"
                  size="large"
                  width="100%"
                />
              </div>

              {/* Register */}
              <div className="text-center">
                <p className="text-white/60 text-xs">
                  Don’t have an account?{" "}
                  <Link
                    to="/registration"
                    className="text-white font-semibold hover:underline"
                  >
                    Register here
                  </Link>
                </p>
              </div>
            </form>
            {/* ✅ END */}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
