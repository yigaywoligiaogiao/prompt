"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Copy,
  Check,
  Heart,
  Share2,
  Download,
  ExternalLink,
  AlertTriangle,
  Flag,
  Sparkles,
  X,
} from "lucide-react";
import { BREAKDOWN_STYLES, type BreakdownItem } from "@/lib/types";
import { getMediaUrl } from "@/lib/storage-client";
import { cn, formatDate, isTestedStale } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface WorkDetailData {
  id: string;
  title: string;
  type: "IMAGE" | "VIDEO";
  mediaUrl: string;
  coverUrl: string;
  aspectRatio: string;
  duration?: number | null;
  model: { name: string; slug: string; officialUrl?: string | null };
  modelVersion?: string | null;
  promptZh: string;
  promptEn?: string | null;
  negativePrompt?: string | null;
  breakdown: BreakdownItem[];
  params: Record<string, string>;
  notes?: string | null;
  sourceNote?: string | null;
  testedAt?: string | null;
  publishedAt?: string | null;
  generateUrl?: string | null;
  authorName?: string | null;
  favoriteCount: number;
  isFavorited: boolean;
  scenes: { name: string; slug: string }[];
  styles: { name: string; slug: string }[];
  tags: string[];
  references: { id: string; url: string; label?: string | null }[];
}

export function WorkDetailClient({ work }: { work: WorkDetailData }) {
  const router = useRouter();
  const [lang, setLang] = useState<"zh" | "en">("zh");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [copyFallback, setCopyFallback] = useState<string | null>(null);
  const [favorited, setFavorited] = useState(work.isFavorited);
  const [favCount, setFavCount] = useState(work.favoriteCount);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportType, setReportType] = useState("COPYRIGHT");
  const [reportReason, setReportReason] = useState("");
  const [reportContact, setReportContact] = useState("");
  const [reportDone, setReportDone] = useState(false);

  // 读取用户上次选择的中英文偏好
  useEffect(() => {
    const saved = window.localStorage.getItem("prompt-lang");
    if (saved === "en" && work.promptEn) setLang("en");
  }, [work.promptEn]);

  const switchLang = (next: "zh" | "en") => {
    setLang(next);
    window.localStorage.setItem("prompt-lang", next);
  };

  const activePrompt = lang === "en" && work.promptEn ? work.promptEn : work.promptZh;
  const stale = isTestedStale(work.testedAt);

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setCopyFallback(null);
      if (key === "prompt") {
        fetch(`/api/works/${work.id}/copy`, { method: "POST" }).catch(() => {});
      }
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      setCopyFallback("浏览器限制自动复制，请长按或选中上方提示词手动复制。");
    }
  };

  const handleToggleFavorite = async () => {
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

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      navigator.share({ title: work.title, url }).catch(() => {});
    } else {
      await copyText("share", url);
    }
  };

  // 将中文提示词按照拆解片段切分并着色高亮
  const highlightedSegments = useMemo(() => {
    if (lang !== "zh" || work.breakdown.length === 0) {
      return [{ text: activePrompt, category: null as string | null, note: "" }];
    }

    type MatchRange = { start: number; end: number; category: string; note: string };
    const ranges: MatchRange[] = [];

    for (const item of work.breakdown) {
      if (!item.text) continue;
      const idx = work.promptZh.indexOf(item.text);
      if (idx !== -1) {
        ranges.push({ start: idx, end: idx + item.text.length, category: item.category, note: item.note || "" });
      }
    }

    ranges.sort((a, b) => a.start - b.start);
    const segments: { text: string; category: string | null; note: string }[] = [];
    let cursor = 0;

    for (const r of ranges) {
      if (r.start < cursor) continue;
      if (r.start > cursor) {
        segments.push({ text: work.promptZh.slice(cursor, r.start), category: null, note: "" });
      }
      segments.push({ text: work.promptZh.slice(r.start, r.end), category: r.category, note: r.note });
      cursor = r.end;
    }
    if (cursor < work.promptZh.length) {
      segments.push({ text: work.promptZh.slice(cursor), category: null, note: "" });
    }
    return segments;
  }, [lang, activePrompt, work.promptZh, work.breakdown]);

  const allParamsText = Object.entries(work.params)
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n");

  const isVideoFile =
    work.type === "VIDEO" &&
    (work.mediaUrl.endsWith(".mp4") || work.mediaUrl.endsWith(".webm") || work.mediaUrl.endsWith(".mov"));

  const submitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        workId: work.id,
        type: reportType,
        reason: reportReason,
        contact: reportContact,
      }),
    });
    if (res.ok) {
      setReportDone(true);
      setReportReason("");
    }
  };

  return (
    <div className="pb-20 lg:pb-0">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* 左栏 55%（7/12）：媒体展示 + 操作按钮 + 参考图 */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative overflow-hidden rounded-2xl border border-border bg-black/95 shadow-sm">
            {/* 合规要求：AI 生成角落标识 */}
            <span className="absolute right-3 top-3 z-10 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
              <Sparkles className="h-3 w-3 text-indigo-300" />
              AI 生成
            </span>

            {isVideoFile ? (
              <video
                src={getMediaUrl(work.mediaUrl)}
                poster={getMediaUrl(work.coverUrl)}
                controls
                preload="metadata"
                playsInline
                className="mx-auto max-h-[76vh] w-full object-contain"
              />
            ) : (
              <div className="relative mx-auto flex max-h-[76vh] w-full items-center justify-center bg-muted/20">
                <Image
                  src={getMediaUrl(work.mediaUrl)}
                  alt={work.title}
                  width={1200}
                  height={900}
                  priority
                  className="max-h-[76vh] w-auto object-contain"
                />
              </div>
            )}
          </div>

          {/* 快捷操作条 */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Button variant={favorited ? "brand" : "outline"} onClick={handleToggleFavorite}>
                <Heart className={cn("h-4 w-4", favorited && "fill-white")} />
                {favorited ? "已收藏" : "收藏"} ({favCount})
              </Button>
              <Button variant="outline" onClick={handleShare}>
                {copiedKey === "share" ? <Check className="h-4 w-4 text-emerald-500" /> : <Share2 className="h-4 w-4" />}
                {copiedKey === "share" ? "链接已复制" : "分享"}
              </Button>
              <a
                href={getMediaUrl(work.coverUrl)}
                download={`${work.title}-cover`}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-medium hover:bg-muted transition-colors"
              >
                <Download className="h-4 w-4" />
                下载封面
              </a>
            </div>

            <button
              type="button"
              onClick={() => {
                setReportDone(false);
                setReportOpen(true);
              }}
              className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
            >
              <Flag className="h-3.5 w-3.5" />
              举报 / 版权投诉
            </button>
          </div>

          {/* 参考图 / 首帧图 */}
          {work.references.length > 0 && (
            <div className="rounded-2xl border border-border bg-card p-4">
              <h2 className="mb-3 text-sm font-semibold">参考图 / 首帧图</h2>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                {work.references.map((ref) => (
                  <div key={ref.id} className="relative aspect-square overflow-hidden rounded-xl border border-border bg-muted">
                    <Image src={getMediaUrl(ref.url)} alt={ref.label || "参考图"} fill className="object-cover" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 右栏 45%（5/12）：标题、提示词、参数、拆解、创作笔记、去生成 */}
        <div className="lg:col-span-5 space-y-5">
          <div>
            <h1 className="text-xl font-bold leading-snug sm:text-2xl">{work.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Badge variant="brand">{work.modelVersion || work.model.name}</Badge>
              {work.scenes.map((s) => (
                <Link key={s.slug} href={`/explore?scene=${s.slug}`}>
                  <Badge variant="secondary" className="hover:bg-primary hover:text-primary-foreground transition-colors">
                    {s.name}
                  </Badge>
                </Link>
              ))}
              {work.styles.map((st) => (
                <Link key={st.slug} href={`/explore?style=${st.slug}`}>
                  <Badge variant="outline">{st.name}</Badge>
                </Link>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span>作者：{work.authorName || "灵感库官方编辑"}</span>
              {work.publishedAt && <span>发布：{formatDate(work.publishedAt)}</span>}
              {work.testedAt && <span>实测：{formatDate(work.testedAt)}</span>}
              {work.sourceNote && <span>来源：{work.sourceNote}</span>}
            </div>
          </div>

          {/* 超过 90 天实测过期提示条 */}
          {stale && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-300/70 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>该提示词实测时间已超过 90 天，可能因模型版本更新而出现效果差异，建议按需微调参数。</span>
            </div>
          )}

          {/* 提示词核心区 */}
          <section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold">提示词</h2>
              <div className="flex items-center rounded-lg bg-muted p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => switchLang("zh")}
                  className={cn(
                    "rounded-md px-2.5 py-1 font-medium transition-colors",
                    lang === "zh" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
                  )}
                >
                  中文
                </button>
                <button
                  type="button"
                  disabled={!work.promptEn}
                  onClick={() => switchLang("en")}
                  className={cn(
                    "rounded-md px-2.5 py-1 font-medium transition-colors disabled:opacity-40",
                    lang === "en" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
                  )}
                >
                  English
                </button>
              </div>
            </div>

            {/* 拆解颜色图例 */}
            {lang === "zh" && work.breakdown.length > 0 && (
              <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
                {Array.from(new Set(work.breakdown.map((b) => b.category))).map((cat) => {
                  const st = BREAKDOWN_STYLES[cat] || BREAKDOWN_STYLES["主体"];
                  return (
                    <button
                      key={cat}
                      type="button"
                      onMouseEnter={() => setActiveCategory(cat)}
                      onMouseLeave={() => setActiveCategory(null)}
                      className={cn("rounded-md px-2 py-0.5 text-[11px] font-medium transition-transform", st.badge)}
                    >
                      {cat}
                    </button>
                  );
                })}
                <span className="text-[11px] text-muted-foreground">（悬停查看结构）</span>
              </div>
            )}

            <div className="rounded-xl bg-muted/70 p-3.5 font-mono text-[14.5px] leading-[1.75] text-foreground break-words">
              {highlightedSegments.map((seg, i) => {
                if (!seg.category) return <span key={i}>{seg.text}</span>;
                const st = BREAKDOWN_STYLES[seg.category] || BREAKDOWN_STYLES["主体"];
                const dimmed = activeCategory && activeCategory !== seg.category;
                return (
                  <span
                    key={i}
                    title={`${seg.category}${seg.note ? `：${seg.note}` : ""}`}
                    onMouseEnter={() => setActiveCategory(seg.category)}
                    onMouseLeave={() => setActiveCategory(null)}
                    className={cn(
                      "rounded px-1 py-0.5 transition-opacity cursor-help",
                      st.bg,
                      dimmed && "opacity-35"
                    )}
                  >
                    {seg.text}
                  </span>
                );
              })}
            </div>

            {copyFallback && <p className="mt-2 text-xs text-amber-600">{copyFallback}</p>}

            <Button
              variant="brand"
              className="mt-3 w-full"
              onClick={() => copyText("prompt", activePrompt)}
            >
              {copiedKey === "prompt" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copiedKey === "prompt" ? "已复制 ✓" : "一键复制提示词"}
            </Button>
          </section>

          {/* 负面提示词 */}
          {work.negativePrompt && (
            <section className="rounded-2xl border border-border bg-card p-4">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-sm font-semibold">负面提示词</h2>
                <Button variant="ghost" size="sm" onClick={() => copyText("neg", work.negativePrompt!)}>
                  {copiedKey === "neg" ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedKey === "neg" ? "已复制 ✓" : "复制"}
                </Button>
              </div>
              <p className="rounded-xl bg-muted/60 p-3 font-mono text-xs leading-relaxed text-muted-foreground">
                {work.negativePrompt}
              </p>
            </section>
          )}

          {/* 生成参数 */}
          {Object.keys(work.params).length > 0 && (
            <section className="rounded-2xl border border-border bg-card p-4">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold">参数配置</h2>
                <Button variant="ghost" size="sm" onClick={() => copyText("params", allParamsText)}>
                  {copiedKey === "params" ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedKey === "params" ? "已复制 ✓" : "复制全部参数"}
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {Object.entries(work.params).map(([k, v]) => (
                  <div key={k} className="rounded-xl bg-muted/60 px-3 py-2">
                    <div className="text-[11px] text-muted-foreground">{k}</div>
                    <div className="mt-0.5 truncate font-mono text-xs font-medium text-foreground">{v}</div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 提示词拆解说明 */}
          {work.breakdown.length > 0 && (
            <section className="rounded-2xl border border-border bg-card p-4">
              <h2 className="mb-3 text-sm font-semibold">提示词拆解（为什么这样写）</h2>
              <div className="space-y-2.5">
                {work.breakdown.map((b, idx) => {
                  const st = BREAKDOWN_STYLES[b.category] || BREAKDOWN_STYLES["主体"];
                  return (
                    <div
                      key={idx}
                      onMouseEnter={() => setActiveCategory(b.category)}
                      onMouseLeave={() => setActiveCategory(null)}
                      className={cn("rounded-xl border p-3 transition-colors", st.border)}
                    >
                      <div className="flex items-center gap-2">
                        <span className={cn("rounded-md px-2 py-0.5 text-xs font-medium", st.badge)}>
                          {b.category}
                        </span>
                        <span className="text-xs font-medium text-foreground">{b.text}</span>
                      </div>
                      {b.note && <p className="mt-1.5 text-xs text-muted-foreground">{b.note}</p>}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* 创作笔记 */}
          {work.notes && (
            <section className="rounded-2xl border border-border bg-card p-4">
              <h2 className="mb-2 text-sm font-semibold">创作笔记与避坑技巧</h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{work.notes}</p>
            </section>
          )}

          {/* 标签 + 去平台生成 CTA */}
          {work.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {work.tags.map((t) => (
                <Link
                  key={t}
                  href={`/search?q=${encodeURIComponent(t)}`}
                  className="rounded-full bg-secondary px-3 py-1 text-xs text-secondary-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
                >
                  #{t}
                </Link>
              ))}
            </div>
          )}

          {(work.generateUrl || work.model.officialUrl) && (
            <a
              href={work.generateUrl || work.model.officialUrl || "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="brand-gradient flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white shadow-md hover:opacity-95 transition-opacity"
            >
              去 {work.model.name} 平台生成
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>

      {/* 手机端底部粘性一键复制栏 */}
      <div className="fixed bottom-0 left-0 right-0 z-40 flex items-center gap-2 border-t border-border bg-background/95 p-3 backdrop-blur-md lg:hidden">
        <Button variant="outline" size="icon" onClick={handleToggleFavorite} aria-label="收藏">
          <Heart className={cn("h-5 w-5", favorited && "fill-rose-500 text-rose-500")} />
        </Button>
        <Button variant="brand" className="flex-1" onClick={() => copyText("prompt", activePrompt)}>
          {copiedKey === "prompt" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copiedKey === "prompt" ? "已复制提示词 ✓" : "一键复制提示词"}
        </Button>
      </div>

      {/* 举报 / 版权投诉弹窗 */}
      {reportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setReportOpen(false)}>
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-semibold">举报 / 版权投诉</h3>
              <button type="button" onClick={() => setReportOpen(false)} className="p-1 text-muted-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>

            {reportDone ? (
              <div className="py-6 text-center">
                <p className="text-sm font-medium text-emerald-600">已收到您的反馈，我们将在 24 小时内核实处理。</p>
                <Button variant="outline" className="mt-4" onClick={() => setReportOpen(false)}>关闭</Button>
              </div>
            ) : (
              <form onSubmit={submitReport} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium">举报类型</label>
                  <select
                    value={reportType}
                    onChange={(e) => setReportType(e.target.value)}
                    className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm"
                  >
                    <option value="COPYRIGHT">版权归属 / 侵权投诉</option>
                    <option value="INAPPROPRIATE">违规或不当内容</option>
                    <option value="BROKEN">提示词失效 / 媒体损坏</option>
                    <option value="OTHER">其他问题</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium">具体说明 *</label>
                  <textarea
                    required
                    minLength={5}
                    rows={3}
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    placeholder="请描述具体原因或提供原作品证明链接..."
                    className="w-full rounded-xl border border-border bg-background p-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium">联系方式（选填）</label>
                  <input
                    type="text"
                    value={reportContact}
                    onChange={(e) => setReportContact(e.target.value)}
                    placeholder="邮箱或微信号，便于告知处理结果"
                    className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setReportOpen(false)}>取消</Button>
                  <Button type="submit" variant="brand">提交反馈</Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
