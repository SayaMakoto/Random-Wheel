import React from "react";
import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/auth";
import AdminProfileClient from "./AdminProfileClient";

export const metadata = {
  title: "Thông tin Admin - Bảng quản trị",
};

export default async function AdminProfilePage() {
  const admin = await getAdminUser();
  if (!admin) {
    redirect("/admin/login");
  }

  return (
    <AdminProfileClient
      initialUsername={admin.username}
      initialEmail={admin.email}
    />
  );
}
