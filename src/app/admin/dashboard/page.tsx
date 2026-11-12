"use client";

import { useAdminStats } from "@/store/queries/useAdminQueries";
import { StatsCards } from "@/components/features/admin/StatsCards";
import { AnalyticsChart } from "@/components/features/admin/AnalyticsChart";

export default function AdminDashboardPage() {
  const { data, isLoading, isError, error } = useAdminStats();

  const normalCount = data?.normalCount ?? 0;
  const suspiciousCount = data?.suspiciousCount ?? 0;
  const fraudCount = data?.fraudCount ?? 0;
  const totalAll = data?.totalSms ?? 0;

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-8 p-6 md:p-8">
      <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#0B0A33]">
        Dashboard Admin
      </h1>

      {isLoading && <p className="text-sm text-gray-500">Memuat statistik...</p>}
      {isError && (
        <p className="text-sm text-red-600">
          {(error as Error).message}. Pastikan backend menyala dan Anda masuk sebagai admin.
        </p>
      )}

      <StatsCards
        normalCount={normalCount}
        suspiciousCount={suspiciousCount}
        fraudCount={fraudCount}
      />
      <AnalyticsChart
        normalCount={normalCount}
        suspiciousCount={suspiciousCount}
        fraudCount={fraudCount}
        totalAll={totalAll}
      />
    </div>
  );
}