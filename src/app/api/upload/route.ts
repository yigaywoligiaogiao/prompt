import { NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth";
import { uploadMediaFile } from "@/lib/storage";

const MAX_BYTES = 50 * 1024 * 1024; // 50MB

export async function POST(req: Request) {
  const session = await getAuthSession();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "无管理员权限" }, { status: 403 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const folderRaw = String(formData.get("folder") || "media");
    const folder = (["media", "covers", "previews", "references"].includes(folderRaw)
      ? folderRaw
      : "media") as "media" | "covers" | "previews" | "references";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "请选择要上传的文件" }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "单文件大小不能超过 50MB" }, { status: 400 });
    }

    const result = await uploadMediaFile(file, folder);
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "上传失败";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
