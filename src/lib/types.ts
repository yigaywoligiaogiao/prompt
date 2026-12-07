export type WorkType = "IMAGE" | "VIDEO";
export type WorkStatus = "DRAFT" | "PUBLISHED" | "OFFLINE";
export type UserRole = "USER" | "ADMIN";

export type BreakdownCategory = "主体" | "场景" | "风格" | "镜头" | "光线" | "运镜";

export interface BreakdownItem {
  category: BreakdownCategory | string;
  text: string;
  note?: string;
}

export interface WorkCardItem {
  id: string;
  title: string;
  type: WorkType;
  coverUrl: string;
  mediaUrl: string;
  previewUrl?: string | null;
  width: number;
  height: number;
  aspectRatio: string;
  duration?: number | null;
  promptZh: string;
  favoriteCount: number;
  copyCount: number;
  viewCount: number;
  isFeatured: boolean;
  model: {
    id: string;
    name: string;
    slug: string;
  };
  isFavorited?: boolean;
}

/** 拆解分类对应的高亮样式（浅/深双主题低饱和底色） */
export const BREAKDOWN_STYLES: Record<
  string,
  { bg: string; badge: string; border: string }
> = {
  主体: {
    bg: "bg-blue-100/80 dark:bg-blue-950/70 text-blue-900 dark:text-blue-200",
    badge: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
    border: "border-blue-300/70 dark:border-blue-800",
  },
  场景: {
    bg: "bg-emerald-100/80 dark:bg-emerald-950/70 text-emerald-900 dark:text-emerald-200",
    badge: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    border: "border-emerald-300/70 dark:border-emerald-800",
  },
  风格: {
    bg: "bg-purple-100/80 dark:bg-purple-950/70 text-purple-900 dark:text-purple-200",
    badge: "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
    border: "border-purple-300/70 dark:border-purple-800",
  },
  镜头: {
    bg: "bg-orange-100/80 dark:bg-orange-950/70 text-orange-900 dark:text-orange-200",
    badge: "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
    border: "border-orange-300/70 dark:border-orange-800",
  },
  光线: {
    bg: "bg-amber-100/80 dark:bg-amber-950/70 text-amber-900 dark:text-amber-200",
    badge: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    border: "border-amber-300/70 dark:border-amber-800",
  },
  运镜: {
    bg: "bg-rose-100/80 dark:bg-rose-950/70 text-rose-900 dark:text-rose-200",
    badge: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
    border: "border-rose-300/70 dark:border-rose-800",
  },
};

export function parseBreakdown(raw?: string | null): BreakdownItem[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function parseParams(raw?: string | null): Record<string, string> {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}
