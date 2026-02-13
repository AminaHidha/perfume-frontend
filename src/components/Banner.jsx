import React, { useState, useEffect } from "react";

const bannerData = [
  {
    id: 1,
    image:
      "https://images.pexels.com/photos/13142403/pexels-photo-13142403.jpeg",
  },
  {
    id: 2,
    image:
      "https://images.pexels.com/photos/10873814/pexels-photo-10873814.jpeg",
  },
  {
    id: 3,
    image:
      "https://images.pexels.com/photos/7814724/pexels-photo-7814724.jpeg",
  },
];

const Banner = () => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % bannerData.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative h-[92vh] w-full overflow-hidden bg-black">
      {bannerData.map((slide, index) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            index === current ? "opacity-100 z-10" : "opacity-0"
          }`}
        >
          {/* BG */}
          <div
            className="h-full w-full bg-cover bg-center"
            style={{ backgroundImage: `url(${slide.image})` }}
          />

          {/* Soft luxury wash */}
          <div className="absolute inset-0 bg-black/35" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/10 to-black/35" />

          {/* CENTERED CONTENT (like reference) */}
          <div className="absolute inset-0 flex items-center justify-center px-6">
            <div className="text-center text-white max-w-3xl">
              {/* Brand / Title */}
              <h1 className="text-5xl md:text-7xl font-light tracking-[0.22em] uppercase">
                VELOURA
              </h1>

              {/* Divider line */}
              <div className="mx-auto mt-5 h-px w-24 bg-white/60" />

              {/* Subtitle (2 lines look) */}
              <p className="mt-8 text-base md:text-lg text-white/80 leading-relaxed tracking-wide">
                Where timeless elegance meets contemporary design. Discover
                fragrances
                <br className="hidden md:block" />
                that define sophistication.
              </p>

              {/* Button */}
              <div className="mt-10">
                <button className=" mt-10 px-10 py-3 border border-white/60 text-xs md:text-sm tracking-[0.28em] uppercase hover:bg-white hover:text-black transition">
                  Explore Collection
                </button>
              </div>

              {/* Down arrow */}
              <div className="mt-12 flex justify-center">
                <span className="text-white/70 text-2xl leading-none">↓</span>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Dots */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3 z-20">
        {bannerData.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrent(index)}
            className={`h-2 rounded-full transition-all duration-300 ${
              index === current
                ? "w-8 bg-yellow-500"
                : "w-2 bg-white/40 hover:bg-white/70"
            }`}
          />
        ))}
      </div>
    </section>
  );
};

export default Banner;










