"use client";

import { useEffect, useState } from "react";
import { getAccessToken } from "@/lib/auth-storage";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const [boleh, setBoleh] = useState(false);

  useEffect(() => {
    const cek = () => {
      const ada = Boolean(getAccessToken());
      setBoleh(ada);
      if (!ada) window.location.replace("/login");
    };
    cek();
    window.addEventListener("pageshow", cek);
    return () => window.removeEventListener("pageshow", cek);
  }, []);

  return boleh ? <>{children}</> : null;
}