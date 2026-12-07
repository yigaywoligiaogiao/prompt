import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

/**
 * 统一媒体 URL 生成函数（全站所有图片/视频均经此函数解析）
 * 后期切换阿里云 OSS / 腾讯云 COS 或 CDN 时，只需配置 NEXT_PUBLIC_MEDIA_CDN_URL。
 */
export function getMediaUrl(url?: string | null): string {
  if (!url) return "/placeholders/work-i01.svg";
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
    return url;
  }
  const cdnBase = process.env.NEXT_PUBLIC_MEDIA_CDN_URL?.replace(/\/$/, "") ?? "";
  const normalized = url.startsWith("/") ? url : `/${url}`;
  return cdnBase ? `${cdnBase}${normalized}` : normalized;
}

/**
 * 媒体内容安全审核钩子（合规预留）
 * 开发期默认直接放行；生产上线可在此接入阿里云内容安全 / 腾讯云天御。
 */
export async function moderateMedia(_fileUrl: string): Promise<{
  passed: boolean;
  reason?: string;
}> {
  return { passed: true };
}

/**
 * 统一媒体上传接口
 * 开发期保存到本地 /public/uploads；生产环境可通过 MEDIA_STORAGE_DRIVER 切换 OSS / COS。
 */
export async function uploadMediaFile(
  file: File,
  folder: "media" | "covers" | "previews" | "references" = "media"
): Promise<{ url: string; filename: string; size: number; mimeType: string }> {
  const driver = process.env.MEDIA_STORAGE_DRIVER || "local";

  if (driver !== "local") {
    // 预留：接入 ali-oss 或 cos-nodejs-sdk-v5
    throw new Error(`存储驱动 ${driver} 尚未配置，请先在 src/lib/storage.ts 中接入对应 SDK`);
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const ext = path.extname(file.name) || ".bin";
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext.toLowerCase()}`;
  const relDir = path.join("uploads", folder);
  const absDir = path.join(process.cwd(), "public", relDir);

  await fs.mkdir(absDir, { recursive: true });
  await fs.writeFile(path.join(absDir, filename), buffer);

  const url = `/${relDir.replace(/\\/g, "/")}/${filename}`;
  const check = await moderateMedia(url);
  if (!check.passed) {
    await fs.unlink(path.join(absDir, filename)).catch(() => {});
    throw new Error(check.reason || "媒体内容未通过安全审核");
  }

  return {
    url,
    filename,
    size: buffer.length,
    mimeType: file.type,
  };
}
