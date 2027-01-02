"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus_Jakarta_Sans } from "next/font/google";
import {
  LayoutDashboard,
  MessageSquareWarning,
  Users,
  UserCog,
  LogOut,
  Menu,
  X,
  Moon,
  Sun,
  Search,
} from "lucide-react";
import { LogoutModal } from "@/components/features/auth/LogoutModal";
import { logout } from "@/lib/auth-storage";
import { AuthGuard } from "./AuthGuard";

const font = Plus_Jakarta_Sans({ subsets: ["latin"], display: "swap" });

const THEME_KEY = "fraudex-admin-theme";

const menuItems = [
  { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Manajemen Laporan Pengguna", href: "/admin/laporan-pengguna", icon: MessageSquareWarning },
  { name: "Manajemen Data Pengguna", href: "/admin/data-pengguna", icon: Users },
  { name: "Edit Profil Admin", href: "/admin/profil-admin", icon: UserCog },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const pathname = usePathname();

  // Ingat pilihan mode terakhir
  useEffect(() => {
    try {
      if (localStorage.getItem(THEME_KEY) === "dark") setIsDarkMode(true);
    } catch {
      // storage tidak tersedia
    }
  }, []);

  const toggleMode = () => {
    const next = !isDarkMode;
    setIsDarkMode(next);
    try {
      localStorage.setItem(THEME_KEY, next ? "dark" : "light");
    } catch {
      // abaikan
    }
  };

  const filteredMenu = menuItems.filter((item) =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div
      className={`${isDarkMode ? "dark" : ""} ${font.className} min-h-screen flex relative bg-[#F5F8FF] text-gray-900 dark:bg-[#0b0f19] dark:text-gray-100`}
    >
      {/* Header mobile */}
      <div className="lg:hidden print:hidden flex items-center justify-between p-4 bg-[#0D47A1] text-white w-full fixed top-0 z-30 shadow-md">
        <div className="flex items-center gap-2">
          <Image src="/logo.png" alt="Logo" width={26} height={26} className="w-6 h-6 object-contain" />
          <span className="text-lg font-bold">Fraudex</span>
        </div>
        <button
          type="button"
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          aria-label="Buka menu"
          className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
        >
          {isSidebarOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {isSidebarOpen && (
        <button
          type="button"
          aria-label="Tutup menu"
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-black/50 z-30 lg:hidden backdrop-blur-sm"
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`print:hidden fixed lg:sticky lg:top-0 lg:h-screen inset-y-0 left-0 z-40 w-64 shrink-0 bg-[#0D47A1] text-white flex flex-col justify-between transition-transform duration-300 ease-in-out ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div>
          <div className="px-5 pt-6 pb-4 flex items-center gap-2.5">
            <Image src="/logo.png" alt="Logo Fraudex" width={28} height={28} className="object-contain w-7 h-7" />
            <span className="text-xl font-extrabold tracking-tight">Fraudex</span>
          </div>

          <div className="px-4 pb-3">
            <div className="relative flex items-center">
              <Search size={14} className="absolute left-3 text-white/60" />
              <input
                type="text"
                placeholder="Cari menu..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white/10 text-white placeholder-white/60 text-xs rounded-lg pl-9 pr-3 py-2 border border-white/10 focus:outline-none focus:ring-2 focus:ring-white/30"
              />
            </div>
          </div>

          <nav className="px-3 flex flex-col gap-1">
            {filteredMenu.length > 0 ? (
              filteredMenu.map((item) => {
                const Icon = item.icon;
                const isActive = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-semibold transition-colors ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "text-white/80 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon size={16} className="shrink-0" />
                    <span className="leading-snug">{item.name}</span>
                  </Link>
                );
              })
            ) : (
              <p className="text-xs text-white/60 text-center py-4">Menu tidak ditemukan</p>
            )}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2.5 text-xs text-white/80">
              {isDarkMode ? <Moon size={15} /> : <Sun size={15} />}
              <span>{isDarkMode ? "Dark Mode" : "Light Mode"}</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isDarkMode}
              aria-label="Ganti mode tampilan"
              onClick={toggleMode}
              className={`w-11 h-6 flex items-center rounded-full p-0.5 transition-colors ${
                isDarkMode ? "bg-blue-400" : "bg-blue-300"
              }`}
            >
              <span
                className={`bg-white w-5 h-5 rounded-full shadow transition-transform ${
                  isDarkMode ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsLogoutModalOpen(true)}
            className="flex items-center justify-center gap-2 bg-[#C62828] hover:bg-[#B71C1C] text-white py-2.5 rounded-lg transition-colors font-bold text-sm cursor-pointer"
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* KONTEN */}
      <main className="flex-1 min-w-0 p-5 md:p-8 mt-16 lg:mt-0">
        <AuthGuard>{children}</AuthGuard>
      </main>
      
      <LogoutModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={() => logout("/")}
      />
    </div>
  );
}