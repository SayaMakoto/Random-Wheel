"use client";

import React, { useActionState } from "react";
import Link from "next/link";
import { updateAdminProfileAction } from "./actions";

interface AdminProfileClientProps {
  initialUsername: string;
  initialEmail: string;
}

export default function AdminProfileClient({
  initialUsername,
  initialEmail,
}: AdminProfileClientProps) {
  const [state, formAction, isPending] = useActionState(updateAdminProfileAction, null);

  return (
    <div style={{ maxWidth: "600px", margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", flexWrap: "wrap", marginBottom: "0.5rem" }}>
        <h2 style={{ fontSize: "1.5rem", fontWeight: "700" }}>
          🛡️ Thông Tin Cá Nhân Admin
        </h2>
        <Link
          href="/admin/profile/create"
          className="btn btn-secondary"
          style={{ padding: "0.45rem 0.9rem", fontSize: "0.85rem", whiteSpace: "nowrap" }}
        >
          + Tạo tài khoản Admin
        </Link>
      </div>
      <p style={{ color: "#9ca3af", fontSize: "0.9rem", marginBottom: "1.5rem" }}>
        Cập nhật tên đăng nhập, địa chỉ email hoặc thay đổi mật khẩu quản trị viên.
      </p>

      <form action={formAction} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
        <div>
          <label
            htmlFor="username"
            style={{ fontSize: "0.85rem", color: "#d1d5db", display: "block", marginBottom: "0.4rem", fontWeight: "600" }}
          >
            Tên đăng nhập
          </label>
          <input
            id="username"
            type="text"
            name="username"
            defaultValue={initialUsername}
            required
            style={{ width: "100%" }}
          />
        </div>

        <div>
          <label
            htmlFor="email"
            style={{ fontSize: "0.85rem", color: "#d1d5db", display: "block", marginBottom: "0.4rem", fontWeight: "600" }}
          >
            Địa chỉ Email
          </label>
          <input
            id="email"
            type="email"
            name="email"
            defaultValue={initialEmail}
            required
            style={{ width: "100%" }}
          />
        </div>

        <hr style={{ border: "none", borderTop: "1px solid rgba(255,255,255,0.08)", margin: "0.5rem 0" }} />

        <div>
          <h3 style={{ fontSize: "1.05rem", fontWeight: "700", marginBottom: "0.25rem", color: "#f3f4f6" }}>
            Đổi mật khẩu (tuỳ chọn)
          </h3>
          <p style={{ fontSize: "0.8rem", color: "#9ca3af", marginBottom: "0.75rem" }}>
            Chỉ điền các ô bên dưới nếu bạn muốn thay đổi mật khẩu hiện tại.
          </p>
        </div>

        <div>
          <label
            htmlFor="currentPassword"
            style={{ fontSize: "0.85rem", color: "#d1d5db", display: "block", marginBottom: "0.4rem", fontWeight: "600" }}
          >
            Mật khẩu hiện tại
          </label>
          <input
            id="currentPassword"
            type="password"
            name="currentPassword"
            placeholder="Nhập mật khẩu hiện tại..."
            style={{ width: "100%" }}
          />
        </div>

        <div>
          <label
            htmlFor="newPassword"
            style={{ fontSize: "0.85rem", color: "#d1d5db", display: "block", marginBottom: "0.4rem", fontWeight: "600" }}
          >
            Mật khẩu mới
          </label>
          <input
            id="newPassword"
            type="password"
            name="newPassword"
            placeholder="Nhập mật khẩu mới..."
            style={{ width: "100%" }}
          />
        </div>

        <div>
          <label
            htmlFor="confirmPassword"
            style={{ fontSize: "0.85rem", color: "#d1d5db", display: "block", marginBottom: "0.4rem", fontWeight: "600" }}
          >
            Xác nhận mật khẩu mới
          </label>
          <input
            id="confirmPassword"
            type="password"
            name="confirmPassword"
            placeholder="Nhập lại mật khẩu mới..."
            style={{ width: "100%" }}
          />
        </div>

        {state?.error && (
          <div
            style={{
              background: "rgba(239, 68, 68, 0.12)",
              border: "1px solid rgba(239, 68, 68, 0.35)",
              color: "#fca5a5",
              padding: "0.75rem 1rem",
              borderRadius: "8px",
              fontSize: "0.88rem",
            }}
          >
            {state.error}
          </div>
        )}

        {state?.success && (
          <div
            style={{
              background: "rgba(16, 185, 129, 0.12)",
              border: "1px solid rgba(16, 185, 129, 0.35)",
              color: "#6ee7b7",
              padding: "0.75rem 1rem",
              borderRadius: "8px",
              fontSize: "0.88rem",
            }}
          >
            {state.success}
          </div>
        )}

        <div>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isPending}
            style={{ padding: "0.65rem 1.5rem", fontSize: "0.95rem" }}
          >
            {isPending ? "Đang lưu..." : "Lưu thay đổi"}
          </button>
        </div>
      </form>
    </div>
  );
}
