import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { getMediaUrl } from "@/lib/storage";
import { parseBreakdown, parseParams, type WorkCardItem } from "@/lib/types";
import { WorkDetailClient } from "@/components/work-detail-client";
import { WorkCard } from "@/components/work-card";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const work = await prisma.work.findUnique({
    where: { id: params.id },
    include: { model: true },
  });
  if (!work) return { title: "作品不存在" };

  const siteName = process.env.NEXT_PUBLIC_SITE_NAME || "提示词灵感库";
  return {
    title: `${work.title} - ${work.model.name}提示词`,
    description: `${work.promptZh.slice(0, 140)}... 完整参数与提示词拆解尽在${siteName}。`,
    openGraph: {
      title: `${work.title} - ${work.model.name}提示词`,
      description: work.promptZh.slice(0, 140),
      images: [getMediaUrl(work.coverUrl)],
    },
  };
}

export default async function WorkDetailPage({ params }: { params: { id: string } }) {
  const session = await getAuthSession();
  const userId = session?.user?.id;

  const work = await prisma.work.findUnique({
    where: { id: params.id },
    include: {
      model: true,
      author: { select: { nickname: true } },
      scenes: { include: { scene: true } },
      styles: { include: { style: true } },
      tags: { include: { tag: true } },
      references: { orderBy: { sort: "asc" } },
      favorites: userId ? { where: { userId }, select: { workId: true } } : false,
    },
  });

  if (!work || (work.status !== "PUBLISHED" && session?.user?.role !== "ADMIN")) {
    notFound();
  }

  // 异步递增浏览量（不阻塞渲染）
  prisma.work.update({ where: { id: work.id }, data: { viewCount: { increment: 1 } } }).catch(() => {});

  // 查询 6 个相似作品（同类型优先同模型或同场景）
  const similarRaw = await prisma.work.findMany({
    where: {
      status: "PUBLISHED",
      id: { not: work.id },
      type: work.type,
    },
    orderBy: { favoriteCount: "desc" },
    take: 6,
    include: {
      model: { select: { id: true, name: true, slug: true } },
      favorites: userId ? { where: { userId }, select: { workId: true } } : false,
    },
  });

  const similarWorks: WorkCardItem[] = similarRaw.map((w) => ({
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

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <WorkDetailClient
        work={{
          id: work.id,
          title: work.title,
          type: work.type as "IMAGE" | "VIDEO",
          mediaUrl: work.mediaUrl,
          coverUrl: work.coverUrl,
          aspectRatio: work.aspectRatio,
          duration: work.duration,
          model: {
            name: work.model.name,
            slug: work.model.slug,
            officialUrl: work.model.officialUrl,
          },
          modelVersion: work.modelVersion,
          promptZh: work.promptZh,
          promptEn: work.promptEn,
          negativePrompt: work.negativePrompt,
          breakdown: parseBreakdown(work.breakdown),
          params: parseParams(work.params),
          notes: work.notes,
          sourceNote: work.sourceNote,
          testedAt: work.testedAt?.toISOString() ?? null,
          publishedAt: work.publishedAt?.toISOString() ?? null,
          generateUrl: work.generateUrl,
          authorName: work.author?.nickname ?? null,
          favoriteCount: work.favoriteCount,
          isFavorited: Array.isArray(work.favorites) ? work.favorites.length > 0 : false,
          scenes: work.scenes.map((s) => ({ name: s.scene.name, slug: s.scene.slug })),
          styles: work.styles.map((s) => ({ name: s.style.name, slug: s.style.slug })),
          tags: work.tags.map((t) => t.tag.name),
          references: work.references.map((r) => ({ id: r.id, url: r.url, label: r.label })),
        }}
      />

      {/* 相似作品推荐 */}
      {similarWorks.length > 0 && (
        <section className="mt-12 border-t border-border pt-8">
          <h2 className="mb-4 text-lg font-bold">相似作品推荐</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {similarWorks.map((item) => (
              <WorkCard key={item.id} work={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
