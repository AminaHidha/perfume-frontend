import React from "react";
import Navbar from "./Navbar";

const About = () => {
  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-black">
        <section
          className="relative min-h-[90vh] w-full overflow-hidden"
          style={{
            backgroundImage:
              "url('https://i.pinimg.com/1200x/b0/16/40/b016407e99debf0bdc0136d339751f44.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          {/* Dark overlay */}
          <div className="absolute inset-0 bg-black/75" />

          {/* Centered Content */}
          <div className="relative flex min-h-[90vh] items-center justify-center px-6 text-center">
            <div className="max-w-2xl text-white">
              <p className="text-[15px] uppercase tracking-[0.4em] text-white/60">
                VELOURA
              </p>

              <h1 className="mt-6 text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight">
                Crafted to linger.
              </h1>

              <p className="mt-6 text-sm sm:text-base leading-relaxed text-white/70">
                Minimal, intimate fragrances designed to feel clean,
                personal, and unmistakably present.
              </p>

              <div className="mt-8">
                <a
                  href="/home"
                  className=" pt-10000 inline-flex items-center justify-center border border-white px-9 py-9 text-[15px] uppercase tracking-[0.3em] text-white transition hover:bg-white hover:text-black"
                >
                  Shop Now
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
};

export default About;
