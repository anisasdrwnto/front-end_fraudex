import React from "react";
import { FeedbackList } from "@/components/features/admin/FeedbackList";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Manajemen Laporan Pengguna | Fraudex Admin",
  description: "Kelola umpan balik pengguna terkait akurasi deteksi Fraudex.",
};

export default function LaporanPenggunaPage() {
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Manajemen Laporan Pengguna</h1>
      <FeedbackList />
    </div>
  );
}