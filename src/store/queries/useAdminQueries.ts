import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { User } from "@/data/usersData";
import type { FeedbackItem } from "@/data/usersFeedback";

const RAW = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
const API = `${RAW.replace(/\/+$/, "").replace(/\/api\/v1$/, "")}/api/v1`;

export async function adminFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });
  if (!res.ok) {
    let msg = "Terjadi kesalahan.";
    try {
      const d = await res.json();
      if (typeof d.detail === "string") msg = d.detail;
      else if (Array.isArray(d.detail)) msg = d.detail[0]?.msg ?? msg;
    } catch {
      // bukan JSON
    }
    throw new Error(msg);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

const kapital = (s: string) => (s.charAt(0).toUpperCase() + s.slice(1)) as FeedbackItem["status"];

// ------------------------------------------------------------- statistik
export interface AdminStats {
  totalUsers: number;
  totalSms: number;
  normalCount: number;
  suspiciousCount: number;
  fraudCount: number;
}

export function useAdminStats() {
  return useQuery<AdminStats>({
    queryKey: ["admin", "stats"],
    queryFn: async () => {
      const d = await adminFetch<{
        total_users: number; total_sms: number;
        aman: number; waspada: number; berbahaya: number;
      }>("/admin/stats");
      return {
        totalUsers: d.total_users,
        totalSms: d.total_sms,
        normalCount: d.aman,
        suspiciousCount: d.waspada,
        fraudCount: d.berbahaya,
      };
    },
    refetchInterval: 15000,
  });
}

// ------------------------------------------------------ laporan deteksi
export interface DeteksiAdmin {
  id: string;
  user: string;
  pesan: string;
  kategori: "aman" | "waspada" | "berbahaya";
  skor: number; // 0-100
  tanggal: string; // YYYY-MM-DD
}

export interface DeteksiPage {
  total: number;
  items: DeteksiAdmin[];
}

interface DeteksiRaw {
  id_deteksi: string;
  nama_user: string;
  isi_pesan: string;
  tingkat_risiko: "aman" | "waspada" | "berbahaya";
  skor_kepercayaan: number;
  tanggal_deteksi: string;
}

const tglLokal = (iso: string) => new Date(iso).toLocaleDateString("sv-SE"); // YYYY-MM-DD

async function ambilDeteksi(limit: number, offset: number): Promise<DeteksiPage> {
  const d = await adminFetch<{ total: number; items: DeteksiRaw[] }>(
    `/admin/deteksi?limit=${limit}&offset=${offset}`,
  );
  return {
    total: d.total,
    items: d.items.map((x) => ({
      id: x.id_deteksi,
      user: x.nama_user,
      pesan: x.isi_pesan,
      kategori: x.tingkat_risiko,
      skor: Math.round(x.skor_kepercayaan * 100),
      tanggal: tglLokal(x.tanggal_deteksi),
    })),
  };
}

export function useAdminDeteksi(page: number, size: number) {
  return useQuery<DeteksiPage>({
    queryKey: ["admin", "deteksi", page, size],
    queryFn: () => ambilDeteksi(size, page * size),
    placeholderData: keepPreviousData,
    refetchInterval: 15000,
  });
}

/** Untuk export: ambil semua data (maks 1000 baris). */
export async function fetchSemuaDeteksi(): Promise<DeteksiAdmin[]> {
  return (await ambilDeteksi(1000, 0)).items;
}

// ------------------------------------------------------------- pengguna
export function useAdminUsers() {
  return useQuery<User[]>({
    queryKey: ["admin", "users"],
    queryFn: async () => {
      const d = await adminFetch<
        { id_user: string; nama: string; email: string; role: "admin" | "user"; created_at: string }[]
      >("/admin/users");
      return d.map((u) => ({
        id: u.id_user,
        nama: u.nama,
        email: u.email,
        role: u.role,
        tanggal: u.created_at.slice(0, 10),
      }));
    },
  });
}

export function useUpdateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { id: string; nama: string; role: "admin" | "user" }) =>
      adminFetch(`/admin/users/${v.id}`, {
        method: "PUT",
        body: JSON.stringify({ nama: v.nama, role: v.role }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "users"] });
      qc.invalidateQueries({ queryKey: ["admin", "stats"] });
    },
  });
}

export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { nama: string; email: string; password: string; role: "admin" | "user" }) =>
      adminFetch("/admin/users", {
        method: "POST",
        body: JSON.stringify(v),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin", "users"] });
      void qc.invalidateQueries({ queryKey: ["admin", "stats"] });
    },
  });
}

export function useDeleteUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminFetch(`/admin/users/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin"] });
    },
  });
}

// -------------------------------------------------------------- feedback
export function useAdminFeedback() {
  return useQuery<FeedbackItem[]>({
    queryKey: ["admin", "feedback"],
    queryFn: async () => {
      const d = await adminFetch<
        {
          id_feedback: string; nama_user: string; rating: number | null;
          catatan_feedback: string | null; tanggapan_admin: string | null; status: string;
        }[]
      >("/admin/feedback");
      return d.map((f) => ({
        id: f.id_feedback,
        user: f.nama_user,
        rating: f.rating ?? 0,
        catatan: f.catatan_feedback ?? "-",
        tanggapan: f.tanggapan_admin ?? "",
        status: kapital(f.status),
      }));
    },
  });
}

export function useUpdateFeedback() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { id: string; status: FeedbackItem["status"]; tanggapan: string }) =>
      adminFetch(`/admin/feedback/${v.id}`, {
        method: "PUT",
        body: JSON.stringify({
          status: v.status.toLowerCase(),
          tanggapan_admin: v.tanggapan,
        }),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "feedback"] }),
  });
}

export function useDeleteFeedback() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminFetch(`/admin/feedback/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "feedback"] }),
  });
}