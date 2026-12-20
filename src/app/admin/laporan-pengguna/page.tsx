"use client";

import { useMemo, useState } from "react";
import { CircleCheck, ClipboardList, MessagesSquare, Search, Star, Trash2 } from "lucide-react";
import type { FeedbackItem } from "@/data/usersFeedback";
import {
  useAdminFeedback,
  useDeleteFeedback,
  useUpdateFeedback,
} from "@/store/queries/useAdminQueries";
import {
  AdminModal,
  ConfirmDialog,
  btnGhost,
  btnPrimary,
  inputCls,
  labelCls,
} from "@/components/features/admin/AdminModal";

type Status = FeedbackItem["status"];
const STATUS_LIST = ["Menunggu", "Ditinjau", "Ditindaklanjuti"] as Status[];
type Filter = "Semua" | "Menunggu" | "Ditinjau";

const badgeStatus: Record<string, string> = {
  Menunggu: "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300",
  Ditinjau: "bg-[#E8F1FD] text-[#0D47A1] dark:bg-blue-900/40 dark:text-blue-300",
  Ditindaklanjuti: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
};

const kartuCls =
  "border rounded-2xl p-4 shadow-sm flex items-center justify-between";

function Bintang({ n }: Readonly<{ n: number }>) {
  return (
    <span className="flex gap-0.5" role="img" aria-label={`${n} dari 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={13}
          className={i <= n ? "fill-amber-400 text-amber-400" : "text-gray-300 dark:text-gray-600"}
        />
      ))}
    </span>
  );
}

function ReviewForm({
  item,
  onClose,
}: Readonly<{ item: FeedbackItem; onClose: () => void }>) {
  const update = useUpdateFeedback();
  const [status, setStatus] = useState<Status>(item.status);
  const [tanggapan, setTanggapan] = useState(item.tanggapan);

  const simpan = () =>
    update.mutate({ id: item.id, status, tanggapan }, { onSuccess: onClose });

  return (
    <div className="flex flex-col gap-3">
      <div>
        <span className={labelCls}>Pelapor</span>
        <input className={inputCls} value={item.user} disabled readOnly />
      </div>
      <div>
        <span className={labelCls}>Rating</span>
        <div className={`${inputCls} flex items-center`}>
          <Bintang n={item.rating} />
        </div>
      </div>
      <div>
        <span className={labelCls}>Catatan Feedback</span>
        <textarea className={inputCls} rows={3} value={item.catatan} disabled readOnly />
      </div>
      <div>
        <label className={labelCls} htmlFor="ubah-status">
          Ubah Status
        </label>
        <select
          id="ubah-status"
          className={inputCls}
          value={status}
          onChange={(e) => setStatus(e.target.value as Status)}
        >
          {STATUS_LIST.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className={labelCls} htmlFor="tanggapan">
          Tanggapan Admin
        </label>
        <textarea
          id="tanggapan"
          className={inputCls}
          rows={3}
          maxLength={1000}
          placeholder="Ketik tanggapan atau tindak lanjut di sini..."
          value={tanggapan}
          onChange={(e) => setTanggapan(e.target.value)}
        />
      </div>
      {update.isError && <p className="text-xs text-red-600">{(update.error as Error).message}</p>}
      <div className="flex justify-end gap-2 mt-1">
        <button type="button" onClick={onClose} className={btnGhost}>
          Batal
        </button>
        <button type="button" onClick={simpan} disabled={update.isPending} className={btnPrimary}>
          {update.isPending ? "Menyimpan..." : "Simpan Perubahan"}
        </button>
      </div>
    </div>
  );
}

export default function LaporanPenggunaPage() {
  const { data = [], isLoading, isError, error } = useAdminFeedback();
  const hapus = useDeleteFeedback();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("Semua");
  const [tinjau, setTinjau] = useState<FeedbackItem | null>(null);
  const [target, setTarget] = useState<FeedbackItem | null>(null);

  const menunggu = data.filter((f) => f.status === "Menunggu").length;
  const sudah = data.length - menunggu;

  const tampil = useMemo(() => {
    const kata = q.trim().toLowerCase();
    return data.filter((f) => {
      if (filter === "Menunggu" && f.status !== "Menunggu") return false;
      if (filter === "Ditinjau" && f.status === "Menunggu") return false;
      if (!kata) return true;
      return f.user.toLowerCase().includes(kata) || f.catatan.toLowerCase().includes(kata);
    });
  }, [data, q, filter]);

  const konfirmasiHapus = () => {
    if (!target) return;
    hapus.mutate(target.id, { onSuccess: () => setTarget(null) });
  };

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0D47A1] dark:text-blue-300">
            Manajemen Laporan Pengguna
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Tinjau ulasan, rating, dan tanggapan untuk masukan pengguna Fraudex.
          </p>
        </div>
        <span className="shrink-0 text-[10px] font-semibold bg-[#E8F1FD] text-[#0D47A1] dark:bg-white/10 dark:text-blue-200 px-3 py-1 rounded-full">
          Total {data.length} Masukan
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className={`${kartuCls} bg-white dark:bg-[#111827] border-[#E3E9F5] dark:border-white/10`}>
          <div>
            <p className="text-[10px] font-semibold text-gray-600 dark:text-gray-400">Total Masukan</p>
            <p className="text-2xl font-extrabold text-[#0D47A1] dark:text-blue-300">{data.length}</p>
          </div>
          <span className="w-9 h-9 rounded-full bg-[#E8F1FD] text-[#0D47A1] dark:bg-white/10 dark:text-blue-200 flex items-center justify-center">
            <MessagesSquare size={16} />
          </span>
        </div>
        <div className={`${kartuCls} bg-[#FDE6D2] border-orange-300/70 dark:bg-orange-950/40 dark:border-orange-800/50`}>
          <div>
            <p className="text-[10px] font-semibold text-orange-900 dark:text-orange-300">Menunggu Tinjauan</p>
            <p className="text-2xl font-extrabold text-orange-800 dark:text-orange-300">{menunggu}</p>
          </div>
          <span className="w-9 h-9 rounded-full bg-orange-200 text-orange-800 dark:bg-orange-800/60 dark:text-orange-200 flex items-center justify-center">
            <ClipboardList size={16} />
          </span>
        </div>
        <div className={`${kartuCls} bg-[#C9F7D6] border-green-300/70 dark:bg-green-950/40 dark:border-green-800/50`}>
          <div>
            <p className="text-[10px] font-semibold text-green-800 dark:text-green-300">Sudah Ditinjau</p>
            <p className="text-2xl font-extrabold text-green-700 dark:text-green-300">{sudah}</p>
          </div>
          <span className="w-9 h-9 rounded-full bg-green-400/70 text-green-800 dark:bg-green-800/60 dark:text-green-200 flex items-center justify-center">
            <CircleCheck size={16} />
          </span>
        </div>
      </div>

      {isError && <p className="text-sm text-red-600">{(error as Error).message}</p>}

      <div className="bg-white dark:bg-[#111827] border border-[#E3E9F5] dark:border-white/10 rounded-2xl shadow-sm overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4">
          <div className="relative sm:w-72">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              className={`${inputCls} pl-9 bg-[#F0F5FD] dark:bg-white/5`}
              placeholder="Cari pengguna atau catatan..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <div className="flex gap-1.5">
            {(["Semua", "Menunggu", "Ditinjau"] as Filter[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-full text-[10px] font-bold cursor-pointer ${
                  filter === f
                    ? "bg-[#0D47A1] text-white"
                    : "bg-[#E8F1FD] text-[#0D47A1] dark:bg-white/10 dark:text-blue-200"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#F0F5FD] dark:bg-white/5 text-gray-600 dark:text-gray-300">
                {["ID Feedback", "Pengguna", "Rating", "Catatan", "Tanggapan Admin", "Status", "Aksi"].map((h) => (
                  <th
                    key={h}
                    className={`px-4 py-2.5 font-semibold whitespace-nowrap ${h === "Aksi" ? "text-right" : ""}`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3E9F5] dark:divide-white/10">
              {tampil.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-gray-500 dark:text-gray-400">
                    {isLoading ? "Memuat data..." : "Tidak ada masukan yang cocok."}
                  </td>
                </tr>
              )}
              {tampil.map((f) => (
                <tr key={f.id} className="hover:bg-[#F8FAFF] dark:hover:bg-white/5">
                  <td className="px-4 py-3 font-mono font-bold whitespace-nowrap">{f.id}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{f.user}</td>
                  <td className="px-4 py-3">
                    <Bintang n={f.rating} />
                  </td>
                  <td className="px-4 py-3 max-w-[200px] truncate">{f.catatan}</td>
                  <td className="px-4 py-3 max-w-[200px] truncate">
                    {f.tanggapan ? (
                      f.tanggapan
                    ) : (
                      <i className="text-gray-400">Belum ada respons</i>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${badgeStatus[f.status] ?? ""}`}>
                      {f.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setTinjau(f)}
                        className="px-3 py-1 rounded-md border border-[#D5D9E0] dark:border-white/15 text-[11px] font-semibold hover:bg-gray-50 dark:hover:bg-white/5 cursor-pointer"
                      >
                        Tinjau
                      </button>
                      <button
                        type="button"
                        aria-label={`Hapus ${f.id}`}
                        onClick={() => setTarget(f)}
                        className="w-7 h-7 rounded-md bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-300 flex items-center justify-center hover:bg-red-200 cursor-pointer"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="px-4 py-3 text-[11px] text-gray-500 dark:text-gray-400 border-t border-[#E3E9F5] dark:border-white/10 bg-[#F8FAFF] dark:bg-white/5">
          Menampilkan {tampil.length} dari {data.length} masukan pengguna
        </p>
      </div>

      <AdminModal open={tinjau !== null} title="Tinjau Laporan" onClose={() => setTinjau(null)}>
        {tinjau && <ReviewForm key={tinjau.id} item={tinjau} onClose={() => setTinjau(null)} />}
      </AdminModal>

      <ConfirmDialog
        open={target !== null}
        title="Hapus laporan?"
        message={`Laporan ${target?.id ?? ""} dari ${target?.user ?? ""} akan dihapus permanen.`}
        confirmLabel="Hapus"
        loading={hapus.isPending}
        error={hapus.isError ? (hapus.error as Error).message : null}
        onCancel={() => {
          hapus.reset();
          setTarget(null);
        }}
        onConfirm={konfirmasiHapus}
      />
    </div>
  );
}