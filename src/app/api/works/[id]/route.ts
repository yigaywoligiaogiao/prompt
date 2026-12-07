import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const work = await prisma.work.findUnique({
    where: { id: params.id },
    include: {
      model: true,
      author: { select: { id: true, nickname: true, avatar: true } },
      scenes: { include: { scene: true } },
      styles: { include: { style: true } },
      tags: { include: { tag: true } },
      references: { orderBy: { sort: "asc" } },
    },
  });

  if (!work) {
    return NextResponse.json({ error: "作品不存在" }, { status: 404 });
  }
  return NextResponse.json(work);
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "无管理员权限" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { sceneIds, styleIds, tags, references, breakdown, params: workParams, testedAt, ...rest } = body;

    const updateData: Record<string, unknown> = { ...rest };
    if (breakdown !== undefined) updateData.breakdown = JSON.stringify(breakdown);
    if (workParams !== undefined) updateData.params = JSON.stringify(workParams);
    if (testedAt !== undefined) updateData.testedAt = testedAt ? new Date(testedAt) : null;
    if (rest.status === "PUBLISHED") updateData.publishedAt = new Date();

    if (Array.isArray(sceneIds)) {
      await prisma.workScene.deleteMany({ where: { workId: params.id } });
      updateData.scenes = { create: sceneIds.map((sceneId: string) => ({ sceneId })) };
    }
    if (Array.isArray(styleIds)) {
      await prisma.workStyle.deleteMany({ where: { workId: params.id } });
      updateData.styles = { create: styleIds.map((styleId: string) => ({ styleId })) };
    }
    if (Array.isArray(tags)) {
      await prisma.workTag.deleteMany({ where: { workId: params.id } });
      const tagRecords = await Promise.all(
        tags
          .map((t: string) => t.trim())
          .filter(Boolean)
          .map((name: string) => prisma.tag.upsert({ where: { name }, update: {}, create: { name } }))
      );
      updateData.tags = { create: tagRecords.map((t) => ({ tagId: t.id })) };
    }
    if (Array.isArray(references)) {
      await prisma.workReference.deleteMany({ where: { workId: params.id } });
      updateData.references = {
        create: references.map((r: { url: string; label?: string }, idx: number) => ({
          url: r.url,
          label: r.label,
          sort: idx,
        })),
      };
    }

    const updated = await prisma.work.update({
      where: { id: params.id },
      data: updateData,
    });

    return NextResponse.json({ ok: true, work: updated });
  } catch (err) {
    console.error("更新作品失败:", err);
    return NextResponse.json({ error: "更新作品失败" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "无管理员权限" }, { status: 403 });
  }

  await prisma.work.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
