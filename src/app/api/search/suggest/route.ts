import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/** 搜索框下拉联想：返回匹配的热门标签与作品标题 */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim() || "";

  const [tags, works] = await Promise.all([
    prisma.tag.findMany({
      where: q ? { name: { contains: q } } : undefined,
      take: 6,
      orderBy: { works: { _count: "desc" } },
    }),
    q
      ? prisma.work.findMany({
          where: { status: "PUBLISHED", title: { contains: q } },
          select: { id: true, title: true, type: true },
          take: 5,
        })
      : Promise.resolve([]),
  ]);

  return NextResponse.json({
    tags: tags.map((t) => t.name),
    works,
  });
}
