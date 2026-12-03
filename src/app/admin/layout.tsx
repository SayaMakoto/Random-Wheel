import React from "react";
import { headers } from "next/headers";
import { getAdminUser, adminLogoutAction } from "@/lib/auth";
import AdminSidebarShell from "./AdminSidebarShell";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getAdminUser();
  const headersList = await headers();
  const pathname = headersList.get("x-pathname") || "";

  // If not logged in as admin or viewing standalone wheel view page, do not render dashboard chrome
  const isStandalonePage = pathname.endsWith("/view") || (pathname.includes("/wheels/") && pathname.includes("/view"));
  if (!admin || isStandalonePage) {
    return <>{children}</>;
  }

  return (
    <AdminSidebarShell adminUsername={admin.username} logoutAction={adminLogoutAction}>
      {children}
    </AdminSidebarShell>
  );
}
