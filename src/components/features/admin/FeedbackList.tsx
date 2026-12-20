"use client";

import { FeedbackTable } from "@/components/features/admin/FeedbackTable";
import { useAdminFeedback } from "@/store/queries/useAdminQueries";

export function FeedbackList() {
  const { data, isLoading, isError, error } = useAdminFeedback();
  if (isLoading) return <p className="text-sm text-gray-500">Memuat laporan...</p>;
  if (isError)
    return <p className="text-sm text-red-600">{(error as Error).message}</p>;
  return <FeedbackTable feedbacks={data ?? []} />;
}