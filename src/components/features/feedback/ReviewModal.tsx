"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Quantico } from "next/font/google";
import { getAccessToken } from "@/lib/auth-storage";

const quantico = Quantico({ weight: ["400", "700"], subsets: ["latin"], display: "swap" });

const API = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000")
  .replace(/\/+$/, "")
  .replace(/\/api\/v1$/, "") + "/api/v1";

const RATINGS = [
  { emoji: "😫", label: "Sangat Buruk" },
  { emoji: "😟", label: "Buruk" },
  { emoji: "😐", label: "Biasa Saja" },
  { emoji: "😊", label: "Baik" },
  { emoji: "😍", label: "Luar Biasa" },
];

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ReviewModal({ isOpen, onClose }: ReviewModalProps) {
  const [rating, setRating] = useState(0);
  const [idDeteksi, setIdDeteksi] = useState("");
  const [catatan, setCatatan] = useState("");
  const [dihubungi, setDihubungi] = useState(false);
  const [riset, setRiset] = useState(false);
  const [sending, setSending] = useState(false);
  const [riwayat, setRiwayat] = useState<{ id_deteksi: string; isi_pesan: string }[]>([]);

  useEffect(() => {
    const token = getAccessToken();
    if (!isOpen || !token) return;
    fetch(`${API}/riwayat`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => (res.ok ? res.json() : []))
      .then(setRiwayat)
      .catch(() => setRiwayat([]));
  }, [isOpen]);

  if (!isOpen) return null;

  const kirim = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = getAccessToken();
    if (!token) return alert("Silakan masuk dulu untuk mengirim ulasan.");
    if (!rating) return alert("Pilih penilaian dulu.");

    setSending(true);
    try {
      const res = await fetch(`${API}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          rating,
          id_deteksi: idDeteksi || null,
          catatan_feedback: catatan,
          boleh_dihubungi: dihubungi,
          gabung_riset: riset,
        }),
      });
      if (!res.ok) return alert(`Gagal mengirim ulasan (${res.status}).`);
      alert("Ulasan terkirim. Terima kasih!");
      setRating(0);
      setIdDeteksi("");
      setCatatan("");
      onClose();
    } catch {
      alert("Tidak bisa terhubung ke server.");
    } finally {
      setSending(false);
    }
  };

  const field = "w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#93A5FF] bg-white";

  return (
    <div className="fixed inset-0 bg-black/40 z-[60] flex items-center justify-center p-4 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-lg p-6 md:p-8 relative my-8 shadow-2xl text-gray-900 text-left">
        <button type="button" onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-800 cursor-pointer">
          <X size={24} />
        </button>

        <h3 className={`${quantico.className} text-2xl font-bold text-[#0B0A33] mb-1`}>Berikan Ulasan</h3>
        <p className="text-gray-600 text-sm mb-6">Bagaimana pendapat Anda mengenai pengalaman pengecekan SMS di Fraudex?</p>

        <form className="flex flex-col gap-5" onSubmit={kirim}>
          <div className="flex justify-between gap-2">
            {RATINGS.map((item, idx) => (
              <button
                key={item.label}
                type="button"
                onClick={() => setRating(idx + 1)}
                className={`flex-1 flex flex-col items-center gap-2 p-2 border rounded-xl cursor-pointer ${
                  rating === idx + 1 ? "border-[#93A5FF] bg-blue-50 ring-2 ring-[#93A5FF]" : "border-gray-200"
                }`}
              >
                <span className="text-2xl md:text-3xl">{item.emoji}</span>
                <span className="text-[9px] md:text-[10px] text-gray-500 whitespace-nowrap">{item.label}</span>
              </button>
            ))}
          </div>

          <select value={idDeteksi} onChange={(e) => setIdDeteksi(e.target.value)} className={field}>
            <option value="">-- Pilih SMS terkait (opsional) --</option>
            {riwayat.map((r) => (
              <option key={r.id_deteksi} value={r.id_deteksi}>
                {r.isi_pesan.slice(0, 40)}
              </option>
            ))}
          </select>

          <textarea
            rows={4}
            maxLength={1000}
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            placeholder="Tuliskan ulasan atau alasan kamu di sini..."
            className={`${field} resize-none`}
          />

          <label className="flex items-start gap-3 text-sm text-gray-700">
            <input type="checkbox" checked={dihubungi} onChange={(e) => setDihubungi(e.target.checked)} />
            Saya mungkin dihubungi terkait ulasan ini.
          </label>
          <label className="flex items-start gap-3 text-sm text-gray-700">
            <input type="checkbox" checked={riset} onChange={(e) => setRiset(e.target.checked)} />
            Saya ingin membantu peningkatan dengan bergabung dalam Grup Riset.
          </label>

          <p className="text-xs text-gray-500">Nama dan ulasan Anda dapat ditampilkan di testimoni setelah ditinjau admin.</p>
          
          <div className="flex justify-end">
            <button type="submit" disabled={sending} className="bg-[#0B0A33] text-white font-bold py-3 px-8 rounded-lg text-sm cursor-pointer disabled:opacity-50">
              {sending ? "Mengirim..." : "Kirim Ulasan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}