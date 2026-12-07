"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Heart, Copy, Check, Play } from "lucide-react";
import type { WorkCardItem } from "@/lib/types";
import { getMediaUrl } from "@/lib/storage-client";
import { cn, formatCount, formatDuration } from "@/lib/utils";

export function WorkCard({ work }: { work: WorkCardItem }) {
  const router = useRouter();
  const cardRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [copied, setCopied] = useState(false);
  const [favorited, setFavorited] = useState(Boolean(work.isFavorited));
  const [favCount, setFavCount] = useState(work.favoriteCount);

  const hasVideoPreview = work.type === "VIDEO" && Boolean(work.previewUrl);

  // 手机端：视口内自动静音播放预览，滑出暂停
  useEffect(() => {
    if (!hasVideoPreview || typeof window === "undefined") return;
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    if (!isTouch || !cardRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting;
        setIsPlaying(Boolean(visible));
        if (visible) videoRef.current?.play().catch(() => {});
        else videoRef.current?.pause();
      },
      { threshold: 0.65 }
    );
    observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, [hasVideoPreview]);

  const handleMouseEnter = () => {
    if (!hasVideoPreview) return;
    setIsPlaying(true);
    videoRef.current?.play().catch(() => {});
  };

  const handleMouseLeave = () => {
    if (!hasVideoPreview) return;
    setIsPlaying(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  const handleQuickCopy = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(work.promptZh);
      setCopied(true);
      fetch(`/api/works/${work.id}/copy`, { method: "POST" }).catch(() => {});
      setTimeout(() => setCopied(false), 2000);
    } catch {
      router.push(`/work/${work.id}`);
    }
  };

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const res = await fetch("/api/favorites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workId: work.id }),
    });
    if (res.status === 401) {
      router.push(`/login?callbackUrl=${encodeURIComponent(`/work/${work.id}`)}`);
      return;
    }
    if (res.ok) {
      const data = await res.json();
      setFavorited(data.favorited);
      setFavCount((c) => (data.favorited ? c + 1 : Math.max(0, c - 1)));
    }
  };

  const aspectPadding = `${Math.min(180, Math.max(52, (work.height / work.width) * 100))}%`;

  return (
    <div
      ref={cardRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="group relative overflow-hidden rounded-xl border border-border/70 bg-card shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
    >
      <Link href={`/work/${work.id}`} className="block">
        <div className="relative w-full overflow-hidden bg-muted" style={{ paddingBottom: aspectPadding }}>
          <Image
            src={getMediaUrl(work.coverUrl)}
            alt={work.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />

          {/* 仅在悬停/视口触发时加载预览视频 */}
          {hasVideoPreview && isPlaying && work.previewUrl && (
            <video
              ref={videoRef}
              src={getMediaUrl(work.previewUrl)}
              muted
              loop
              playsInline
              autoPlay
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}

          {/* 左上角类型角标 */}
          {work.type === "VIDEO" && (
            <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">
              <Play className="h-3 w-3 fill-white" />
              视频
            </span>
          )}

          {/* 右下角视频时长 */}
          {work.type === "VIDEO" && work.duration && (
            <span className="absolute bottom-2.5 right-2.5 rounded-md bg-black/65 px-1.5 py-0.5 text-[11px] font-mono text-white">
              {formatDuration(work.duration)}
            </span>
          )}

          {/* 悬停快捷操作浮层 */}
          <div className="pointer-events-none absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-black/70 via-transparent to-black/25 p-2.5 opacity-0 transition-opacity duration-150 group-hover:opacity-100">
            <div className="flex items-start justify-end">
              <button
                type="button"
                onClick={handleToggleFavorite}
                aria-label={favorited ? "取消收藏" : "收藏"}
                className={cn(
                  "pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm hover:bg-black/70 transition-colors",
                  favorited && "text-rose-400"
                )}
              >
                <Heart className={cn("h-4 w-4", favorited && "fill-rose-500 text-rose-500")} />
              </button>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="rounded-md bg-black/55 px-2 py-0.5 text-[11px] text-white backdrop-blur-sm">
                {work.model.name}
              </span>
              <button
                type="button"
                onClick={handleQuickCopy}
                className="pointer-events-auto inline-flex items-center gap-1 rounded-lg bg-white/95 px-2.5 py-1.5 text-xs font-medium text-slate-900 shadow hover:bg-white transition-colors"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "已复制" : "复制提示词"}
              </button>
            </div>
          </div>
        </div>

        {/* 卡片底部信息 */}
        <div className="p-3">
          <h3 className="line-clamp-2 text-sm font-medium leading-snug text-foreground group-hover:text-primary transition-colors">
            {work.title}
          </h3>
          <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
            <span className="truncate">{work.model.name}</span>
            <span className="inline-flex items-center gap-1 shrink-0">
              <Heart className={cn("h-3.5 w-3.5", favorited && "fill-rose-500 text-rose-500")} />
              {formatCount(favCount)}
            </span>
          </div>
        </div>
      </Link>
    </div>
  );
}
