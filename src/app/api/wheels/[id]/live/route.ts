import { db } from "@/lib/db";
import { getAdminUser } from "@/lib/auth";
import { parseSpinResult } from "@/lib/spin-history";

export const dynamic = "force-dynamic";

interface RouteProps {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteProps) {
  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const includeAdminData = searchParams.get("admin") === "1";

  const [spinHistory, admin] = await Promise.all([
    db.spinHistory.findMany({
      where: { wheelId: id },
      include: {
        user: { select: { username: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    includeAdminData ? getAdminUser() : Promise.resolve(null),
  ]);

  const formattedHistory = spinHistory.map((s) => {
    const d = new Date(s.createdAt);
    const timeStr = `${d.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      timeZone: "Asia/Ho_Chi_Minh",
    })} ${d.toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}`;
    const parsed = parseSpinResult(s.resultLabel, s.user?.username || "Khách");
    return {
      id: s.id,
      participant: parsed.participant,
      prize: parsed.prize,
      time: timeStr,
    };
  });

  let formattedSpinCodes: Array<{
    id: string;
    code: string;
    participantName: string;
    amount: number;
    status: string;
  }> | undefined;

  if (includeAdminData && admin) {
    const spinCodes = await db.spinCode.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    formattedSpinCodes = spinCodes.map((c) => ({
      id: c.id,
      code: c.code,
      participantName: c.participantName || "Khách",
      amount: c.amount,
      status: c.status,
    }));
  }

  return Response.json(
    {
      history: formattedHistory,
      ...(formattedSpinCodes ? { spinCodes: formattedSpinCodes } : {}),
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
