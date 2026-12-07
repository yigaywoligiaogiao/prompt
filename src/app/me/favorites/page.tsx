import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";
import { WorkCard } from "@/components/work-card";
import type { WorkCardItem } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function FavoritesPage() {
  const session = await getAuthSession();
  if (!session?.user) {
    redirect("/login?callbackUrl=/me/favorites");
  }

  const favs = await prisma.favorite.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      work: {
        include: { model: { select: { id: true, name: true, slug: true } } },
      },
    },
  });

  const works: WorkCardItem[] = favs.map((f) => ({
    id: f.work.id,
    title: f.work.title,
    type: f.work.type as "IMAGE" | "VIDEO",
    coverUrl: f.work.coverUrl,
    mediaUrl: f.work.mediaUrl,
    previewUrl: f.work.previewUrl,
    width: f.work.width,
    height: f.work.height,
    aspectRatio: f.work.aspectRatio,
    duration: f.work.duration,
    promptZh: f.work.promptZh,
    favoriteCount: f.work.favoriteCount,
    copyCount: f.work.copyCount,
    viewCount: f.work.viewCount,
    isFeatured: f.work.isFeatured,
    model: f.work.model,
    isFavorited: true,
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">我的收藏</h1>
          <p className="mt-1 text-sm text-muted-foreground">共收藏 {works.length} 条提示词作品</p>
        </div>
        <Link href="/me" className="text-sm text-primary hover:underline">返回个人中心</Link>
      </div>

      {works.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card py-16 text-center">
          <p className="text-base font-medium">还没有收藏任何作品</p>
          <Link href="/explore" className="brand-gradient mt-4 inline-flex h-11 items-center rounded-xl px-6 text-sm font-medium text-white">
            去作品库逛逛
          </Link>
        </div>
      ) : (
        <div className="columns-2 gap-4 md:columns-3 lg:columns-4">
          {works.map((w) => (
            <div key={w.id} className="mb-4 break-inside-avoid">
              <WorkCard work={w} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
