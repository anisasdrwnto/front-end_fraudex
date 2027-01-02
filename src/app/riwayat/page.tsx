"use client";

import React, { useState, useEffect } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { HistoryItemCard } from "@/components/features/sms-checker/HistoryItemCard";
import { getAccessToken } from "@/lib/auth-storage";
import { Trash2 } from "lucide-react";

const API = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000")
  .replace(/\/+$/, "")
  .replace(/\/api\/v1$/, "") + "/api/v1";

const STATUS = {
  aman: "Normal",
  waspada: "Waspada",
  berbahaya: "Penipuan",
} as const;

interface RiwayatApi {
  id_deteksi: string;
  isi_pesan: string;
  tingkat_risiko: keyof typeof STATUS;
  skor_kepercayaan: number;
  kata_highlight: string[] | null;
  tanggal_deteksi: string;
}

const toItem = (r: RiwayatApi) => ({
  id: r.id_deteksi,
  date:
    new Date(r.tanggal_deteksi).toLocaleString("id-ID", {
      dateStyle: "long",
      timeStyle: "short",
      timeZone: "Asia/Jakarta",
    }) + " WIB",
  status: STATUS[r.tingkat_risiko],
  confidence: Math.round(r.skor_kepercayaan * 100),
  message: r.isi_pesan,
  keywords: r.kata_highlight ?? [],
});

export default function RiwayatPage() {
  const [currentUser] = useState<{ name: string; role: string } | null>(null);
  const [items, setItems] = useState<ReturnType<typeof toItem>[]>([]);
  const [info, setInfo] = useState("Memuat riwayat...");

  useEffect(() => {
    const token = getAccessToken();
    if (!token) {
      window.location.replace("/login");
      return;
    }
    fetch(`${API}/riwayat?limit=100`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (res.status === 401) return setInfo("Sesi berakhir. Silakan masuk lagi.");
        if (!res.ok) throw new Error();
        const data: RiwayatApi[] = await res.json();
        setItems(data.map(toItem));
        setInfo(data.length ? "" : "Belum ada riwayat pengecekan.");
      })
      .catch(() => setInfo("Gagal memuat riwayat."));
  }, []);

  const hapus = async (id: string) => {
    if (!confirm("Hapus riwayat ini?")) return;
    try {
      const res = await fetch(`${API}/riwayat/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${getAccessToken()}` },
      });
      if (!res.ok) return alert(`Gagal menghapus (${res.status}).`);
      setItems((lama) => lama.filter((item) => item.id !== id));
    } catch {
      alert("Tidak bisa terhubung ke server.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="bg-[#0C134F] text-white pb-20 pt-4">
        <Navbar initialUser={currentUser} />
        <div className="max-w-4xl w-full mx-auto px-6 mt-28">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">Riwayat Pengecekan SMS</h1>
          <p className="text-indigo-200 text-sm md:text-base">
            Berikut adalah daftar pesan SMS yang pernah Anda analisis beserta hasil klasifikasi risikonya.
          </p>
        </div>
      </div>

      <main className="flex-1 max-w-4xl w-full mx-auto px-6 -mt-8 pb-20 z-10">
        <div className="space-y-4">
          {info && <p className="bg-white rounded-xl p-4 text-sm text-gray-600 shadow">{info}</p>}
          {items.map((item) => (
            <div key={item.id} className="flex items-start gap-2">
              <div className="flex-1 min-w-0">
                <HistoryItemCard item={item} />
              </div>
              <button
                type="button"
                onClick={() => hapus(item.id)}
                aria-label="Hapus riwayat"
                className="mt-5 p-3 rounded-xl bg-white shadow text-red-600 hover:bg-red-50 cursor-pointer"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      </main>

      <Footer onOpenReview={() => {}} />
    </div>
  );
}