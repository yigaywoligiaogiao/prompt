"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, Hash, Film, Image as ImageIcon, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface SuggestResult {
  tags: string[];
  works: { id: string; title: string; type: string }[];
}

export function SearchBox({
  defaultValue = "",
  placeholder = '搜索"产品展示""国风""运镜"...',
  size = "sm",
  className,
}: {
  defaultValue?: string;
  placeholder?: string;
  size?: "sm" | "lg";
  className?: string;
}) {
  const router = useRouter();
  const [q, setQ] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [suggest, setSuggest] = useState<SuggestResult>({ tags: [], works: [] });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQ(defaultValue);
  }, [defaultValue]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search/suggest?q=${encodeURIComponent(q.trim())}`);
        if (res.ok) {
          setSuggest(await res.json());
        }
      } catch {
        // 忽略网络中断
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [q, open]);

  const submitSearch = (keyword: string) => {
    const trimmed = keyword.trim();
    setOpen(false);
    if (!trimmed) {
      router.push("/explore");
      return;
    }
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitSearch(q);
        }}
        className="relative flex items-center"
      >
        <Search
          className={cn(
            "pointer-events-none absolute left-3.5 text-muted-foreground",
            size === "lg" ? "h-5 w-5" : "h-4 w-4"
          )}
        />
        <input
          type="text"
          value={q}
          onFocus={() => setOpen(true)}
          onChange={(e) => setQ(e.target.value)}
          placeholder={placeholder}
          className={cn(
            "w-full rounded-full border border-border bg-card text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all",
            size === "lg" ? "h-13 py-3.5 pl-11 pr-24 text-base shadow-sm" : "h-10 pl-10 pr-9 text-sm"
          )}
        />
        {q && (
          <button
            type="button"
            aria-label="清空搜索"
            onClick={() => setQ("")}
            className={cn(
              "absolute text-muted-foreground hover:text-foreground p-1",
              size === "lg" ? "right-20" : "right-2.5"
            )}
          >
            <X className="h-4 w-4" />
          </button>
        )}
        {size === "lg" && (
          <button
            type="submit"
            className="brand-gradient absolute right-1.5 rounded-full px-5 py-2 text-sm font-medium text-white hover:opacity-95 transition-opacity"
          >
            搜索
          </button>
        )}
      </form>

      {open && (suggest.tags.length > 0 || suggest.works.length > 0) && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 rounded-2xl border border-border bg-popover p-3 shadow-xl">
          {suggest.tags.length > 0 && (
            <div className="mb-2">
              <div className="mb-1.5 px-2 text-xs font-medium text-muted-foreground">热门标签</div>
              <div className="flex flex-wrap gap-1.5 px-1">
                {suggest.tags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      setQ(tag);
                      submitSearch(tag);
                    }}
                    className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs text-secondary-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
                  >
                    <Hash className="h-3 w-3" />
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}

          {suggest.works.length > 0 && (
            <div className="border-t border-border pt-2">
              <div className="mb-1 px-2 text-xs font-medium text-muted-foreground">相关作品</div>
              <ul className="space-y-0.5">
                {suggest.works.map((w) => (
                  <li key={w.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        router.push(`/work/${w.id}`);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm hover:bg-muted transition-colors"
                    >
                      {w.type === "VIDEO" ? (
                        <Film className="h-4 w-4 shrink-0 text-indigo-500" />
                      ) : (
                        <ImageIcon className="h-4 w-4 shrink-0 text-purple-500" />
                      )}
                      <span className="truncate">{w.title}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
