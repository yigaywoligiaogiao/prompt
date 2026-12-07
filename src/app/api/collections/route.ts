import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";

export async function GET() {
  const collections = await prisma.collection.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      _count: { select: { works: true } },
    },
  });
  return NextResponse.json({ items: collections });
}

export async function POST(req: Request) {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "无管理员权限" }, { status: 403 });
  }

  const { title, slug, description, cover, workIds } = await req.json();
  if (!title?.trim() || !slug?.trim()) {
    return NextResponse.json({ error: "标题和路径标识不能为空" }, { status: 400 });
  }

  try {
    const col = await prisma.collection.create({
      data: {
        title: title.trim(),
        slug: slug.trim().toLowerCase(),
        description: description || null,
        cover: cover || "/placeholders/col-ecommerce-burst.svg",
        works: Array.isArray(workIds)
          ? { create: workIds.map((workId: string, idx: number) => ({ workId, sortOrder: idx + 1 })) }
          : undefined,
      },
    });
    return NextResponse.json({ ok: true, collection: col }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "创建合集失败（slug 可能已存在）" }, { status: 400 });
  }
}
