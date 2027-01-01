import { useMutation } from "@tanstack/react-query";
import { SMSCheckResult } from "@/types";
import { getAccessToken } from "@/lib/auth-storage"; 

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000")
  .replace(/\/+$/, "")
  .replace(/\/api\/v1$/, "");

const STATUS: Record<string, SMSCheckResult["status"]> = {
  aman: "Normal",
  waspada: "Waspada",
  berbahaya: "Penipuan",
};

export function useSMSCheckMutation() {
  return useMutation({
    mutationFn: async (message: string): Promise<SMSCheckResult> => {
      const token = getAccessToken();
      if (!token) throw new Error("Silakan masuk dulu untuk memeriksa SMS.");

      const res = await fetch(`${API_URL}/api/v1/predict`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ teks: message }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          typeof data?.detail === "string" ? data.detail : "Gagal menganalisis SMS.",
        );
      }

      const skor = Number(data.skor_kepercayaan);
      return {
        id: data.id_deteksi,
        message,
        status: STATUS[String(data.tingkat_risiko).toLowerCase()],
        confidence: skor <= 1 ? skor * 100 : skor,
        keywords: data.kata_highlight ?? [],
        createdAt: new Date().toISOString(),
      };
    },
  });
}