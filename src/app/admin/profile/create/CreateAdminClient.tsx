"use client";

import React, { useActionState } from "react";
import Link from "next/link";
import { createAdminAccountAction } from "../actions";

export default function CreateAdminClient() {
  const [state, formAction, isPending] = useActionState(createAdminAccountAction, null);

  return (
    <div style={{ maxWidth: "600px", margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", flexWrap: "wrap", marginBottom: "0.5rem" }}>
        <h2 style={{ fontSize: "1.5rem", fontWeight: "700" }}>
          ➕ Tạo Tài Khoản Admin Mới
        </h2>
        <Link
          href="/admin/profile"
          className="btn btn-secondary"
          style={{ padding: "0.45rem 0.9rem", fontSize: "0.85rem", whiteSpace: "nowrap" }}
        >
          ← Quay lại
        </Link>
      </div>
      <p style={{ color: "#9ca3af", fontSize: "0.9rem", marginBottom: "1.5rem" }}>
        Cung cấp tài khoản quản trị viên mới để cùng quản lý hệ thống vòng quay.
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
            placeholder="Nhập tên đăng nhập Admin mới..."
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
            placeholder="Nhập địa chỉ email..."
            required
            style={{ width: "100%" }}
          />
        </div>

        <div>
          <label
            htmlFor="password"
            style={{ fontSize: "0.85rem", color: "#d1d5db", display: "block", marginBottom: "0.4rem", fontWeight: "600" }}
          >
            Mật khẩu
          </label>
          <input
            id="password"
            type="password"
            name="password"
            placeholder="Nhập mật khẩu..."
            required
            style={{ width: "100%" }}
          />
        </div>

        <div>
          <label
            htmlFor="confirmPassword"
            style={{ fontSize: "0.85rem", color: "#d1d5db", display: "block", marginBottom: "0.4rem", fontWeight: "600" }}
          >
            Xác nhận mật khẩu
          </label>
          <input
            id="confirmPassword"
            type="password"
            name="confirmPassword"
            placeholder="Nhập lại mật khẩu..."
            required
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
            {isPending ? "Đang tạo..." : "Tạo tài khoản Admin"}
          </button>
        </div>
      </form>
    </div>
  );
}
