"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminFetch } from "@/store/queries/useAdminQueries";
import { btnPrimary, inputCls, labelCls } from "@/components/features/admin/AdminModal";

// ---- API: SESUAIKAN dengan routers/profil.py (cek di http://localhost:8000/docs) ----
const PROFIL_PATH = "/profil"; // GET ambil, PUT ubah nama
const SANDI_PATH = "/profil/sandi"; // PUT ubah sandi
// -------------------------------------------------------------------------------------

interface ProfilAdmin {
  nama: string;
  email: string;
}

function useProfilAdmin() {
  return useQuery<ProfilAdmin>({
    queryKey: ["admin", "profil"],
    queryFn: async () => {
      const d = await adminFetch<Record<string, string>>(PROFIL_PATH);
      return { nama: d.nama ?? d.name ?? "", email: d.email ?? "" };
    },
  });
}

export default function ProfilAdminPage() {
  const qc = useQueryClient();
  const { data, isLoading, isError, error } = useProfilAdmin();
  const [nama, setNama] = useState("");
  const [sandi, setSandi] = useState("");
  const [pesan, setPesan] = useState<{ ok: boolean; teks: string } | null>(null);

  useEffect(() => {
    if (data) setNama(data.nama);
  }, [data]);

  const simpan = useMutation({
    mutationFn: async () => {
      if (nama.trim().length < 2) throw new Error("Nama minimal 2 karakter.");
      if (sandi && sandi.length < 8) throw new Error("Kata sandi baru minimal 8 karakter.");
      await adminFetch(PROFIL_PATH, {
        method: "PUT",
        body: JSON.stringify({ nama: nama.trim(), name: nama.trim() }),
      });
      if (sandi) {
        await adminFetch(SANDI_PATH, {
          method: "PUT",
          body: JSON.stringify({ sandi_baru: sandi, password_baru: sandi }),
        });
      }
    },
    onSuccess: () => {
      setSandi("");
      setPesan({ ok: true, teks: "Perubahan berhasil disimpan." });
      qc.invalidateQueries({ queryKey: ["admin", "profil"] });
    },
    onError: (e: Error) => setPesan({ ok: false, teks: e.message }),
  });

  const inisial = (data?.nama || "A").charAt(0).toUpperCase();

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#0D47A1] dark:text-blue-300">
          Edit Profil Admin
        </h1>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Perbarui informasi akun administrator Fraudex Anda.
        </p>
      </div>

      {isError && <p className="text-sm text-red-600">{(error as Error).message}</p>}

      <div className="max-w-lg bg-white dark:bg-[#111827] border border-[#E3E9F5] dark:border-white/10 rounded-2xl shadow-sm p-5">
        <div className="flex items-center gap-3 pb-4 mb-4 border-b border-[#E3E9F5] dark:border-white/10">
          <span className="w-10 h-10 rounded-full bg-[#E8F1FD] text-[#0D47A1] dark:bg-white/10 dark:text-blue-200 font-extrabold flex items-center justify-center">
            {inisial}
          </span>
          <div>
            <p className="text-sm font-bold">{data?.nama ?? (isLoading ? "Memuat..." : "-")}</p>
            <p className="text-[11px] text-gray-500 dark:text-gray-400">Administrator Fraudex</p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <label className={labelCls} htmlFor="p-nama">
              Nama Lengkap
            </label>
            <input id="p-nama" className={inputCls} value={nama} maxLength={100} onChange={(e) => setNama(e.target.value)} />
          </div>
          <div>
            <label className={labelCls} htmlFor="p-email">
              Email Admin
            </label>
            <input id="p-email" className={inputCls} value={data?.email ?? ""} disabled readOnly />
          </div>
          <div>
            <label className={labelCls} htmlFor="p-sandi">
              Kata Sandi Baru
            </label>
            <input
              id="p-sandi"
              type="password"
              autoComplete="new-password"
              className={inputCls}
              placeholder="Masukkan kata sandi baru (opsional)"
              maxLength={64}
              value={sandi}
              onChange={(e) => setSandi(e.target.value)}
            />
          </div>

          {pesan && (
            <p className={`text-xs ${pesan.ok ? "text-green-700 dark:text-green-400" : "text-red-600"}`}>
              {pesan.teks}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setPesan(null);
                simpan.mutate();
              }}
              disabled={simpan.isPending || isLoading}
              className={btnPrimary}
            >
              {simpan.isPending ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}