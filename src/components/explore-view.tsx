import { Suspense } from "react";
import { getAuthSession } from "@/lib/auth";
import { getTaxonomyOptions, queryWorks } from "@/lib/queries";
import { FilterBar } from "@/components/filter-bar";
import { MasonryFeed } from "@/components/masonry-feed";

interface ExploreViewProps {
  title: string;
  subtitle: string;
  lockedType?: "VIDEO" | "IMAGE";
  searchParams: Record<string, string | string[] | undefined>;
}

export async function ExploreView({ title, subtitle, lockedType, searchParams }: ExploreViewProps) {
  const getStr = (k: string) => {
    const v = searchParams[k];
    return typeof v === "string" ? v : undefined;
  };

  const session = await getAuthSession();
  const [taxonomy, result] = await Promise.all([
    getTaxonomyOptions(),
    queryWorks(
      {
        type: lockedType || getStr("type"),
        model: getStr("model"),
        scene: getStr("scene"),
        style: getStr("style"),
        ratio: getStr("ratio"),
        duration: getStr("duration"),
        sort: getStr("sort"),
        q: getStr("q"),
        page: 1,
        limit: 20,
      },
      session?.user?.id
    ),
  ]);

  const qs = new URLSearchParams();
  const effectiveType = lockedType || getStr("type");
  if (effectiveType) qs.set("type", effectiveType);
  for (const key of ["model", "scene", "style", "ratio", "duration", "sort", "q"]) {
    const val = getStr(key);
    if (val) qs.set(key, val);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-4">
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {subtitle} · 共 {result.total} 条作品
        </p>
      </div>

      <Suspense fallback={null}>
        <FilterBar
          models={taxonomy.models}
          scenes={taxonomy.scenes}
          styles={taxonomy.styles}
          lockedType={lockedType}
        />
      </Suspense>

      <div className="mt-6">
        <MasonryFeed
          initialItems={result.items}
          initialHasMore={result.hasMore}
          queryString={qs.toString()}
        />
      </div>
    </div>
  );
}
