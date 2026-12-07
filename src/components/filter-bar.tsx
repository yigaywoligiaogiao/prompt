"use client";

import { useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface Option {
  slug: string;
  name: string;
}

interface FilterBarProps {
  models: Option[];
  scenes: Option[];
  styles: Option[];
  lockedType?: "VIDEO" | "IMAGE";
}

const RATIOS = ["9:16", "16:9", "1:1", "4:3", "3:4"];
const DURATIONS = [
  { value: "", label: "全部时长" },
  { value: "lte5", label: "≤5s" },
  { value: "5to10", label: "5-10s" },
  { value: "gt10", label: ">10s" },
];
const SORTS = [
  { value: "latest", label: "最新" },
  { value: "hot", label: "最热" },
  { value: "favorites", label: "最多收藏" },
];

export function FilterBar({ models, scenes, styles, lockedType }: FilterBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const current = {
    type: lockedType || searchParams.get("type") || "",
    model: searchParams.get("model") || "",
    scene: searchParams.get("scene") || "",
    style: searchParams.get("style") || "",
    ratio: searchParams.get("ratio") || "",
    duration: searchParams.get("duration") || "",
    sort: searchParams.get("sort") || "latest",
  };

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams.toString());
    if (!value || (key === "sort" && value === "latest")) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    if (key === "type" && value === "IMAGE") {
      next.delete("duration");
    }
    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  const resetAll = () => {
    const q = searchParams.get("q");
    router.push(q ? `${pathname}?q=${encodeURIComponent(q)}` : pathname);
    setDrawerOpen(false);
  };

  const activeCount = [current.model, current.scene, current.style, current.ratio, current.duration].filter(Boolean).length;

  const filterControls = (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {!lockedType && (
          <div className="flex items-center rounded-xl bg-muted p-1">
            {[
              { value: "", label: "全部" },
              { value: "VIDEO", label: "视频" },
              { value: "IMAGE", label: "图片" },
            ].map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => updateParam("type", t.value)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                  current.type === t.value ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}

        <select
          aria-label="筛选模型"
          value={current.model}
          onChange={(e) => updateParam("model", e.target.value)}
          className="h-9 rounded-xl border border-border bg-card px-3 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/30"
        >
          <option value="">全部模型</option>
          {models.map((m) => (
            <option key={m.slug} value={m.slug}>{m.name}</option>
          ))}
        </select>

        <select
          aria-label="筛选场景"
          value={current.scene}
          onChange={(e) => updateParam("scene", e.target.value)}
          className="h-9 rounded-xl border border-border bg-card px-3 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/30"
        >
          <option value="">全部场景</option>
          {scenes.map((s) => (
            <option key={s.slug} value={s.slug}>{s.name}</option>
          ))}
        </select>

        <select
          aria-label="筛选风格"
          value={current.style}
          onChange={(e) => updateParam("style", e.target.value)}
          className="h-9 rounded-xl border border-border bg-card px-3 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/30"
        >
          <option value="">全部风格</option>
          {styles.map((s) => (
            <option key={s.slug} value={s.slug}>{s.name}</option>
          ))}
        </select>

        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => updateParam("ratio", "")}
            className={cn(
              "rounded-lg px-2.5 py-1.5 text-xs font-medium border",
              !current.ratio ? "border-primary bg-accent text-accent-foreground" : "border-border bg-card text-muted-foreground"
            )}
          >
            全比例
          </button>
          {RATIOS.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => updateParam("ratio", current.ratio === r ? "" : r)}
              className={cn(
                "rounded-lg px-2.5 py-1.5 text-xs font-medium border",
                current.ratio === r ? "border-primary bg-accent text-accent-foreground" : "border-border bg-card text-muted-foreground"
              )}
            >
              {r}
            </button>
          ))}
        </div>

        {(current.type === "VIDEO" || !current.type) && (
          <select
            aria-label="筛选时长"
            value={current.duration}
            onChange={(e) => updateParam("duration", e.target.value)}
            className="h-9 rounded-xl border border-border bg-card px-3 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            {DURATIONS.map((d) => (
              <option key={d.value} value={d.value}>{d.label}</option>
            ))}
          </select>
        )}

        <div className="ml-auto flex items-center gap-2">
          {activeCount > 0 && (
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              重置
            </button>
          )}
          <div className="flex items-center rounded-xl bg-muted p-1">
            {SORTS.map((s) => (
              <button
                key={s.value}
                type="button"
                onClick={() => updateParam("sort", s.value)}
                className={cn(
                  "rounded-lg px-2.5 py-1 text-xs font-medium transition-colors",
                  current.sort === s.value ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="sticky top-16 z-30 -mx-4 border-b border-border/70 bg-background/90 px-4 py-3 backdrop-blur-md">
      {/* 桌面端直接平铺 */}
      <div className="hidden md:block">{filterControls}</div>

      {/* 手机端精简栏 + 抽屉触发按钮 */}
      <div className="flex items-center justify-between gap-2 md:hidden">
        <Button variant="outline" size="sm" onClick={() => setDrawerOpen(true)} className="h-10">
          <SlidersHorizontal className="h-4 w-4" />
          筛选 {activeCount > 0 ? `(${activeCount})` : ""}
        </Button>

        <div className="flex items-center rounded-xl bg-muted p-1">
          {SORTS.map((s) => (
            <button
              key={s.value}
              type="button"
              onClick={() => updateParam("sort", s.value)}
              className={cn(
                "rounded-lg px-2.5 py-1.5 text-xs font-medium",
                current.sort === s.value ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* 手机端底部抽屉 */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/50 md:hidden" onClick={() => setDrawerOpen(false)}>
          <div
            className="w-full max-h-[82vh] overflow-y-auto rounded-t-3xl bg-background p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-semibold">筛选条件</h3>
              <button type="button" onClick={() => setDrawerOpen(false)} className="p-2">
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterControls}
            <div className="mt-5 flex gap-3">
              <Button variant="outline" className="flex-1" onClick={resetAll}>重置</Button>
              <Button variant="brand" className="flex-1" onClick={() => setDrawerOpen(false)}>查看结果</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
