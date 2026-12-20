"use client";

import { useMemo, useState } from "react";
import { Pencil, Search, ShieldCheck, Trash2, UserCheck, UserPlus, Users } from "lucide-react";
import type { User } from "@/data/usersData";
import {
  useAdminUsers,
  useCreateUser,
  useDeleteUser,
  useUpdateUser,
} from "@/store/queries/useAdminQueries";
import {
  AdminModal,
  ConfirmDialog,
  btnGhost,
  btnPrimary,
  inputCls,
  labelCls,
} from "@/components/features/admin/AdminModal";

type Filter = "Semua" | "Admin" | "User";
type Role = "admin" | "user";

function AddForm({ onClose }: Readonly<{ onClose: () => void }>) {
  const create = useCreateUser();
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("user");
  const [err, setErr] = useState<string | null>(null);

  const simpan = () => {
    if (nama.trim().length < 2) {
      setErr("Nama minimal 2 karakter.");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setErr("Format email tidak valid.");
      return;
    }
    if (password.length < 8) {
      setErr("Kata sandi minimal 8 karakter.");
      return;
    }
    setErr(null);
    create.mutate(
      { nama: nama.trim(), email: email.trim(), password, role },
      { onSuccess: onClose },
    );
  };

  return (
    <div className="flex flex-col gap-3">
      <div>
        <label className={labelCls} htmlFor="a-nama">
          Nama Lengkap
        </label>
        <input id="a-nama" className={inputCls} value={nama} maxLength={100} onChange={(e) => setNama(e.target.value)} />
      </div>
      <div>
        <label className={labelCls} htmlFor="a-email">
          Email
        </label>
        <input id="a-email" type="email" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div>
        <label className={labelCls} htmlFor="a-pass">
          Kata Sandi
        </label>
        <input
          id="a-pass"
          type="password"
          autoComplete="new-password"
          className={inputCls}
          maxLength={64}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      <div>
        <label className={labelCls} htmlFor="a-role">
          Role
        </label>
        <select id="a-role" className={inputCls} value={role} onChange={(e) => setRole(e.target.value as Role)}>
          <option value="user">user</option>
          <option value="admin">admin</option>
        </select>
      </div>
      {(err || create.isError) && (
        <p className="text-xs text-red-600">{err ?? (create.error as Error).message}</p>
      )}
      <div className="flex justify-end gap-2 mt-1">
        <button type="button" onClick={onClose} className={btnGhost}>
          Batal
        </button>
        <button type="button" onClick={simpan} disabled={create.isPending} className={btnPrimary}>
          {create.isPending ? "Menyimpan..." : "Tambah Pengguna"}
        </button>
      </div>
    </div>
  );
}

function EditForm({ user, onClose }: Readonly<{ user: User; onClose: () => void }>) {
  const update = useUpdateUser();
  const [nama, setNama] = useState(user.nama);
  const [role, setRole] = useState<Role>(user.role as Role);

  const simpan = () => {
    if (nama.trim().length < 2) return;
    update.mutate({ id: user.id, nama: nama.trim(), role }, { onSuccess: onClose });
  };

  return (
    <div className="flex flex-col gap-3">
      <div>
        <label className={labelCls} htmlFor="u-nama">
          Nama Lengkap
        </label>
        <input id="u-nama" className={inputCls} value={nama} maxLength={100} onChange={(e) => setNama(e.target.value)} />
      </div>
      <div>
        <span className={labelCls}>Email</span>
        <input className={inputCls} value={user.email} disabled readOnly />
      </div>
      <div>
        <label className={labelCls} htmlFor="u-role">
          Role
        </label>
        <select id="u-role" className={inputCls} value={role} onChange={(e) => setRole(e.target.value as Role)}>
          <option value="user">user</option>
          <option value="admin">admin</option>
        </select>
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

export default function DataPenggunaPage() {
  const { data = [], isLoading, isError, error } = useAdminUsers();
  const hapus = useDeleteUser();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("Semua");
  const [edit, setEdit] = useState<User | null>(null);
  const [target, setTarget] = useState<User | null>(null);
  const [tambah, setTambah] = useState(false);

  const nAdmin = data.filter((u) => u.role === "admin").length;
  const nUser = data.length - nAdmin;

  const tampil = useMemo(() => {
    const kata = q.trim().toLowerCase();
    return data.filter((u) => {
      if (filter === "Admin" && u.role !== "admin") return false;
      if (filter === "User" && u.role !== "user") return false;
      if (!kata) return true;
      return u.nama.toLowerCase().includes(kata) || u.email.toLowerCase().includes(kata);
    });
  }, [data, q, filter]);

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0D47A1] dark:text-blue-300">
            Manajemen Data Pengguna
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Kelola akun admin dan pengguna terdaftar pada sistem Fraudex.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setTambah(true)}
          className={`${btnPrimary} shrink-0 flex items-center gap-2`}
        >
          <UserPlus size={14} /> Tambah Pengguna
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="border rounded-2xl p-4 shadow-sm flex items-center justify-between bg-white dark:bg-[#111827] border-[#E3E9F5] dark:border-white/10">
          <div>
            <p className="text-[10px] font-semibold text-gray-600 dark:text-gray-400">Total Akun Terdaftar</p>
            <p className="text-2xl font-extrabold text-[#0D47A1] dark:text-blue-300">{data.length}</p>
          </div>
          <span className="w-9 h-9 rounded-full bg-[#E8F1FD] text-[#0D47A1] dark:bg-white/10 dark:text-blue-200 flex items-center justify-center">
            <Users size={16} />
          </span>
        </div>
        <div className="border rounded-2xl p-4 shadow-sm flex items-center justify-between bg-[#E8F1FD] border-[#C9DBF5] dark:bg-blue-950/40 dark:border-blue-800/50">
          <div>
            <p className="text-[10px] font-semibold text-[#0D47A1] dark:text-blue-300">Role Admin</p>
            <p className="text-2xl font-extrabold text-[#0D47A1] dark:text-blue-300">{nAdmin}</p>
          </div>
          <span className="w-9 h-9 rounded-full bg-[#0D47A1] text-white flex items-center justify-center">
            <ShieldCheck size={16} />
          </span>
        </div>
        <div className="border rounded-2xl p-4 shadow-sm flex items-center justify-between bg-[#C9F7D6] border-green-300/70 dark:bg-green-950/40 dark:border-green-800/50">
          <div>
            <p className="text-[10px] font-semibold text-green-800 dark:text-green-300">Pengguna Aktif</p>
            <p className="text-2xl font-extrabold text-green-700 dark:text-green-300">{nUser}</p>
          </div>
          <span className="w-9 h-9 rounded-full bg-green-400/70 text-green-800 dark:bg-green-800/60 dark:text-green-200 flex items-center justify-center">
            <UserCheck size={16} />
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
              placeholder="Cari nama atau email..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <div className="flex gap-1.5">
            {(["Semua", "Admin", "User"] as Filter[]).map((f) => (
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
                {["ID", "Nama Lengkap", "Email", "Role", "Terdaftar", "Aksi"].map((h) => (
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
                  <td colSpan={6} className="px-4 py-10 text-center text-gray-500 dark:text-gray-400">
                    {isLoading ? "Memuat data..." : "Tidak ada pengguna yang cocok."}
                  </td>
                </tr>
              )}
              {tampil.map((u) => (
                <tr key={u.id} className="hover:bg-[#F8FAFF] dark:hover:bg-white/5">
                  <td className="px-4 py-3 font-mono font-bold whitespace-nowrap">{u.id}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{u.nama}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        u.role === "admin"
                          ? "bg-[#E8F1FD] text-[#0D47A1] dark:bg-blue-900/40 dark:text-blue-300"
                          : "bg-green-200 text-green-800 dark:bg-green-900/40 dark:text-green-300"
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono whitespace-nowrap text-gray-600 dark:text-gray-300">
                    {u.tanggal}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        aria-label={`Edit ${u.nama}`}
                        onClick={() => setEdit(u)}
                        className="w-7 h-7 flex items-center justify-center text-[#0D47A1] dark:text-blue-300 hover:bg-[#E8F1FD] dark:hover:bg-white/10 rounded-md cursor-pointer"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Hapus ${u.nama}`}
                        onClick={() => setTarget(u)}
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
          Menampilkan {tampil.length} dari {data.length} pengguna terdaftar
        </p>
      </div>

      <AdminModal open={tambah} title="Tambah Pengguna" onClose={() => setTambah(false)}>
        {tambah && <AddForm onClose={() => setTambah(false)} />}
      </AdminModal>

      <AdminModal open={edit !== null} title="Edit Pengguna" onClose={() => setEdit(null)}>
        {edit && <EditForm key={edit.id} user={edit} onClose={() => setEdit(null)} />}
      </AdminModal>

      <ConfirmDialog
        open={target !== null}
        title="Hapus pengguna?"
        message={`Akun ${target?.nama ?? ""} (${target?.email ?? ""}) akan dihapus permanen beserta data terkaitnya.`}
        confirmLabel="Hapus"
        loading={hapus.isPending}
        error={hapus.isError ? (hapus.error as Error).message : null}
        onCancel={() => {
          hapus.reset();
          setTarget(null);
        }}
        onConfirm={() => {
          if (target) hapus.mutate(target.id, { onSuccess: () => setTarget(null) });
        }}
      />
    </div>
  );
}