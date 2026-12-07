import { prisma } from "@/lib/prisma";
import { AdminWorksTable } from "@/components/admin/works-table";

export const dynamic = "force-dynamic";

export default async function AdminWorksPage() {
  const works = await prisma.work.findMany({
    orderBy: { createdAt: "desc" },
    include: { model: { select: { name: true } } },
  });

  const rows = works.map((w) => ({
    id: w.id,
    title: w.title,
    type: w.type,
    status: w.status,
    coverUrl: w.coverUrl,
    modelName: w.model.name,
    publishedAt: w.publishedAt?.toISOString() ?? null,
    createdAt: w.createdAt.toISOString(),
  }));

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold">作品管理（共 {rows.length} 条）</h1>
      <AdminWorksTable works={rows} />
    </div>
  );
}
