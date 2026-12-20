"use client";

import { useEffect, useRef } from "react";
import { useGoogleLoginMutation } from "@/store/queries/useAuthQueries";

interface GoogleCredentialResponse {
  credential: string;
}

interface GoogleIdApi {
  initialize: (config: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
    auto_select?: boolean;
    cancel_on_tap_outside?: boolean;
  }) => void;
  renderButton: (
    parent: HTMLElement,
    options: {
      type?: "standard" | "icon";
      theme?: "outline" | "filled_blue" | "filled_black";
      size?: "large" | "medium" | "small";
      text?: "signin_with" | "signup_with" | "continue_with" | "signin";
      shape?: "rectangular" | "pill" | "circle" | "square";
      width?: number;
      logo_alignment?: "left" | "center";
    },
  ) => void;
}

declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdApi } };
  }
}

const GSI_SRC = "https://accounts.google.com/gsi/client";

function loadGsi(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) return resolve();
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${GSI_SRC}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("gsi")));
      return;
    }
    const script = document.createElement("script");
    script.src = GSI_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("gsi"));
    document.head.appendChild(script);
  });
}

interface Props {
  text?: "signin_with" | "signup_with" | "continue_with";
  onError: (message: string) => void;
}

export function GoogleSignInButton({ text = "continue_with", onError }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const googleLogin = useGoogleLoginMutation();

  // Disimpan di ref supaya callback Google selalu memakai versi terbaru
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;
  const mutateRef = useRef(googleLogin.mutate);
  mutateRef.current = googleLogin.mutate;

  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  useEffect(() => {
    const el = containerRef.current;
    if (!clientId || !el) return;
    let cancelled = false;

    loadGsi()
      .then(() => {
        if (cancelled || !window.google) return;
        window.google.accounts.id.initialize({
          client_id: clientId,
          auto_select: false, // jangan otomatis memilih akun terakhir
          cancel_on_tap_outside: true,
          callback: (response) => {
            mutateRef.current(response.credential, {
              onSuccess: (result) => {
                const target = result.user.role === "admin" ? "/admin/dashboard" : "/";
                window.location.replace(target);
              },
              onError: (err: Error) => {
                onErrorRef.current(err.message || "Gagal masuk dengan Google.");
              },
            });
          },
        });
        el.innerHTML = "";
        window.google.accounts.id.renderButton(el, {
          type: "standard",
          theme: "outline",
          size: "large",
          text,
          shape: "rectangular",
          logo_alignment: "center",
          width: Math.min(400, Math.max(200, Math.round(el.offsetWidth))),
        });
      })
      .catch(() => {
        onErrorRef.current("Gagal memuat Google. Periksa koneksi internet.");
      });

    return () => {
      cancelled = true;
    };
  }, [clientId, text]);

  if (!clientId) {
    return (
      <p className="text-center text-xs text-gray-500">
        Login Google belum dikonfigurasi.
      </p>
    );
  }

  return <div ref={containerRef} className="flex w-full justify-center" />;
}