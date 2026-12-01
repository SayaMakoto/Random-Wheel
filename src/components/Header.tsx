"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";

interface HeaderProps {
  user?: {
    id: string;
    username: string;
    email: string;
    role: string;
  } | null;
}

export default function Header({ user: _user }: HeaderProps) {
  const handleShowSupport = () => {
    alert(
      `📞 LIÊN HỆ HỖ TRỢ\n\n` +
        `• Email hỗ trợ: support@luckywheel.com\n` +
        `• Hotline kỹ thuật: 1900 1234 (8:00 - 22:00)\n` +
        `• Hỗ trợ trực tuyến: Phục vụ 24/7`
    );
  };

  return (
    <header
      className="glass-panel"
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "2rem",
        padding: "1rem 1.5rem",
        position: "relative",
      }}
    >
      {/* Brand Logo */}
      <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
        <Link
          href="/"
          style={{
            fontSize: "1.5rem",
            fontWeight: "800",
            background: "linear-gradient(135deg, #a78bfa 0%, #ec4899 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            textDecoration: "none",
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
          }}
        >
          <Image
            src="/icon.png"
            alt="Lucky Wheel Logo"
            width={36}
            height={36}
            style={{ borderRadius: "8px", objectFit: "cover" }}
          />
          <span>VÒNG QUAY MAY MẮN</span>
        </Link>
      </div>

      {/* Right Support Button */}
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
        <button
          type="button"
          onClick={handleShowSupport}
          className="btn btn-secondary"
          style={{ padding: "0.4rem 1rem", fontSize: "0.85rem" }}
        >
          Hỗ trợ
        </button>
      </div>
    </header>
  );
}
