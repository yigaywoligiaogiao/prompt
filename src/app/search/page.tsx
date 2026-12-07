import { Suspense } from "react";
import Link from "next/link";
import { getAuthSession } from "@/lib/auth";
import { getTaxonomyOptions, queryWorks } from "@/lib/queries";
import { SearchBox } from "@/components/search-box";
import { FilterBar } from "@/components/filter-bar";
import { MasonryFeed } from "@/components/masonry-feed";
import { WorkCard } from "@/components/work-card";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const getStr = (k: string) => (typeof searchParams[k] === "string" ? (searchParams[k] as string) : undefined);
  const q = getStr("q") || "";
  const session = await getAuthSession();

  const [taxonomy, result] = await Promise.all([
    getTaxonomyOptions(),
    queryWorks(
      {
        q,
        type: getStr("type"),
        model: getStr("model"),
        scene: getStr("scene"),
        style: getStr("style"),
        ratio: getStr("ratio"),
        duration: getStr("duration"),
        sort: getStr("sort"),
        page: 1,
        limit: 20,
      },
      session?.user?.id
    ),
  ]);

  const fallbackHot = result.total === 0 ? await queryWorks({ sort: "hot", limit: 8 }, session?.user?.id) : null;

  const qs = new URLSearchParams();
  for (const key of ["q", "type", "model", "scene", "style", "ratio", "duration", "sort"]) {
    const v = getStr(key);
    if (v) qs.set(key, v);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mx-auto mb-6 max-w-2xl">
        <SearchBox size="lg" defaultValue={q} />
        <p className="mt-2 text-center text-sm text-muted-foreground">
          {q ? (
            <>
              关键词 “<span className="font-medium text-foreground">{q}</span>” 共找到{" "}
              <span className="font-semibold text-primary">{result.total}</span> 个结果
            </>
          ) : (
            <>共找到 {result.total} 个作品</>
          )}
        </p>
      </div>

      <Suspense fallback={null}>
        <FilterBar models={taxonomy.models} scenes={taxonomy.scenes} styles={taxonomy.styles} />
      </Suspense>

      <div className="mt-6">
        {result.total > 0 ? (
          <MasonryFeed initialItems={result.items} initialHasMore={result.hasMore} queryString={qs.toString()} />
        ) : (
          <div className="space-y-8">
            <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
              <p className="text-base font-medium">没有找到与 “{q}” 匹配的作品</p>
              <p className="mt-1 text-sm text-muted-foreground">试试以下热门标签或浏览热门推荐：</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {taxonomy.tags.slice(0, 10).map((t) => (
                  <Link
                    key={t.id}
                    href={`/search?q=${encodeURIComponent(t.name)}`}
                    className="rounded-full bg-secondary px-3 py-1 text-xs hover:bg-primary hover:text-primary-foreground transition-colors"
                  >
                    #{t.name}
                  </Link>
                ))}
              </div>
            </div>

            {fallbackHot && fallbackHot.items.length > 0 && (
              <div>
                <h2 className="mb-4 text-lg font-bold">热门作品推荐</h2>
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                  {fallbackHot.items.map((w) => (
                    <WorkCard key={w.id} work={w} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
