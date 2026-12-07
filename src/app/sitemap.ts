import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const staticRoutes = ["", "/explore", "/video", "/image", "/collections", "/camera", "/styles"].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
  }));

  try {
    const [works, collections] = await Promise.all([
      prisma.work.findMany({
        where: { status: "PUBLISHED" },
        select: { id: true, updatedAt: true },
        take: 1000,
      }),
      prisma.collection.findMany({
        select: { slug: true, createdAt: true },
      }),
    ]);

    return [
      ...staticRoutes,
      ...works.map((w) => ({
        url: `${baseUrl}/work/${w.id}`,
        lastModified: w.updatedAt,
      })),
      ...collections.map((c) => ({
        url: `${baseUrl}/collections/${c.slug}`,
        lastModified: c.createdAt,
      })),
    ];
  } catch {
    return staticRoutes;
  }
}
