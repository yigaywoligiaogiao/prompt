import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";

export async function GET() {
  const session = await getAuthSession();
  if (!session?.user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const favorites = await prisma.favorite.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      work: {
        include: { model: { select: { id: true, name: true, slug: true } } },
      },
    },
  });

  return NextResponse.json({ items: favorites.map((f) => f.work) });
}

export async function POST(req: Request) {
  const session = await getAuthSession();
  if (!session?.user) {
    return NextResponse.json({ error: "请先登录后再收藏" }, { status: 401 });
  }

  const { workId } = await req.json();
  if (!workId) {
    return NextResponse.json({ error: "缺少作品 ID" }, { status: 400 });
  }

  const existing = await prisma.favorite.findUnique({
    where: { userId_workId: { userId: session.user.id, workId } },
  });

  if (existing) {
    await prisma.$transaction([
      prisma.favorite.delete({ where: { userId_workId: { userId: session.user.id, workId } } }),
      prisma.work.update({ where: { id: workId }, data: { favoriteCount: { decrement: 1 } } }),
    ]);
    return NextResponse.json({ favorited: false });
  }

  await prisma.$transaction([
    prisma.favorite.create({ data: { userId: session.user.id, workId } }),
    prisma.work.update({ where: { id: workId }, data: { favoriteCount: { increment: 1 } } }),
  ]);
  return NextResponse.json({ favorited: true });
}
