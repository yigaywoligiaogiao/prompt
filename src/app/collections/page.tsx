import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { getMediaUrl } from "@/lib/storage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "专题合集",
  description: "按高频创作主题整理的精选 AI 提示词合集。",
};

export default async function CollectionsPage() {
  const collections = await prisma.collection.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { works: true } } },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-bold">专题合集</h1>
      <p className="mt-1 text-sm text-muted-foreground">系统梳理高频商用场景与风格，成套拿走更高效</p>

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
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
            <div className="p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold group-hover:text-primary">{c.title}</h2>
                <span className="shrink-0 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium">
                  {c._count.works} 篇作品
                </span>
              </div>
              {c.description && <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{c.description}</p>}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
