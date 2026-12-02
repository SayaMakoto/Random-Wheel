import React from "react";
import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/auth";
import CreateAdminClient from "./CreateAdminClient";

export const metadata = {
  title: "Tạo tài khoản Admin - Bảng quản trị",
};

export default async function CreateAdminPage() {
  const admin = await getAdminUser();
  if (!admin) {
    redirect("/admin/login");
  }

  return <CreateAdminClient />;
}
