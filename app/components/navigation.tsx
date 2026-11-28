"use client";

import React, { useState, useEffect } from "react";
import { Bodoni_Moda } from "next/font/google";

const titleFont = Bodoni_Moda({ subsets: ["latin"], style: "italic", weight: "500" });

export function Navigation() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 80);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-[#07090e]/95 border-b border-white/10 py-3.5 shadow-2xl"
          : "bg-transparent py-5"
      }`}
    >
      <div className="relative max-w-7xl mx-auto px-4 sm:px-8 gap-3 flex items-center justify-between">
        {/* Brand Logo */}
        <a href="#hero" className="flex items-center gap-3 group focus:outline-none">
          <div className="relative w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-500 via-rose-500 to-indigo-500 p-[1.5px] transition-transform duration-300 group-hover:scale-105">
            <div className="w-full h-full bg-[#07090e] rounded-[7px] flex items-center justify-center">
              <span className="text-xs font-black tracking-tighter text-white">LM</span>
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-extrabold tracking-[0.22em] text-white uppercase group-hover:text-amber-400 transition-colors">
              LUMINA
            </span>
            <span className="text-[9px] uppercase tracking-[0.35em] text-white/50 -mt-0.5">
              Theme Park
            </span>
          </div>
        </a>

        {/* Journey title: centred from tablet width up, beside the logo on phones */}
        <p className="ml-auto mr-0 sm:mr-5 md:mr-0 md:absolute md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 flex flex-col items-end md:flex-row md:items-center gap-1.5 md:gap-4 whitespace-nowrap [text-shadow:0_1px_10px_rgba(0,0,0,0.8)]">
          <span className={`${titleFont.className} text-[13px] min-[400px]:text-[15px] md:text-lg italic leading-none text-white`}>
            A Cinematic Journey
          </span>
          <span aria-hidden="true" className="hidden md:block h-4 w-px bg-white/25" />
          <span className="flex items-center gap-2.5">
            {/* One mark per ride */}
            <span aria-hidden="true" className="flex gap-1">
              {["bg-amber-400", "bg-sky-400", "bg-rose-400", "bg-violet-400"].map((color) => (
                <span key={color} className={`h-[3px] w-3 rounded-full ${color}`} />
              ))}
            </span>
            <span className="text-[9px] md:text-[10px] font-semibold uppercase leading-none tracking-[0.28em] text-white/75">
              4 Rides
            </span>
          </span>
        </p>

        {/* Reset */}
        <div className="hidden sm:flex items-center md:ml-auto">
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="hidden sm:inline-flex items-center justify-center px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider text-white/80 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
          >
            Restart Journey
          </button>
        </div>
      </div>
    </header>
  );
}
