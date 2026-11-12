import React from "react";
import { UserList } from "@/components/features/admin/UserList";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Manajemen Data Pengguna | Fraudex Admin",
};

export default function DataPenggunaPage() {
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Manajemen Data Pengguna</h1>
      <UserList />
    </div>
  );
}