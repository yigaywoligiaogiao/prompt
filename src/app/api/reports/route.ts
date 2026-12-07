import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";

const reportSchema = z.object({
  workId: z.string().min(1),
  type: z.enum(["COPYRIGHT", "INAPPROPRIATE", "BROKEN", "OTHER"]).default("COPYRIGHT"),
  reason: z.string().min(5, "请至少填写 5 个字的说明"),
  contact: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = reportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "参数有误" }, { status: 400 });
    }

    const report = await prisma.report.create({
      data: parsed.data,
    });
    return NextResponse.json({ ok: true, id: report.id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "提交失败，请稍后重试" }, { status: 500 });
  }
}

export async function GET() {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "无管理员权限" }, { status: 403 });
  }
  const reports = await prisma.report.findMany({
    orderBy: { createdAt: "desc" },
    include: { work: { select: { id: true, title: true } } },
  });
  return NextResponse.json({ items: reports });
}
