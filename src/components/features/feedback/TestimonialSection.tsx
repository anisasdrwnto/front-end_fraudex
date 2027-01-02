"use client";

import { useState, useEffect } from "react";
import { Star, ChevronLeft, ChevronRight } from "lucide-react";
import { Quantico } from "next/font/google";

const quantico = Quantico({ weight: ["400", "700"], subsets: ["latin"], display: "swap" });

const API = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000")
  .replace(/\/+$/, "")
  .replace(/\/api\/v1$/, "") + "/api/v1";

interface Testimoni {
  text: string;
  rating: number;
  name: string;
}

export function TestimonialSection() {
  const [data, setData] = useState<Testimoni[]>([]);
  const [slide, setSlide] = useState(0);
  const [perView, setPerView] = useState(3);

  useEffect(() => {
    const muat = () =>
      fetch(`${API}/feedback/testimoni`)
        .then((res) => (res.ok ? res.json() : Promise.reject()))
        .then(setData)
        .catch(() => {});
    muat();
    const timer = setInterval(muat, 15000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const ukur = () => setPerView(window.innerWidth >= 768 ? 3 : 1);
    ukur();
    window.addEventListener("resize", ukur);
    return () => window.removeEventListener("resize", ukur);
  }, []);

  const total = Math.max(1, data.length - perView + 1);
  const aktif = Math.min(slide, total - 1);

  useEffect(() => {
    const timer = setInterval(() => setSlide((s) => (s + 1) % total), 4000);
    return () => clearInterval(timer);
  }, [total]);

  const tombol = "w-12 h-12 rounded-full flex items-center justify-center cursor-pointer";

  return (
    <section id="testimoni" className="py-24 px-6 md:px-12 bg-gradient-to-br from-[#3A61C6] to-[#4C7EFB] text-white overflow-hidden">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-end mb-12 gap-6">
          <h2 className={`${quantico.className} text-3xl md:text-4xl font-bold`}>
            Apa Kata Mereka Mengenai <span className="text-orange-400">Fraudex?</span>
          </h2>
          <div className="flex gap-4">
            <button aria-label="Sebelumnya" onClick={() => setSlide((aktif - 1 + total) % total)} className={`${tombol} bg-white/20`}>
              <ChevronLeft size={24} />
            </button>
            <button aria-label="Berikutnya" onClick={() => setSlide((aktif + 1) % total)} className={`${tombol} bg-white text-[#3A61C6]`}>
              <ChevronRight size={24} />
            </button>
          </div>
        </div>

        {data.length === 0 && <p>Belum ada testimoni.</p>}

        <div
          className="flex gap-8 transition-transform duration-500"
          style={{ transform: `translateX(calc((100% + 2rem) * ${-aktif / perView}))` }}
        >
          {data.map((item, i) => (
            <div
              key={i}
              style={{ flex: `0 0 calc((100% - ${(perView - 1) * 2}rem) / ${perView})` }}
              className="bg-white p-8 rounded-2xl shadow-lg flex flex-col justify-between min-h-[260px] text-left"
            >
              <div>
                <div className="flex gap-1 text-yellow-400 mb-6">
                  {Array.from({ length: item.rating }).map((_, n) => (
                    <Star key={n} fill="currentColor" size={16} />
                  ))}
                </div>
                <p className="text-gray-700 text-sm leading-relaxed mb-8 break-words">{item.text}</p>
              </div>
              <div>
                <h4 className="font-bold text-sm text-[#0B0A33]">{item.name}</h4>
                <span className="text-xs text-gray-500">Pengguna Fraudex</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}