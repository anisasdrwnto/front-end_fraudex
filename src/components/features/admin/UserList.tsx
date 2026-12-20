"use client";

import { UserTable } from "@/components/features/admin/UserTable";
import { useAdminUsers } from "@/store/queries/useAdminQueries";

export function UserList() {
  const { data, isLoading, isError, error } = useAdminUsers();
  if (isLoading) return <p className="text-sm text-gray-500">Memuat data pengguna...</p>;
  if (isError)
    return <p className="text-sm text-red-600">{(error as Error).message}</p>;
  return <UserTable users={data ?? []} />;
}