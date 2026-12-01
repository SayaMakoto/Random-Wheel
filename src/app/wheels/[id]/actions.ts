"use server";

import { db } from "@/lib/db";
import { getCurrentUser, getAdminUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function executeSpinAction(wheelId: string, participantName?: string, spinCode?: string) {
  const admin = await getAdminUser();
  const normalizedCode = spinCode?.trim().toUpperCase();

  if (!admin && !normalizedCode) {
    return { error: "Vui lòng nhập mã quay trước khi quay." };
  }

  try {
    const result = await db.$transaction(async (tx) => {
      let remainingCredits = -1;
      let codeParticipantName = "";

      // 1. Nếu có mã quay (phía User), luôn kiểm tra và trừ lượt trực tiếp trên Mã quay
      if (normalizedCode) {
        const codeRecord = await tx.spinCode.findUnique({
          where: { code: normalizedCode },
        });

        if (!codeRecord || codeRecord.amount <= 0 || codeRecord.status === "used") {
          return { error: "Mã quay không hợp lệ hoặc đã hết lượt sử dụng." };
        }

        const nextAmount = codeRecord.amount - 1;
        await tx.spinCode.update({
          where: { id: codeRecord.id },
          data: {
            amount: nextAmount,
            status: nextAmount <= 0 ? "used" : "unused",
          },
        });

        remainingCredits = nextAmount;
        codeParticipantName = codeRecord.participantName?.trim() || "Khách";
      }

      // 2. Lấy thông tin vòng quay
      const wheel = await tx.wheel.findUnique({
        where: { id: wheelId },
      });

      if (!wheel || wheel.isDeleted) {
        return { error: "Vòng quay không tồn tại hoặc đã bị xóa." };
      }

      let slices: Array<{ id: string; label: string; color: string; weight: number; enabled: boolean }> = [];
      try {
        slices = JSON.parse(wheel.slices);
      } catch {
        return { error: "Cấu hình vòng quay không hợp lệ." };
      }

      const activeSlices = slices.filter((s) => s.enabled);
      if (activeSlices.length === 0) {
        return { error: "Vòng quay hiện không có mục nào kích hoạt." };
      }

      // 3. Logic chọn kết quả:
      // Ưu tiên Prankmode do Admin chỉ định nếu có
      let wonSlice = null;
      if (wheel.customWinnerId && wheel.customWinnerId !== "random") {
        wonSlice = activeSlices.find((s) => s.id === wheel.customWinnerId);
      }

      // Nếu không có Prankmode hoặc ID không khớp, thực hiện bốc thăm theo trọng số
      if (!wonSlice) {
        const totalWeight = activeSlices.reduce((acc, item) => acc + (item.weight > 0 ? item.weight : 1), 0);
        let randomVal = Math.random() * totalWeight;

        for (const item of activeSlices) {
          randomVal -= (item.weight > 0 ? item.weight : 1);
          if (randomVal <= 0) {
            wonSlice = item;
            break;
          }
        }
      }

      if (!wonSlice) wonSlice = activeSlices[0];

      // 4. Lưu trực tiếp lịch sử lượt quay trên Server
      const finalParticipant = normalizedCode
        ? codeParticipantName
        : (participantName?.trim() || admin?.username || "Khách");

      // Encode participant name and prize into JSON string so it permanently survives page refreshes
      const resultData = JSON.stringify({
        participant: finalParticipant,
        prize: wonSlice.label,
      });

      const historyRecord = await tx.spinHistory.create({
        data: {
          wheelId,
          userId: admin ? admin.id : null,
          resultLabel: resultData,
        },
      });

      const winningIndex = activeSlices.findIndex((s) => s.id === wonSlice.id);

      return {
        success: true,
        winningIndex: winningIndex >= 0 ? winningIndex : 0,
        wonItem: wonSlice,
        remainingCredits,
        participantName: finalParticipant,
        historyId: historyRecord.id,
        createdAt: historyRecord.createdAt.toISOString(),
      };
    }, { maxWait: 10000, timeout: 15000 });

    if ("success" in result && result.success) {
      revalidatePath(`/wheels/${wheelId}`);
      revalidatePath(`/admin/wheels/${wheelId}/view`);
      revalidatePath("/admin");
    }

    return result;
  } catch (error) {
    console.error("Execute spin failed:", error);
    const detail = error instanceof Error ? error.message : "";
    return { error: `Không thể xử lý lượt quay. ${detail ? `(${detail})` : "Vui lòng thử lại."}` };
  }
}

export async function clearWheelHistoryAction(wheelId: string) {
  const admin = await getAdminUser();
  if (!admin) return { error: "Chỉ quản trị viên mới có quyền xoá lịch sử." };
  try {
    await db.spinHistory.deleteMany({
      where: { wheelId },
    });
    revalidatePath(`/wheels/${wheelId}`);
    revalidatePath(`/admin/wheels/${wheelId}/view`);
    revalidatePath("/admin");
    return { success: true };
  } catch {
    return { error: "Không thể xoá lịch sử quay." };
  }
}

export async function saveSpinAction(wheelId: string, resultLabel: string) {
  const user = (await getCurrentUser()) || (await getAdminUser());
  if (!user) return { error: "Bạn cần đăng nhập và nhập mã quay để quay." };
  try {
    await db.spinHistory.create({
      data: {
        wheelId,
        userId: user ? user.id : null,
        resultLabel,
      },
    });
    // Trigger Server Component re-validation to update the spin history list instantly
    revalidatePath(`/wheels/${wheelId}`);
    return { success: true };
  } catch (e) {
    console.error("Failed to save spin history:", e);
    return { error: "Không thể lưu lịch sử quay" };
  }
}

export async function redeemSpinCodeAction(code: string) {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return { error: "Vui lòng nhập mã quay." };
  try {
    const spinCode = await db.spinCode.findUnique({ where: { code: normalized } });
    if (!spinCode || spinCode.amount <= 0 || spinCode.status === "used") {
      return { error: "Mã quay không hợp lệ hoặc đã được sử dụng." };
    }
    return {
      success: true,
      code: spinCode.code,
      remaining: spinCode.amount,
      participantName: spinCode.participantName || "Khách",
    };
  } catch {
    return { error: "Không thể kiểm tra mã quay. Vui lòng thử lại." };
  }
}

export async function createQuickSpinCodeAction(
  wheelId: string,
  code: string,
  participantName: string,
  amount = 1
) {
  const admin = await getAdminUser();
  if (!admin) return { error: "Chỉ quản trị viên mới có quyền tạo mã quay." };

  const normalizedCode = code.trim().toUpperCase();
  const cleanParticipant = participantName.trim();

  if (!normalizedCode) return { error: "Vui lòng nhập tên mã quay." };
  if (!cleanParticipant) return { error: "Vui lòng chọn người tham gia." };

  try {
    const existing = await db.spinCode.findUnique({ where: { code: normalizedCode } });
    if (existing) return { error: `Mã "${normalizedCode}" đã tồn tại.` };

    const created = await db.spinCode.create({
      data: {
        code: normalizedCode,
        participantName: cleanParticipant,
        amount: Math.max(1, amount),
        status: "unused",
      },
    });

    revalidatePath(`/admin/wheels/${wheelId}/view`);
    revalidatePath("/admin/spin-codes");
    return {
      success: true,
      spinCode: {
        id: created.id,
        code: created.code,
        participantName: created.participantName || cleanParticipant,
        amount: created.amount,
        status: created.status,
      },
    };
  } catch {
    return { error: "Không thể tạo mã quay. Vui lòng thử lại." };
  }
}

export async function consumeSpinCreditAction() {
  const user = (await getCurrentUser()) || (await getAdminUser());
  if (!user) return { error: "Vui lòng đăng nhập và nhập mã quay." };
  if (user.role === "admin") return { success: true, remaining: -1 };
  try {
    const redemption = await db.spinCodeRedemption.findFirst({ where: { userId: user.id, remaining: { gt: 0 } }, orderBy: { createdAt: "asc" } });
    if (!redemption) return { error: "Bạn không còn lượt quay. Hãy nhập mã quay mới." };
    const updated = await db.spinCodeRedemption.update({ where: { id: redemption.id }, data: { remaining: { decrement: 1 } } });
    return { success: true, remaining: updated.remaining };
  } catch { return { error: "Không thể xác nhận lượt quay." }; }
}
