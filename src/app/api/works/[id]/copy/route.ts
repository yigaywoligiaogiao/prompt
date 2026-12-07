import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/** 记录提示词复制次数 */
export async function POST(_req: Request, { params }: { params: { id: string } }) {
  try {
    await prisma.work.update({
      where: { id: params.id },
      data: { copyCount: { increment: 1 } },
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "记录失败" }, { status: 400 });
  }
}
