import { notFound } from "next/navigation";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { getMediaUrl } from "@/lib/storage";
import { WorkCard } from "@/components/work-card";
import type { WorkCardItem } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function CollectionDetailPage({ params }: { params: { slug: string } }) {
  const session = await getAuthSession();
  const userId = session?.user?.id;

  const col = await prisma.collection.findUnique({
    where: { slug: params.slug },
    include: {
      works: {
        orderBy: { sortOrder: "asc" },
        include: {
          work: {
            include: {
              model: { select: { id: true, name: true, slug: true } },
              favorites: userId ? { where: { userId }, select: { workId: true } } : false,
            },
          },
        },
      },
    },
  });

  if (!col) notFound();

  const works: WorkCardItem[] = col.works
    .map((cw) => cw.work)
    .filter((w) => w.status === "PUBLISHED")
    .map((w) => ({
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
      {/* 专题头图 */}
      <div className="relative mb-8 overflow-hidden rounded-3xl border border-border bg-muted">
        <div className="relative h-52 sm:h-64 w-full">
          {col.cover && <Image src={getMediaUrl(col.cover)} alt={col.title} fill className="object-cover" />}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6 sm:p-8 flex flex-col justify-end">
            <span className="w-fit rounded-full bg-white/20 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
              专题合集 · {works.length} 篇
            </span>
            <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">{col.title}</h1>
            {col.description && <p className="mt-1.5 max-w-2xl text-sm text-white/85">{col.description}</p>}
          </div>
        </div>
      </div>

      {/* 作品瀑布流 */}
      <div className="columns-2 gap-4 md:columns-3 lg:columns-4">
        {works.map((w) => (
          <div key={w.id} className="mb-4 break-inside-avoid">
            <WorkCard work={w} />
          </div>
        ))}
      </div>
    </div>
  );
}
