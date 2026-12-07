"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import type { WorkCardItem } from "@/lib/types";
import { WorkCard } from "@/components/work-card";
import { Skeleton } from "@/components/ui/skeleton";

interface MasonryFeedProps {
  initialItems: WorkCardItem[];
  initialHasMore: boolean;
  queryString: string;
}

export function MasonryFeed({ initialItems, initialHasMore, queryString }: MasonryFeedProps) {
  const [items, setItems] = useState<WorkCardItem[]>(initialItems);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loading, setLoading] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setItems(initialItems);
    setPage(1);
    setHasMore(initialHasMore);
  }, [initialItems, initialHasMore, queryString]);

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      const nextPage = page + 1;
      const sep = queryString ? "&" : "";
      const res = await fetch(`/api/works?${queryString}${sep}page=${nextPage}&limit=20`);
      if (res.ok) {
        const data = await res.json();
        setItems((prev) => [...prev, ...data.items]);
        setPage(nextPage);
        setHasMore(data.hasMore);
      }
    } finally {
      setLoading(false);
    }
  }, [loading, hasMore, page, queryString]);

  useEffect(() => {
    if (!sentinelRef.current || !hasMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) loadMore();
      },
      { rootMargin: "240px" }
    );
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [hasMore, loadMore]);

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card py-16 text-center">
        <p className="text-base font-medium text-foreground">暂时没有符合条件的作品</p>
        <p className="mt-1 text-sm text-muted-foreground">试试切换筛选条件或更换关键词</p>
      </div>
    );
  }

  return (
    <div>
      {/* 桌面 4 列 / 平板 3 列 / 手机 2 列 瀑布流 */}
      <div className="columns-2 gap-4 sm:columns-2 md:columns-3 lg:columns-4">
        {items.map((work) => (
          <div key={work.id} className="mb-4 break-inside-avoid">
            <WorkCard work={work} />
          </div>
        ))}
      </div>

      {loading && (
        <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-64 w-full" />
          ))}
        </div>
      )}

      <div ref={sentinelRef} className="h-8" />

      {!hasMore && items.length > 0 && (
        <p className="py-6 text-center text-xs text-muted-foreground">已经到底啦，共 {items.length} 条精选作品</p>
      )}
    </div>
  );
}
