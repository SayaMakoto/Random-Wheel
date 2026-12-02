"use server";

import { db } from "@/lib/db";
import { getAdminUser, comparePassword, hashPassword } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function updateAdminProfileAction(prevState: any, formData: FormData) {
  const admin = await getAdminUser();
  if (!admin) {
    return { error: "Phiên đăng nhập quản trị đã hết hạn. Vui lòng đăng nhập lại." };
  }

  const username = (formData.get("username") as string)?.trim();
  const email = (formData.get("email") as string)?.trim();
  const currentPassword = (formData.get("currentPassword") as string) || "";
  const newPassword = (formData.get("newPassword") as string) || "";
  const confirmPassword = (formData.get("confirmPassword") as string) || "";

  if (!username || !email) {
    return { error: "Tên đăng nhập và Email không được để trống." };
  }

  try {
    const dbUser = await db.user.findUnique({ where: { id: admin.id } });
    if (!dbUser) {
      return { error: "Không tìm thấy tài khoản quản trị." };
    }

    // Check duplicate username or email
    const conflict = await db.user.findFirst({
      where: {
        id: { not: admin.id },
        OR: [{ username }, { email }],
      },
    });
    if (conflict) {
      return { error: "Tên đăng nhập hoặc Email đã được sử dụng bởi tài khoản khác." };
    }

    const updateData: { username: string; email: string; password?: string } = {
      username,
      email,
    };

    // Handle password change if any password field is filled
    if (currentPassword || newPassword || confirmPassword) {
      if (!currentPassword || !newPassword || !confirmPassword) {
        return { error: "Để đổi mật khẩu, vui lòng nhập đầy đủ Mật khẩu hiện tại, Mật khẩu mới và Xác nhận mật khẩu mới." };
      }

      const isMatch = await comparePassword(currentPassword, dbUser.password);
      if (!isMatch) {
        return { error: "Mật khẩu hiện tại không chính xác." };
      }

      if (newPassword.length < 4) {
        return { error: "Mật khẩu mới phải có ít nhất 4 ký tự." };
      }

      if (newPassword !== confirmPassword) {
        return { error: "Mật khẩu mới và Xác nhận mật khẩu mới không khớp." };
      }

      updateData.password = await hashPassword(newPassword);
    }

    await db.user.update({
      where: { id: admin.id },
      data: updateData,
    });

    revalidatePath("/admin");
    revalidatePath("/admin/profile");

    return {
      success: updateData.password
        ? "Đã cập nhật thông tin cá nhân và mật khẩu mới thành công!"
        : "Đã cập nhật thông tin cá nhân thành công!",
    };
  } catch (error) {
    console.error("Update admin profile failed:", error);
    return { error: "Đã xảy ra lỗi khi cập nhật thông tin. Vui lòng thử lại." };
  }
}

export async function createAdminAccountAction(prevState: any, formData: FormData) {
  const admin = await getAdminUser();
  if (!admin) {
    return { error: "Phiên đăng nhập quản trị đã hết hạn. Vui lòng đăng nhập lại." };
  }

  const username = (formData.get("username") as string)?.trim();
  const email = (formData.get("email") as string)?.trim();
  const password = (formData.get("password") as string) || "";
  const confirmPassword = (formData.get("confirmPassword") as string) || "";

  if (!username || !email || !password || !confirmPassword) {
    return { error: "Vui lòng nhập đầy đủ tất cả các trường." };
  }

  if (password.length < 4) {
    return { error: "Mật khẩu phải có ít nhất 4 ký tự." };
  }

  if (password !== confirmPassword) {
    return { error: "Mật khẩu và Xác nhận mật khẩu không khớp." };
  }

  try {
    const existing = await db.user.findFirst({
      where: {
        OR: [{ username }, { email }],
      },
    });

    if (existing) {
      return { error: "Tên đăng nhập hoặc Email đã tồn tại." };
    }

    const hashedPassword = await hashPassword(password);
    await db.user.create({
      data: {
        username,
        email,
        password: hashedPassword,
        role: "admin",
      },
    });

    revalidatePath("/admin");
    return {
      success: `Đã tạo tài khoản Admin "${username}" thành công!`,
    };
  } catch (error) {
    console.error("Create admin account failed:", error);
    return { error: "Đã xảy ra lỗi khi tạo tài khoản Admin. Vui lòng thử lại." };
  }
}
