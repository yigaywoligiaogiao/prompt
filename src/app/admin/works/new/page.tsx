import { getTaxonomyOptions } from "@/lib/queries";
import { WorkForm } from "@/components/admin/work-form";

export const dynamic = "force-dynamic";

export default async function NewWorkPage() {
  const { models, scenes, styles } = await getTaxonomyOptions();
  return (
    <div>
      <h1 className="mb-6 text-xl font-bold">新增提示词作品</h1>
      <WorkForm models={models} scenes={scenes} styles={styles} />
    </div>
  );
}
