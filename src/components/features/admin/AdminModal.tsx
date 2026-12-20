"use client";

import type { ReactNode } from "react";

export const inputCls =
  "w-full rounded-lg border border-[#D5D9E0] dark:border-white/15 bg-white dark:bg-[#0b0f19] px-3 py-2 text-xs text-gray-900 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0D47A1]/30 disabled:bg-gray-50 dark:disabled:bg-white/5 disabled:text-gray-500";

export const labelCls = "block text-[11px] font-bold text-gray-700 dark:text-gray-300 mb-1";

export const btnPrimary =
  "px-4 py-2 rounded-lg bg-[#0D47A1] hover:bg-[#0B3D8C] disabled:opacity-60 text-white text-xs font-bold cursor-pointer";

export const btnGhost =
  "px-4 py-2 rounded-lg border border-[#D5D9E0] dark:border-white/15 text-xs font-semibold hover:bg-gray-50 dark:hover:bg-white/5 cursor-pointer";

interface AdminModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export function AdminModal({ open, title, onClose, children }: Readonly<AdminModalProps>) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Tutup"
        onClick={onClose}
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
      />
      <div
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-md max-h-[90vh] overflow-y-auto bg-white dark:bg-[#111827] text-gray-900 dark:text-gray-100 rounded-2xl shadow-2xl border border-[#E3E9F5] dark:border-white/10 p-6"
      >
        <h3 className="text-base font-extrabold text-[#0D47A1] dark:text-blue-300 mb-4">{title}</h3>
        {children}
      </div>
    </div>
  );
}

interface ConfirmProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  loading: boolean;
  error?: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  loading,
  error,
  onCancel,
  onConfirm,
}: Readonly<ConfirmProps>) {
  return (
    <AdminModal open={open} title={title} onClose={onCancel}>
      <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">{message}</p>
      {error && <p className="mt-3 text-xs text-red-600">{error}</p>}
      <div className="flex justify-end gap-2 mt-5">
        <button type="button" onClick={onCancel} className={btnGhost}>
          Batal
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          className="px-4 py-2 rounded-lg bg-[#C62828] hover:bg-[#B71C1C] disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
        >
          {loading ? "Memproses..." : confirmLabel}
        </button>
      </div>
    </AdminModal>
  );
}