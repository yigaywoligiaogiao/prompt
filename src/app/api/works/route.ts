import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { queryWorks } from "@/lib/queries";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const session = await getAuthSession();

  const data = await queryWorks(
    {
      type: searchParams.get("type") || undefined,
      model: searchParams.get("model") || undefined,
      scene: searchParams.get("scene") || undefined,
      style: searchParams.get("style") || undefined,
      ratio: searchParams.get("ratio") || undefined,
      duration: searchParams.get("duration") || undefined,
      sort: searchParams.get("sort") || undefined,
      q: searchParams.get("q") || undefined,
      page: Number(searchParams.get("page") || 1),
      limit: Number(searchParams.get("limit") || 20),
    },
    session?.user?.id
  );

  return NextResponse.json(data);
}

const createWorkSchema = z.object({
  title: z.string().min(1, "标题不能为空"),
  type: z.enum(["IMAGE", "VIDEO"]),
  status: z.enum(["DRAFT", "PUBLISHED", "OFFLINE"]).default("PUBLISHED"),
  isFeatured: z.boolean().default(false),
  mediaUrl: z.string().min(1, "请上传主媒体文件"),
  coverUrl: z.string().min(1, "请提供封面图"),
  previewUrl: z.string().optional().nullable(),
  width: z.number().int().positive().default(1080),
  height: z.number().int().positive().default(1920),
  aspectRatio: z.string().default("9:16"),
  duration: z.number().optional().nullable(),
  modelId: z.string().min(1, "请选择模型"),
  modelVersion: z.string().optional().nullable(),
  promptZh: z.string().min(1, "中文提示词不能为空"),
  promptEn: z.string().optional().nullable(),
  negativePrompt: z.string().optional().nullable(),
  breakdown: z.array(z.object({ category: z.string(), text: z.string(), note: z.string().optional() })).optional(),
  params: z.record(z.string()).optional(),
  notes: z.string().optional().nullable(),
  sourceNote: z.string().optional().nullable(),
  testedAt: z.string().optional().nullable(),
  generateUrl: z.string().optional().nullable(),
  sceneIds: z.array(z.string()).default([]),
  styleIds: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
  references: z.array(z.object({ url: z.string(), label: z.string().optional() })).default([]),
});

export async function POST(req: Request) {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "无管理员权限" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = createWorkSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "参数校验失败" }, { status: 400 });
    }

    const d = parsed.data;
    const tagRecords = await Promise.all(
      d.tags
        .map((t) => t.trim())
        .filter(Boolean)
        .map((name) =>
          prisma.tag.upsert({
            where: { name },
            update: {},
            create: { name },
          })
        )
    );

    const work = await prisma.work.create({
      data: {
        title: d.title,
        type: d.type,
        status: d.status,
        isFeatured: d.isFeatured,
        mediaUrl: d.mediaUrl,
        coverUrl: d.coverUrl,
        previewUrl: d.previewUrl || null,
        width: d.width,
        height: d.height,
        aspectRatio: d.aspectRatio,
        duration: d.type === "VIDEO" ? d.duration ?? null : null,
        modelId: d.modelId,
        modelVersion: d.modelVersion || null,
        promptZh: d.promptZh,
        promptEn: d.promptEn || null,
        negativePrompt: d.negativePrompt || null,
        breakdown: d.breakdown ? JSON.stringify(d.breakdown) : null,
        params: d.params ? JSON.stringify(d.params) : null,
        notes: d.notes || null,
        sourceNote: d.sourceNote || null,
        testedAt: d.testedAt ? new Date(d.testedAt) : new Date(),
        publishedAt: d.status === "PUBLISHED" ? new Date() : null,
        generateUrl: d.generateUrl || null,
        authorId: session.user.id,
        scenes: { create: d.sceneIds.map((sceneId) => ({ sceneId })) },
        styles: { create: d.styleIds.map((styleId) => ({ styleId })) },
        tags: { create: tagRecords.map((t) => ({ tagId: t.id })) },
        references: {
          create: d.references.map((r, i) => ({ url: r.url, label: r.label, sort: i })),
        },
      },
    });

    return NextResponse.json({ ok: true, id: work.id, work }, { status: 201 });
  } catch (err) {
    console.error("创建作品失败:", err);
    return NextResponse.json({ error: "创建作品失败" }, { status: 500 });
  }
}
