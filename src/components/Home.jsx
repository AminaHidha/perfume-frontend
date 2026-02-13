import React, { useEffect } from "react";
import Navbar from "./Navbar";
import Products from "./Products";
import Footer from "./Footer";
import Banner from "./Banner";
import { useNavigate } from "react-router-dom";

function Home() {
  const nav = useNavigate();

  useEffect(() => {
    const isLogged = localStorage.getItem("isLogged") === "true";
    const role = localStorage.getItem("role");

    if (isLogged && role === "admin") {
      nav("/admin", { replace: true });
    }
  }, [nav]);

  return (
    <div className="bg-white text-black antialiased overflow-x-hidden">
      <Navbar />

      <main>

        {/* Banner */}
        <Banner />

{/* ================= COLLECTIONS SECTION ================= */}
<section className=" w-full flex justify-center bg-white">
  <div className="leading-[80px] mx-auto max-w-[1200px] px-6 py-32 text-center">

    {/* TITLE */}
    <h2 className="text-[40px] md:text-[34px] tracking-[0.35em] uppercase">
      Collections
    </h2>

    {/* LINE */}
    {/* <div className=" leading-[40px] mx-auto mt-10 h-[1px] w-20 bg-black/30" /> */}

    {/* SUBTITLE */}
    <p className="leading-[40px] mt-14 text-xs uppercase tracking-[0.45em] text-black/50">
      Curated by category
    </p>

    {/* CATEGORY TABS */}
    <div className="leading-[80px] mt-24 flex flex-wrap justify-center gap-x-24 gap-y-14">

      {[
        { name: "ALL", path: "/" },
        { name: "SIGNATURE COLLECTIONS", path: "/signature-collections" },
        { name: "INTENSE COLLECTIONS", path: "/intense-collections" },
        { name: "LIMITED EDITIONS", path: "/limited-editions" },
      ].map((item, i) => (
        <button
          key={i}
          onClick={() => nav(item.path)}
          className="group flex flex-col items-center text-xs tracking-[0.4em] uppercase text-black/60 hover:text-black transition"
        >
          {item.name}
          <span className="mt-5 h-[2px] w-32 bg-black/20 transition-all duration-300 group-hover:bg-black group-hover:w-40" />
        </button>
      ))}

    </div>

  </div>
</section>


        {/* ================= PRODUCTS SECTION ================= */}

        <section className="  bg-white mt-32 ">
<section className="w-full bg-white flex justify-center mt-24">
<div className="w-full max-w-[1200px] px-6 pt-32 pb-20 text-center">
<div>     .  </div>
    <h2 className="text-3xl md:text-4xl tracking-[0.25em] uppercase">
      Featured Fragrances
    </h2>
<div>     .  </div>

    <div className="mx-auto mt-6 h-[1px] w-16 bg-black/30"></div>

  </div>
</section>


          {/* IMPORTANT: remove padding from here */}
          <Products />

        </section>

        <div className="h-20" />

      </main>

      <Footer />
    </div>
  );
}

export default Home;



