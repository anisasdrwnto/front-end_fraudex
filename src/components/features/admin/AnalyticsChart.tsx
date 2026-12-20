interface AnalyticsChartProps {
  normalCount: number;
  suspiciousCount: number;
  fraudCount: number;
  totalAll: number;
}

const PLOT_PX = 190;

export function AnalyticsChart({
  normalCount,
  suspiciousCount,
  fraudCount,
  totalAll,
}: AnalyticsChartProps) {
  const batang = [
    { label: "Normal", n: normalCount, warna: "bg-green-600", angka: "text-green-700 dark:text-green-400" },
    { label: "Waspada", n: suspiciousCount, warna: "bg-amber-500", angka: "text-amber-600 dark:text-amber-400" },
    { label: "Penipuan", n: fraudCount, warna: "bg-red-500", angka: "text-red-600 dark:text-red-400" },
  ];
  const maks = Math.max(normalCount, suspiciousCount, fraudCount, 1);
  const tinggi = (n: number) => (n === 0 ? 2 : Math.max(Math.round((n / maks) * PLOT_PX), 8));

  return (
    <div className="bg-white dark:bg-[#111827] border border-[#E3E9F5] dark:border-white/10 rounded-2xl shadow-sm p-5">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
        <div>
          <h3 className="text-sm font-bold text-[#0D47A1] dark:text-blue-300">Total Pendeteksi SMS</h3>
          <p className="text-[11px] text-gray-500 dark:text-gray-400">
            Total seluruh SMS teranalisis: <b className="text-gray-800 dark:text-gray-200">{totalAll} pesan</b>
          </p>
        </div>
        <div className="flex gap-2 text-[10px] font-semibold">
          <span className="bg-[#E8F1FD] text-[#0D47A1] dark:bg-white/10 dark:text-blue-200 px-2.5 py-1 rounded-full">
            {new Date().getFullYear()}
          </span>
          <span className="bg-[#0D47A1] text-white px-2.5 py-1 rounded-full flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-white" />
            Live Data
          </span>
        </div>
      </div>

      <div className="bg-[#F0F5FD] dark:bg-white/5 border border-[#E3E9F5] dark:border-white/10 rounded-xl px-4 sm:px-10 pt-5 pb-3">
        <div className="grid grid-cols-3 gap-6 sm:gap-12 items-end border-b border-gray-300/70 dark:border-white/15" style={{ height: PLOT_PX + 28 }}>
          {batang.map((b) => (
            <div key={b.label} className="flex flex-col items-center justify-end">
              <span className={`text-[11px] font-bold mb-1 ${b.angka}`}>{b.n}</span>
              <div
                className={`w-full rounded-t-lg transition-all duration-500 ${b.warna}`}
                style={{ height: tinggi(b.n) }}
              />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-6 sm:gap-12 pt-2">
          {batang.map((b) => (
            <span key={b.label} className="text-center text-[11px] font-semibold text-gray-700 dark:text-gray-300">
              {b.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}