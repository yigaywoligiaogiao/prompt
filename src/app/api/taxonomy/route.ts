import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { getTaxonomyOptions } from "@/lib/queries";

export async function GET() {
  const data = await getTaxonomyOptions();
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "无管理员权限" }, { status: 403 });
  }

  const { kind, name, slug, officialUrl, description } = await req.json();
  if (!name?.trim()) {
    return NextResponse.json({ error: "名称不能为空" }, { status: 400 });
  }

  const finalSlug = (slug || name).trim().toLowerCase().replace(/\s+/g, "-");

  try {
    if (kind === "model") {
      const rec = await prisma.aiModel.create({
        data: { name: name.trim(), slug: finalSlug, officialUrl: officialUrl || null },
      });
      return NextResponse.json({ ok: true, item: rec }, { status: 201 });
    }
    if (kind === "scene") {
      const rec = await prisma.scene.create({
        data: { name: name.trim(), slug: finalSlug, description: description || null },
      });
      return NextResponse.json({ ok: true, item: rec }, { status: 201 });
    }
    if (kind === "style") {
      const rec = await prisma.style.create({
        data: { name: name.trim(), slug: finalSlug },
      });
      return NextResponse.json({ ok: true, item: rec }, { status: 201 });
    }
    if (kind === "tag") {
      const rec = await prisma.tag.upsert({
        where: { name: name.trim() },
        update: {},
        create: { name: name.trim() },
      });
      return NextResponse.json({ ok: true, item: rec }, { status: 201 });
    }
    return NextResponse.json({ error: "不支持的分类类型" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "创建失败（名称或标识可能已存在）" }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "无管理员权限" }, { status: 403 });
  }

  const { kind, id } = await req.json();
  if (!id) return NextResponse.json({ error: "缺少 ID" }, { status: 400 });

  try {
    if (kind === "scene") await prisma.scene.delete({ where: { id } });
    else if (kind === "style") await prisma.style.delete({ where: { id } });
    else if (kind === "tag") await prisma.tag.delete({ where: { id } });
    else if (kind === "model") await prisma.aiModel.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "删除失败，可能仍有关联作品" }, { status: 400 });
  }
}
