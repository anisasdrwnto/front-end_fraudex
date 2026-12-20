import type { DeteksiAdmin } from "@/store/queries/useAdminQueries";

const badge: Record<DeteksiAdmin["kategori"], { label: string; cls: string; skor: string }> = {
  berbahaya: {
    label: "Penipuan",
    cls: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
    skor: "text-red-700 dark:text-red-300",
  },
  waspada: {
    label: "Waspada",
    cls: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
    skor: "text-amber-700 dark:text-amber-300",
  },
  aman: {
    label: "Normal",
    cls: "bg-green-200 text-green-800 dark:bg-green-900/40 dark:text-green-300",
    skor: "text-green-700 dark:text-green-300",
  },
};

interface Props {
  items: DeteksiAdmin[];
  total: number;
  page: number;
  size: number;
  loading: boolean;
  onPage: (p: number) => void;
}

export function DeteksiTable({ items, total, page, size, loading, onPage }: Props) {
  const adaBerikut = (page + 1) * size < total;

  return (
    <div className="bg-white dark:bg-[#111827] border border-[#E3E9F5] dark:border-white/10 rounded-2xl shadow-sm overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-5 pb-3">
        <div>
          <h3 className="text-sm font-bold text-[#0D47A1] dark:text-blue-300">Laporan Deteksi Pengguna</h3>
          <p className="text-[11px] text-gray-500 dark:text-gray-400">
            Data tabel siap ekspor ke format CSV atau PDF.
          </p>
        </div>
        <span className="self-start text-[10px] font-semibold bg-[#E8F1FD] text-[#0D47A1] dark:bg-white/10 dark:text-blue-200 px-3 py-1 rounded-full">
          Menampilkan {items.length} dari {total} data
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-[#F0F5FD] dark:bg-white/5 text-gray-600 dark:text-gray-300">
              {["ID Deteksi", "Pengguna", "Cuplikan Pesan SMS", "Kategori", "Skor Kepercayaan", "Tanggal"].map((h) => (
                <th key={h} className="px-5 py-2.5 font-semibold whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E3E9F5] dark:divide-white/10">
            {items.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-gray-500 dark:text-gray-400">
                  {loading ? "Memuat data..." : "Belum ada data deteksi."}
                </td>
              </tr>
            )}
            {items.map((d) => {
              const b = badge[d.kategori];
              return (
                <tr key={d.id} className="hover:bg-[#F8FAFF] dark:hover:bg-white/5">
                  <td className="px-5 py-3 font-mono font-bold whitespace-nowrap">{d.id}</td>
                  <td className="px-5 py-3 whitespace-nowrap">{d.user}</td>
                  <td className="px-5 py-3 max-w-[280px]">
                    <p className="line-clamp-2 text-gray-600 dark:text-gray-300">{d.pesan}</p>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${b.cls}`}>
                      {b.label}
                    </span>
                  </td>
                  <td className={`px-5 py-3 font-mono font-bold ${b.skor}`}>{d.skor}%</td>
                  <td className="px-5 py-3 font-mono whitespace-nowrap text-gray-600 dark:text-gray-300">
                    {d.tanggal}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="print:hidden flex items-center justify-end gap-2 px-5 py-3 border-t border-[#E3E9F5] dark:border-white/10">
        <button
          type="button"
          disabled={page === 0}
          onClick={() => onPage(page - 1)}
          className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#D5D9E0] dark:border-white/15 disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-white/5"
        >
          Sebelumnya
        </button>
        <button
          type="button"
          disabled={!adaBerikut}
          onClick={() => onPage(page + 1)}
          className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#0D47A1] text-white disabled:opacity-40 hover:bg-[#0B3D8C]"
        >
          Berikutnya
        </button>
      </div>
    </div>
  );
}