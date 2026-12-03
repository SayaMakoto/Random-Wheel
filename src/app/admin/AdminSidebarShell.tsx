"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChartBarIcon, WheelIcon, UsersIcon, KeyIcon, HomeIcon } from "@/components/Icons";

interface AdminSidebarShellProps {
  adminUsername: string;
  logoutAction: () => Promise<void>;
  children: React.ReactNode;
}

export default function AdminSidebarShell({
  adminUsername,
  logoutAction,
  children,
}: AdminSidebarShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: "/admin", label: "Thống kê chung", icon: <ChartBarIcon className="w-5 h-5" /> },
    { href: "/admin/wheels", label: "Quản lý vòng quay", icon: <WheelIcon className="w-5 h-5" /> },
    { href: "/admin/spin-codes", label: "Quản lý mã quay", icon: <KeyIcon className="w-5 h-5" /> },
    { href: "/admin/profile", label: "Thông tin Admin", icon: <UsersIcon className="w-5 h-5" /> },
  ];

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      {/* Admin header */}
      <header
        className="glass-panel"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "0.75rem",
          margin: "1rem",
          padding: "0.85rem 1.25rem",
          borderRadius: "12px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="btn btn-secondary admin-mobile-menu-btn"
            style={{ padding: "0.4rem 0.65rem", fontSize: "1rem" }}
            aria-label="Mở/Đóng menu quản trị"
            title="Menu"
          >
            ☰
          </button>
          <h2
            style={{
              fontSize: "clamp(1rem, 2.5vw, 1.25rem)",
              fontWeight: "800",
              background: "linear-gradient(135deg, #a78bfa 0%, #ec4899 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              margin: 0,
            }}
          >
            🛡️ BẢNG QUẢN TRỊ ADMIN
          </h2>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
          <span style={{ fontSize: "0.85rem", color: "#9ca3af" }}>
            Admin: <strong style={{ color: "#fff" }}>{adminUsername}</strong>
          </span>
          <form action={logoutAction}>
            <button className="btn btn-danger" style={{ padding: "0.4rem 0.8rem", fontSize: "0.85rem" }}>
              Đăng xuất Admin
            </button>
          </form>
        </div>
      </header>

      {/* Admin main area */}
      <div
        className={`admin-shell-grid ${collapsed ? "sidebar-collapsed" : ""}`}
        style={{
          display: "grid",
          gridTemplateColumns: collapsed ? "72px minmax(0, 1fr)" : "240px minmax(0, 1fr)",
          gap: "1.25rem",
          margin: "0 1rem 1rem 1rem",
          alignItems: "stretch",
          flex: 1,
          transition: "grid-template-columns 0.2s ease",
        }}
      >
        {/* Sidebar */}
        <aside
          className={`glass-panel admin-sidebar ${mobileOpen ? "mobile-open" : ""}`}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "0.5rem",
            padding: collapsed ? "0.75rem 0.5rem" : "1rem",
            height: "100%",
          }}
        >
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            className="btn btn-secondary admin-collapse-btn"
            style={{
              justifyContent: collapsed ? "center" : "space-between",
              width: "100%",
              padding: "0.45rem 0.75rem",
              fontSize: "0.8rem",
              marginBottom: "0.25rem",
            }}
            title={collapsed ? "Mở rộng Sidebar" : "Thu gọn Sidebar"}
          >
            {!collapsed && <span>Thu gọn</span>}
            <span>{collapsed ? "»" : "«"}</span>
          </button>

          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="btn btn-secondary"
              style={{
                justifyContent: collapsed ? "center" : "flex-start",
                width: "100%",
                textAlign: "left",
                gap: "0.75rem",
                padding: collapsed ? "0.65rem 0.5rem" : "0.65rem 0.9rem",
              }}
              title={item.label}
            >
              {item.icon}
              {!collapsed && <span>{item.label}</span>}
            </Link>
          ))}
        </aside>

        {/* Content panel */}
        <main className="glass-panel" style={{ minHeight: "70vh", padding: "1.25rem", minWidth: 0, overflowX: "auto" }}>
          {children}
        </main>
      </div>
    </div>
  );
}
