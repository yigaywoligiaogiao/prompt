import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles, Flame, Layers } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { getMediaUrl } from "@/lib/storage";
import { SearchBox } from "@/components/search-box";
import { WorkCard } from "@/components/work-card";
import type { WorkCardItem } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getAuthSession();
  const userId = session?.user?.id;

  const [models, scenes, collections, hotTags, featuredRaw, videosRaw, imagesRaw] = await Promise.all([
    prisma.aiModel.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.scene.findMany({ orderBy: { sortOrder: "asc" }, take: 6 }),
    prisma.collection.findMany({
      orderBy: { sortOrder: "asc" },
      take: 3,
      include: { _count: { select: { works: true } } },
    }),
    prisma.tag.findMany({ take: 6, orderBy: { works: { _count: "desc" } } }),
    prisma.work.findMany({
      where: { status: "PUBLISHED", isFeatured: true },
      orderBy: { favoriteCount: "desc" },
      take: 8,
      include: {
        model: { select: { id: true, name: true, slug: true } },
        favorites: userId ? { where: { userId }, select: { workId: true } } : false,
      },
    }),
    prisma.work.findMany({
      where: { status: "PUBLISHED", type: "VIDEO" },
      orderBy: { viewCount: "desc" },
      take: 8,
      include: {
        model: { select: { id: true, name: true, slug: true } },
        favorites: userId ? { where: { userId }, select: { workId: true } } : false,
      },
    }),
    prisma.work.findMany({
      where: { status: "PUBLISHED", type: "IMAGE" },
      orderBy: { viewCount: "desc" },
      take: 12,
      include: {
        model: { select: { id: true, name: true, slug: true } },
        favorites: userId ? { where: { userId }, select: { workId: true } } : false,
      },
    }),
  ]);

  const toCard = (w: typeof featuredRaw[number]): WorkCardItem => ({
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
  });

  const featured = featuredRaw.map(toCard);
  const videos = videosRaw.map(toCard);
  const images = imagesRaw.map(toCard);

  return (
    <div className="mx-auto max-w-7xl px-4">
      {/* Hero 区 */}
      <section className="py-10 text-center sm:py-14">
        <div className="mx-auto inline-flex items-center gap-1.5 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3.5 py-1 text-xs font-medium text-indigo-600 dark:text-indigo-300">
          <Sparkles className="h-3.5 w-3.5" />
          成品 + 提示词 + 参数 + 拆解，四位一体
        </div>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
          看得见的灵感，<span className="brand-gradient-text">复制就能用</span>的提示词
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-muted-foreground sm:text-base">
          精选可灵、即梦、海螺、Vidu、Sora、Midjourney 与 Flux 实测作品，附完整参数与结构拆解，一键拿走即用。
        </p>

        <div className="mx-auto mt-6 max-w-2xl">
          <SearchBox size="lg" />
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="text-muted-foreground">热门搜索：</span>
            {hotTags.map((tag) => (
              <Link
                key={tag.id}
                href={`/search?q=${encodeURIComponent(tag.name)}`}
                className="rounded-full bg-secondary px-3 py-1 text-secondary-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                #{tag.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 模型快捷入口 */}
      <section className="pb-6">
        <div className="no-scrollbar flex items-center gap-2.5 overflow-x-auto py-1">
          {models.map((m) => (
            <Link
              key={m.id}
              href={`/explore?model=${m.slug}`}
              className="flex shrink-0 items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:text-primary"
            >
              <span className="brand-gradient flex h-6 w-6 items-center justify-center rounded-lg text-[11px] font-bold text-white">
                {m.name.slice(0, 1)}
              </span>
              {m.name}
            </Link>
          ))}
        </div>
      </section>

      {/* 本周精选（横向滚动大卡片） */}
      <section className="py-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold sm:text-xl">
            <Flame className="h-5 w-5 text-indigo-500" />
            本周精选
          </h2>
          <Link href="/explore?sort=favorites" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary">
            全部精选 <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2">
          {featured.map((w) => (
            <div key={w.id} className="w-[220px] shrink-0 sm:w-[250px]">
              <WorkCard work={w} />
            </div>
          ))}
        </div>
      </section>

      {/* 热门视频（4 列网格） */}
      <section className="py-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold sm:text-xl">热门视频提示词</h2>
          <Link href="/video" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary">
            查看更多 <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {videos.map((w) => (
            <WorkCard key={w.id} work={w} />
          ))}
        </div>
      </section>

      {/* 热门图片（瀑布流） */}
      <section className="py-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold sm:text-xl">热门图片提示词</h2>
          <Link href="/image" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary">
            查看更多 <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="columns-2 gap-4 md:columns-3 lg:columns-4">
          {images.map((w) => (
            <div key={w.id} className="mb-4 break-inside-avoid">
              <WorkCard work={w} />
            </div>
          ))}
        </div>
      </section>

      {/* 按场景浏览（2x3 图文卡片） */}
      <section className="py-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold sm:text-xl">按场景浏览</h2>
          <Link href="/explore" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary">
            进入作品库 <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          {scenes.map((s) => (
            <Link
              key={s.id}
              href={`/explore?scene=${s.slug}`}
              className="group relative aspect-[16/9] overflow-hidden rounded-2xl border border-border bg-muted shadow-sm"
            >
              {s.cover && (
                <Image
                  src={getMediaUrl(s.cover)}
                  alt={s.name}
                  fill
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent p-4 flex flex-col justify-end">
                <div className="text-base font-bold text-white">{s.name}</div>
                {s.description && <p className="mt-0.5 line-clamp-1 text-xs text-white/80">{s.description}</p>}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 专题合集（3 个大卡片） */}
      <section className="py-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold sm:text-xl">
            <Layers className="h-5 w-5 text-purple-500" />
            专题合集
          </h2>
          <Link href="/collections" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary">
            全部合集 <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {collections.map((c) => (
            <Link
              key={c.id}
              href={`/collections/${c.slug}`}
              className="group overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="relative aspect-[16/9] bg-muted">
                {c.cover && (
                  <Image
                    src={getMediaUrl(c.cover)}
                    alt={c.title}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                )}
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-foreground group-hover:text-primary">{c.title}</h3>
                  <span className="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground">
                    {c._count.works} 篇
                  </span>
                </div>
                {c.description && <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">{c.description}</p>}
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
