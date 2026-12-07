import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";

/** 后台批量上下架作品 */
export async function PATCH(req: Request) {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "无管理员权限" }, { status: 403 });
  }

  const { ids, status } = await req.json();
  if (!Array.isArray(ids) || !["DRAFT", "PUBLISHED", "OFFLINE"].includes(status)) {
    return NextResponse.json({ error: "参数无效" }, { status: 400 });
  }

  await prisma.work.updateMany({
    where: { id: { in: ids } },
    data: {
      status,
      ...(status === "PUBLISHED" ? { publishedAt: new Date() } : {}),
    },
  });

  return NextResponse.json({ ok: true });
}
