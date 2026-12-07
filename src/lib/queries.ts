import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export interface ExploreFilterParams {
  type?: string;
  model?: string;
  scene?: string;
  style?: string;
  ratio?: string;
  duration?: string; // lte5 | 5to10 | gt10
  sort?: string; // latest | hot | favorites
  q?: string;
  page?: number;
  limit?: number;
}

/** 获取全局筛选元数据（模型 / 场景 / 风格 / 热门标签） */
export async function getTaxonomyOptions() {
  const [models, scenes, styles, tags] = await Promise.all([
    prisma.aiModel.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.scene.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.style.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.tag.findMany({
      take: 16,
      orderBy: { works: { _count: "desc" } },
    }),
  ]);
  return { models, scenes, styles, tags };
}

/** 通用作品分页查询（用于作品库、视频专区、图片专区、搜索页及 API） */
export async function queryWorks(params: ExploreFilterParams, userId?: string) {
  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(40, Math.max(1, Number(params.limit) || 20));
  const skip = (page - 1) * limit;

  const where: Prisma.WorkWhereInput = {
    status: "PUBLISHED",
  };

  if (params.type === "VIDEO" || params.type === "IMAGE") {
    where.type = params.type;
  }
  if (params.model) {
    where.model = { slug: params.model };
  }
  if (params.scene) {
    where.scenes = { some: { scene: { slug: params.scene } } };
  }
  if (params.style) {
    where.styles = { some: { style: { slug: params.style } } };
  }
  if (params.ratio) {
    where.aspectRatio = params.ratio;
  }
  if (params.duration && (!params.type || params.type === "VIDEO")) {
    if (params.duration === "lte5") where.duration = { lte: 5 };
    else if (params.duration === "5to10") where.duration = { gt: 5, lte: 10 };
    else if (params.duration === "gt10") where.duration = { gt: 10 };
  }
  if (params.q && params.q.trim()) {
    const keyword = params.q.trim();
    where.OR = [
      { title: { contains: keyword } },
      { promptZh: { contains: keyword } },
      { promptEn: { contains: keyword } },
      { tags: { some: { tag: { name: { contains: keyword } } } } },
    ];
  }

  let orderBy: Prisma.WorkOrderByWithRelationInput = { publishedAt: "desc" };
  if (params.sort === "hot") {
    orderBy = { viewCount: "desc" };
  } else if (params.sort === "favorites") {
    orderBy = { favoriteCount: "desc" };
  }

  const [total, works] = await Promise.all([
    prisma.work.count({ where }),
    prisma.work.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      include: {
        model: { select: { id: true, name: true, slug: true } },
        favorites: userId ? { where: { userId }, select: { workId: true } } : false,
      },
    }),
  ]);

  const items = works.map((w) => ({
    id: w.id,
    title: w.title,
    type: w.type as "IMAGE" | "VIDEO",
    coverUrl: w.coverUrl,
    mediaUrl: w.mediaUrl,
    previewUrl: w.previewUrl,
    width: w.width,
    height: w.height,
    aspectRatio: w.aspectRatio,
    duration: w.duration,
    promptZh: w.promptZh,
    favoriteCount: w.favoriteCount,
    copyCount: w.copyCount,
    viewCount: w.viewCount,
    isFeatured: w.isFeatured,
    model: w.model,
    isFavorited: Array.isArray(w.favorites) ? w.favorites.length > 0 : false,
  }));

  return {
    items,
    total,
    page,
    limit,
    hasMore: skip + items.length < total,
  };
}
