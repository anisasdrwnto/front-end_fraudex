"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDeleteUser, useUpdateUser } from "@/store/queries/useAdminQueries";

// --- MODAL EDIT USER ---
export function EditUserModal({ user }: { user: any }) {
  const [isOpen, setIsOpen] = useState(false);
  const [nama, setNama] = useState(user.nama as string);
  const [role, setRole] = useState<"user" | "admin">(user.role);
  const [error, setError] = useState("");
  const update = useUpdateUser();

  function buka() {
    setNama(user.nama);
    setRole(user.role);
    setError("");
    setIsOpen(true);
  }

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await update.mutateAsync({ id: user.id, nama, role });
      setIsOpen(false);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={buka}
        className="text-indigo-600 hover:text-indigo-800 px-2"
        aria-label={`Edit pengguna ${user.nama}`}
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
        </svg>
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm text-left">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6 relative text-left text-gray-900">
            <h2 className="text-xl font-bold mb-4 text-gray-900">Edit Pengguna</h2>
            <form className="space-y-4" onSubmit={simpan}>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
                <Input type="text" value={nama} onChange={(e) => setNama(e.target.value)} className="text-gray-900" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <Input type="email" value={user.email} disabled className="text-gray-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role (Hak Akses)</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as "user" | "admin")}
                  className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                >
                  <option value="user">User</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>
              {error && <p className="text-sm text-red-600">{error}</p>}
              <div className="flex justify-end space-x-2 mt-6">
                <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Batal</Button>
                <Button type="submit" disabled={update.isPending}>
                  {update.isPending ? "Menyimpan..." : "Perbarui Data"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

// --- MODAL HAPUS USER ---
export function HapusUserModal({ user }: { user: any }) {
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState("");
  const hapus = useDeleteUser();

  async function konfirmasi() {
    setError("");
    try {
      await hapus.mutateAsync(user.id);
      setIsOpen(false);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <>
      <Button
        variant="destructive"
        size="sm"
        onClick={() => { setError(""); setIsOpen(true); }}
        className="px-2"
        aria-label={`Hapus pengguna ${user.nama}`}
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 6h18"></path>
          <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
          <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
        </svg>
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm text-left">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-sm p-6 relative text-left text-gray-900">
            <h2 className="text-lg font-bold text-gray-900 mb-2">Konfirmasi Hapus</h2>
            <p className="text-sm text-gray-600 mb-4">
              Apakah Anda yakin ingin menghapus akun <strong>{user.nama}</strong>? Tindakan ini tidak dapat dibatalkan.
            </p>
            {error && <p className="text-sm text-red-600 mb-3">{error}</p>}
            <div className="flex justify-end space-x-2">
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Batal</Button>
              <Button type="button" variant="destructive" onClick={konfirmasi} disabled={hapus.isPending}>
                {hapus.isPending ? "Menghapus..." : "Ya, Hapus Akun"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}