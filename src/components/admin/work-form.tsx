"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { BreakdownItem } from "@/lib/types";

interface Option {
  id: string;
  name: string;
}

interface WorkFormProps {
  models: Option[];
  scenes: Option[];
  styles: Option[];
  initialData?: {
    id: string;
    title: string;
    type: "IMAGE" | "VIDEO";
    status: "DRAFT" | "PUBLISHED" | "OFFLINE";
    isFeatured: boolean;
    mediaUrl: string;
    coverUrl: string;
    previewUrl: string;
    aspectRatio: string;
    duration: string;
    modelId: string;
    modelVersion: string;
    promptZh: string;
    promptEn: string;
    negativePrompt: string;
    breakdown: BreakdownItem[];
    params: { key: string; value: string }[];
    notes: string;
    sourceNote: string;
    testedAt: string;
    generateUrl: string;
    sceneIds: string[];
    styleIds: string[];
    tags: string;
  };
}

const CATEGORIES = ["主体", "场景", "风格", "镜头", "光线", "运镜"];

export function WorkForm({ models, scenes, styles, initialData }: WorkFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialData?.id);

  const [title, setTitle] = useState(initialData?.title || "");
  const [type, setType] = useState<"IMAGE" | "VIDEO">(initialData?.type || "IMAGE");
  const [status, setStatus] = useState<"DRAFT" | "PUBLISHED" | "OFFLINE">(initialData?.status || "PUBLISHED");
  const [isFeatured, setIsFeatured] = useState(initialData?.isFeatured || false);
  const [modelId, setModelId] = useState(initialData?.modelId || models[0]?.id || "");
  const [modelVersion, setModelVersion] = useState(initialData?.modelVersion || "");
  const [aspectRatio, setAspectRatio] = useState(initialData?.aspectRatio || "9:16");
  const [duration, setDuration] = useState(initialData?.duration || "");
  const [mediaUrl, setMediaUrl] = useState(initialData?.mediaUrl || "");
  const [coverUrl, setCoverUrl] = useState(initialData?.coverUrl || "");
  const [previewUrl, setPreviewUrl] = useState(initialData?.previewUrl || "");
  const [promptZh, setPromptZh] = useState(initialData?.promptZh || "");
  const [promptEn, setPromptEn] = useState(initialData?.promptEn || "");
  const [negativePrompt, setNegativePrompt] = useState(initialData?.negativePrompt || "");
  const [notes, setNotes] = useState(initialData?.notes || "");
  const [sourceNote, setSourceNote] = useState(initialData?.sourceNote || "原创实测");
  const [testedAt, setTestedAt] = useState(initialData?.testedAt || new Date().toISOString().slice(0, 10));
  const [generateUrl, setGenerateUrl] = useState(initialData?.generateUrl || "");
  const [sceneIds, setSceneIds] = useState<string[]>(initialData?.sceneIds || []);
  const [styleIds, setStyleIds] = useState<string[]>(initialData?.styleIds || []);
  const [tagsText, setTagsText] = useState(initialData?.tags || "");

  const [breakdown, setBreakdown] = useState<BreakdownItem[]>(
    initialData?.breakdown?.length ? initialData.breakdown : [{ category: "主体", text: "", note: "" }]
  );
  const [paramRows, setParamRows] = useState<{ key: string; value: string }[]>(
    initialData?.params?.length ? initialData.params : [{ key: "比例", value: "9:16" }, { key: "分辨率", value: "1080P" }]
  );

  const [uploading, setUploading] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (file: File, folder: "media" | "covers" | "previews", onUrl: (u: string) => void) => {
    setUploading(folder);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "上传失败");
      onUrl(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "上传失败");
    } finally {
      setUploading(null);
    }
  };

  const toggleMulti = (id: string, list: string[], setter: (v: string[]) => void) => {
    setter(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const paramsObj: Record<string, string> = {};
    for (const row of paramRows) {
      if (row.key.trim() && row.value.trim()) paramsObj[row.key.trim()] = row.value.trim();
    }

    const payload = {
      title,
      type,
      status,
      isFeatured,
      modelId,
      modelVersion,
      aspectRatio,
      duration: type === "VIDEO" && duration ? Number(duration) : null,
      mediaUrl: mediaUrl || coverUrl,
      coverUrl: coverUrl || mediaUrl,
      previewUrl: previewUrl || null,
      promptZh,
      promptEn: promptEn || null,
      negativePrompt: negativePrompt || null,
      breakdown: breakdown.filter((b) => b.text.trim()),
      params: paramsObj,
      notes,
      sourceNote,
      testedAt,
      generateUrl: generateUrl || null,
      sceneIds,
      styleIds,
      tags: tagsText.split(/[,，\s]+/).map((t) => t.trim()).filter(Boolean),
    };

    try {
      const endpoint = isEdit ? `/api/works/${initialData!.id}` : "/api/works";
      const res = await fetch(endpoint, {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "保存失败");
      router.push("/admin/works");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "保存失败");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      {error && <div className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}

      {/* 基本信息 */}
      <section className="rounded-2xl border border-border bg-card p-5 space-y-4">
        <h2 className="text-base font-semibold">基本信息</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium">作品标题 *</label>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">作品类型 *</label>
            <select value={type} onChange={(e) => setType(e.target.value as "IMAGE" | "VIDEO")} className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm">
              <option value="IMAGE">图片</option>
              <option value="VIDEO">视频</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">发布状态</label>
            <select value={status} onChange={(e) => setStatus(e.target.value as "DRAFT" | "PUBLISHED" | "OFFLINE")} className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm">
              <option value="PUBLISHED">已发布（前台立即展示）</option>
              <option value="DRAFT">草稿</option>
              <option value="OFFLINE">下架</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">使用模型 *</label>
            <select value={modelId} onChange={(e) => setModelId(e.target.value)} className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm">
              {models.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">模型版本</label>
            <input value={modelVersion} onChange={(e) => setModelVersion(e.target.value)} placeholder="如：可灵 1.6 Pro / MJ v6.1" className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">画面比例</label>
            <select value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value)} className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm">
              {["9:16", "16:9", "1:1", "3:4", "4:3"].map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          {type === "VIDEO" && (
            <div>
              <label className="mb-1 block text-xs font-medium">视频时长（秒）</label>
              <input type="number" step="0.5" value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="如：5" className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm" />
            </div>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium">场景（多选）</label>
          <div className="flex flex-wrap gap-2">
            {scenes.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => toggleMulti(s.id, sceneIds, setSceneIds)}
                className={`rounded-lg border px-3 py-1.5 text-xs ${sceneIds.includes(s.id) ? "border-primary bg-accent text-accent-foreground" : "border-border bg-background"}`}
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium">风格（多选）</label>
          <div className="flex flex-wrap gap-2">
            {styles.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => toggleMulti(s.id, styleIds, setStyleIds)}
                className={`rounded-lg border px-3 py-1.5 text-xs ${styleIds.includes(s.id) ? "border-primary bg-accent text-accent-foreground" : "border-border bg-background"}`}
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium">标签（逗号或空格分隔）</label>
            <input value={tagsText} onChange={(e) => setTagsText(e.target.value)} placeholder="如：产品展示, 慢动作, 运镜" className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm" />
          </div>
          <label className="flex items-center gap-2 self-end h-11 text-sm">
            <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
            设为首页“本周精选”
          </label>
        </div>
      </section>

      {/* 媒体上传 */}
      <section className="rounded-2xl border border-border bg-card p-5 space-y-4">
        <h2 className="text-base font-semibold">媒体文件</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium">主文件 URL（图片或原视频）*</label>
            <div className="flex gap-2">
              <input required value={mediaUrl} onChange={(e) => setMediaUrl(e.target.value)} placeholder="/uploads/... 或点击上传" className="h-11 flex-1 rounded-xl border border-border bg-background px-3 text-sm" />
              <label className="inline-flex h-11 cursor-pointer items-center gap-1 rounded-xl border border-border bg-secondary px-3 text-xs font-medium">
                <Upload className="h-4 w-4" />
                {uploading === "media" ? "上传中" : "上传"}
                <input
                  type="file"
                  className="hidden"
                  accept="image/*,video/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUpload(f, "media", (url) => { setMediaUrl(url); if (!coverUrl) setCoverUrl(url); });
                  }}
                />
              </label>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">封面图 URL *</label>
            <div className="flex gap-2">
              <input required value={coverUrl} onChange={(e) => setCoverUrl(e.target.value)} placeholder="/uploads/... 或点击上传" className="h-11 flex-1 rounded-xl border border-border bg-background px-3 text-sm" />
              <label className="inline-flex h-11 cursor-pointer items-center gap-1 rounded-xl border border-border bg-secondary px-3 text-xs font-medium">
                <Upload className="h-4 w-4" />
                {uploading === "covers" ? "上传中" : "上传"}
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUpload(f, "covers", setCoverUrl);
                  }}
                />
              </label>
            </div>
          </div>

          {type === "VIDEO" && (
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium">视频低码率预览片段 URL（选填，用于卡片悬停播放）</label>
              <div className="flex gap-2">
                <input value={previewUrl} onChange={(e) => setPreviewUrl(e.target.value)} placeholder="/uploads/previews/..." className="h-11 flex-1 rounded-xl border border-border bg-background px-3 text-sm" />
                <label className="inline-flex h-11 cursor-pointer items-center gap-1 rounded-xl border border-border bg-secondary px-3 text-xs font-medium">
                  <Upload className="h-4 w-4" />
                  {uploading === "previews" ? "上传中" : "上传"}
                  <input
                    type="file"
                    className="hidden"
                    accept="video/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUpload(f, "previews", setPreviewUrl);
                    }}
                  />
                </label>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 提示词与拆解 */}
      <section className="rounded-2xl border border-border bg-card p-5 space-y-4">
        <h2 className="text-base font-semibold">提示词与拆解</h2>
        <div>
          <label className="mb-1 block text-xs font-medium">中文提示词 *</label>
          <textarea required rows={4} value={promptZh} onChange={(e) => setPromptZh(e.target.value)} className="w-full rounded-xl border border-border bg-background p-3 font-mono text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">英文提示词（选填）</label>
          <textarea rows={3} value={promptEn} onChange={(e) => setPromptEn(e.target.value)} className="w-full rounded-xl border border-border bg-background p-3 font-mono text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">负面提示词（选填）</label>
          <input value={negativePrompt} onChange={(e) => setNegativePrompt(e.target.value)} className="h-11 w-full rounded-xl border border-border bg-background px-3 font-mono text-sm" />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium">提示词拆解（片段文字与中文提示词一致时将自动高亮）</label>
            <Button type="button" size="sm" variant="outline" onClick={() => setBreakdown([...breakdown, { category: "场景", text: "", note: "" }])}>
              <Plus className="h-3.5 w-3.5" /> 添加一行
            </Button>
          </div>
          {breakdown.map((row, i) => (
            <div key={i} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
              <select
                value={row.category}
                onChange={(e) => {
                  const next = [...breakdown];
                  next[i].category = e.target.value;
                  setBreakdown(next);
                }}
                className="sm:col-span-2 h-10 rounded-xl border border-border bg-background px-2 text-xs"
              >
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <input
                value={row.text}
                onChange={(e) => {
                  const next = [...breakdown];
                  next[i].text = e.target.value;
                  setBreakdown(next);
                }}
                placeholder="提示词片段"
                className="sm:col-span-5 h-10 rounded-xl border border-border bg-background px-3 text-xs"
              />
              <input
                value={row.note || ""}
                onChange={(e) => {
                  const next = [...breakdown];
                  next[i].note = e.target.value;
                  setBreakdown(next);
                }}
                placeholder="为什么这样写（说明）"
                className="sm:col-span-4 h-10 rounded-xl border border-border bg-background px-3 text-xs"
              />
              <button
                type="button"
                onClick={() => setBreakdown(breakdown.filter((_, idx) => idx !== i))}
                className="sm:col-span-1 flex h-10 items-center justify-center text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 参数与其他 */}
      <section className="rounded-2xl border border-border bg-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">生成参数与创作笔记</h2>
          <Button type="button" size="sm" variant="outline" onClick={() => setParamRows([...paramRows, { key: "", value: "" }])}>
            <Plus className="h-3.5 w-3.5" /> 添加参数
          </Button>
        </div>
        <div className="space-y-2">
          {paramRows.map((row, i) => (
            <div key={i} className="flex gap-2">
              <input
                value={row.key}
                onChange={(e) => {
                  const next = [...paramRows];
                  next[i].key = e.target.value;
                  setParamRows(next);
                }}
                placeholder="参数名（如 Seed）"
                className="h-10 w-40 rounded-xl border border-border bg-background px-3 text-xs"
              />
              <input
                value={row.value}
                onChange={(e) => {
                  const next = [...paramRows];
                  next[i].value = e.target.value;
                  setParamRows(next);
                }}
                placeholder="参数值"
                className="h-10 flex-1 rounded-xl border border-border bg-background px-3 text-xs"
              />
              <button type="button" onClick={() => setParamRows(paramRows.filter((_, idx) => idx !== i))} className="px-2 text-muted-foreground hover:text-destructive">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium">创作笔记 / 避坑技巧</label>
          <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full rounded-xl border border-border bg-background p-3 text-sm" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium">实测日期</label>
            <input type="date" value={testedAt} onChange={(e) => setTestedAt(e.target.value)} className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">来源说明</label>
            <input value={sourceNote} onChange={(e) => setSourceNote(e.target.value)} className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">去生成跳转链接</label>
            <input value={generateUrl} onChange={(e) => setGenerateUrl(e.target.value)} placeholder="留空则默认模型官网" className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm" />
          </div>
        </div>
      </section>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={() => router.back()}>取消</Button>
        <Button type="submit" variant="brand" disabled={saving}>
          {saving ? "保存中..." : isEdit ? "保存修改" : "发布作品"}
        </Button>
      </div>
    </form>
  );
}
