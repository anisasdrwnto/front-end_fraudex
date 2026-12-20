"use client";

import { useState } from "react";
import { ChevronDown, Download } from "lucide-react";
import {
  fetchSemuaDeteksi,
  useAdminDeteksi,
  useAdminStats,
} from "@/store/queries/useAdminQueries";
import { StatsCards } from "@/components/features/admin/StatsCards";
import { AnalyticsChart } from "@/components/features/admin/AnalyticsChart";
import { DeteksiTable } from "@/components/features/admin/DeteksiTable";

const PAGE_SIZE = 5;

const labelKategori = { berbahaya: "Penipuan", waspada: "Waspada", aman: "Normal" } as const;

function csvCell(v: string | number) {
  return `"${String(v).replace(/"/g, '""')}"`;
}

export default function AdminDashboardPage() {
  const { data, isLoading, isError, error } = useAdminStats();
  const [page, setPage] = useState(0);
  const deteksi = useAdminDeteksi(page, PAGE_SIZE);
  const [menuExport, setMenuExport] = useState(false);
  const [exporting, setExporting] = useState(false);

  const normalCount = data?.normalCount ?? 0;
  const suspiciousCount = data?.suspiciousCount ?? 0;
  const fraudCount = data?.fraudCount ?? 0;
  const totalAll = data?.totalSms ?? 0;

  const exportCsv = async () => {
    setMenuExport(false);
    setExporting(true);
    try {
      const semua = await fetchSemuaDeteksi();
      const baris = [
        ["ID Deteksi", "Pengguna", "Pesan SMS", "Kategori", "Skor Kepercayaan (%)", "Tanggal"],
        ...semua.map((d) => [d.id, d.user, d.pesan, labelKategori[d.kategori], d.skor, d.tanggal]),
      ];
      const csv = "\uFEFF" + baris.map((r) => r.map(csvCell).join(",")).join("\r\n");
      const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `laporan-deteksi-${new Date().toLocaleDateString("sv-SE")}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setExporting(false);
    }
  };

  const exportPdf = () => {
    setMenuExport(false);
    window.print(); // pilih "Save as PDF" di dialog print
  };

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0D47A1] dark:text-blue-300">
            Dashboard Admin
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Ringkasan hasil deteksi SMS pengguna dan ekspor laporan teranalisis.
          </p>
        </div>

        <div className="relative print:hidden">
          <button
            type="button"
            onClick={() => setMenuExport((v) => !v)}
            disabled={exporting}
            className="flex items-center gap-2 bg-[#0D47A1] hover:bg-[#0B3D8C] disabled:opacity-60 text-white text-xs font-bold px-4 py-2.5 rounded-lg cursor-pointer"
          >
            <Download size={14} />
            {exporting ? "Menyiapkan..." : "Export Laporan"}
            <ChevronDown size={14} />
          </button>
          {menuExport && (
            <div className="absolute right-0 mt-1 w-44 bg-white dark:bg-[#111827] border border-[#E3E9F5] dark:border-white/10 rounded-lg shadow-lg z-10 overflow-hidden">
              <button
                type="button"
                onClick={exportCsv}
                className="w-full text-left px-4 py-2.5 text-xs font-semibold hover:bg-[#F0F5FD] dark:hover:bg-white/5"
              >
                Unduh CSV
              </button>
              <button
                type="button"
                onClick={exportPdf}
                className="w-full text-left px-4 py-2.5 text-xs font-semibold hover:bg-[#F0F5FD] dark:hover:bg-white/5"
              >
                Simpan sebagai PDF
              </button>
            </div>
          )}
        </div>
      </div>

      {isLoading && <p className="text-sm text-gray-500">Memuat statistik...</p>}
      {isError && (
        <p className="text-sm text-red-600">
          {(error as Error).message}. Pastikan backend menyala dan Anda masuk sebagai admin.
        </p>
      )}

      <StatsCards
        normalCount={normalCount}
        suspiciousCount={suspiciousCount}
        fraudCount={fraudCount}
      />
      <AnalyticsChart
        normalCount={normalCount}
        suspiciousCount={suspiciousCount}
        fraudCount={fraudCount}
        totalAll={totalAll}
      />

      {deteksi.isError && (
        <p className="text-sm text-red-600">{(deteksi.error as Error).message}</p>
      )}
      <DeteksiTable
        items={deteksi.data?.items ?? []}
        total={deteksi.data?.total ?? 0}
        page={page}
        size={PAGE_SIZE}
        loading={deteksi.isLoading}
        onPage={setPage}
      />
    </div>
  );
}