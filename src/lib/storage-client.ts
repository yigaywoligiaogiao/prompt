/** 客户端安全版本：统一拼接媒体 URL 与 CDN 前缀 */
export function getMediaUrl(url?: string | null): string {
  if (!url) return "/placeholders/work-i01.svg";
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
    return url;
  }
  const cdnBase = process.env.NEXT_PUBLIC_MEDIA_CDN_URL?.replace(/\/$/, "") ?? "";
  const normalized = url.startsWith("/") ? url : `/${url}`;
  return cdnBase ? `${cdnBase}${normalized}` : normalized;
}
