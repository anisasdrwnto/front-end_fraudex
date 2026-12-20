import { ShieldAlert, ShieldCheck, TriangleAlert } from "lucide-react";

interface StatsCardsProps {
  normalCount: number;
  suspiciousCount: number;
  fraudCount: number;
}

const kartu = [
  {
    key: "normal",
    judul: "Normal",
    icon: ShieldCheck,
    box: "bg-[#C9F7D6] border-green-300/70 dark:bg-green-950/40 dark:border-green-800/50",
    teks: "text-green-800 dark:text-green-300",
    angka: "text-green-700 dark:text-green-300",
    ikon: "bg-green-400/70 text-green-800 dark:bg-green-800/60 dark:text-green-200",
  },
  {
    key: "waspada",
    judul: "Waspada",
    icon: TriangleAlert,
    box: "bg-[#FDE6D2] border-orange-300/70 dark:bg-orange-950/40 dark:border-orange-800/50",
    teks: "text-orange-900 dark:text-orange-300",
    angka: "text-orange-800 dark:text-orange-300",
    ikon: "bg-orange-200 text-orange-800 dark:bg-orange-800/60 dark:text-orange-200",
  },
  {
    key: "penipuan",
    judul: "Penipuan",
    icon: ShieldAlert,
    box: "bg-[#FBE2E2] border-red-300/70 dark:bg-red-950/40 dark:border-red-800/50",
    teks: "text-red-900 dark:text-red-300",
    angka: "text-red-700 dark:text-red-300",
    ikon: "bg-red-200 text-red-700 dark:bg-red-800/60 dark:text-red-200",
  },
] as const;

export function StatsCards({ normalCount, suspiciousCount, fraudCount }: StatsCardsProps) {
  const nilai = [normalCount, suspiciousCount, fraudCount];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {kartu.map((k, i) => {
        const Icon = k.icon;
        return (
          <div key={k.key} className={`${k.box} border rounded-2xl p-4 shadow-sm`}>
            <div className="flex items-start justify-between">
              <span className={`text-[10px] font-bold uppercase tracking-wide ${k.teks}`}>
                Total Pesan SMS
              </span>
              <span className={`w-8 h-8 rounded-full flex items-center justify-center ${k.ikon}`}>
                <Icon size={16} />
              </span>
            </div>
            <h2 className={`text-sm font-bold mt-1 ${k.teks}`}>{k.judul}</h2>
            <span className={`block text-3xl font-extrabold mt-1 ${k.angka}`}>{nilai[i]}</span>
          </div>
        );
      })}
    </div>
  );
}