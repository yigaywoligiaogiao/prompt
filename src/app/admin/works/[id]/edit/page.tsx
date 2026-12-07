import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getTaxonomyOptions } from "@/lib/queries";
import { parseBreakdown, parseParams } from "@/lib/types";
import { WorkForm } from "@/components/admin/work-form";

export const dynamic = "force-dynamic";

export default async function EditWorkPage({ params }: { params: { id: string } }) {
  const [taxonomy, work] = await Promise.all([
    getTaxonomyOptions(),
    prisma.work.findUnique({
      where: { id: params.id },
      include: { scenes: true, styles: true, tags: { include: { tag: true } } },
    }),
  ]);

  if (!work) notFound();

  const paramObj = parseParams(work.params);

  return (
    <div>
      <h1 className="mb-6 text-xl font-bold">编辑作品</h1>
      <WorkForm
        models={taxonomy.models}
        scenes={taxonomy.scenes}
        styles={taxonomy.styles}
        initialData={{
          id: work.id,
          title: work.title,
          type: work.type as "IMAGE" | "VIDEO",
          status: work.status as "DRAFT" | "PUBLISHED" | "OFFLINE",
          isFeatured: work.isFeatured,
          mediaUrl: work.mediaUrl,
          coverUrl: work.coverUrl,
          previewUrl: work.previewUrl || "",
          aspectRatio: work.aspectRatio,
          duration: work.duration ? String(work.duration) : "",
          modelId: work.modelId,
          modelVersion: work.modelVersion || "",
          promptZh: work.promptZh,
          promptEn: work.promptEn || "",
          negativePrompt: work.negativePrompt || "",
          breakdown: parseBreakdown(work.breakdown),
          params: Object.entries(paramObj).map(([key, value]) => ({ key, value })),
          notes: work.notes || "",
          sourceNote: work.sourceNote || "",
          testedAt: work.testedAt ? work.testedAt.toISOString().slice(0, 10) : "",
          generateUrl: work.generateUrl || "",
          sceneIds: work.scenes.map((s) => s.sceneId),
          styleIds: work.styles.map((s) => s.styleId),
          tags: work.tags.map((t) => t.tag.name).join(", "),
        }}
      />
    </div>
  );
}
