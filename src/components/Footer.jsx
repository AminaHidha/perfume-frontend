import React from "react";

const Footer = () => {
  return (
    <footer className="bg-black text-white min-h-[30vh] flex items-center justify-center">
      
      <div className="w-full max-w-7xl px-6 text-center">
        
        {/* Top Divider */}
        <div className="h-px w-full bg-white/10 mb-16" />

        {/* Main Content */}
        <div className="flex flex-col items-center">
          
          {/* Brand */}
          <h2 className="text-3xl md:text-4xl tracking-[0.6em] font-light">
            VELOURA
          </h2>

          {/* Tagline */}
          <p className="mt-6 max-w-xl text-base text-white/60 leading-relaxed">
            Minimal, intimate fragrances crafted with precision,
            clarity, and quiet confidence.
          </p>

          {/* Links */}
          <div className="mt-12 flex flex-wrap justify-center gap-12 text-sm uppercase tracking-[0.3em] text-white/70">
            <a href="/home" className="hover:text-white transition">
              Shop
            </a>
            <a href="/about" className="hover:text-white transition">
              About
            </a>
            <a href="/contact" className="hover:text-white transition">
              Contact
            </a>
          </div>
        </div>

        {/* Bottom Divider */}
        <div className="h-px w-full bg-white/10 mt-20 mb-8" />

        {/* Copyright */}
        <p className="text-xs text-white/50 tracking-widest">
          © {new Date().getFullYear()} Veloura. All rights reserved.
        </p>

      </div>
    </footer>
  );
};

export default Footer;
