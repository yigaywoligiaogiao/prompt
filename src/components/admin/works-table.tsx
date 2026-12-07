"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, ExternalLink } from "lucide-react";
import { getMediaUrl } from "@/lib/storage-client";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface AdminWorkRow {
  id: string;
  title: string;
  type: string;
  status: string;
  coverUrl: string;
  modelName: string;
  publishedAt: string | null;
  createdAt: string;
}

export function AdminWorksTable({ works }: { works: AdminWorkRow[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [busy, setBusy] = useState(false);

  const filtered = works.filter((w) => {
    if (statusFilter && w.status !== statusFilter) return false;
    if (typeFilter && w.type !== typeFilter) return false;
    return true;
  });

  const toggleAll = () => {
    if (selected.length === filtered.length) setSelected([]);
    else setSelected(filtered.map((w) => w.id));
  };

  const toggleOne = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const batchStatus = async (status: "PUBLISHED" | "OFFLINE") => {
    if (selected.length === 0) return;
    setBusy(true);
    await fetch("/api/works/batch", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: selected, status }),
    });
    setSelected([]);
    setBusy(false);
    router.refresh();
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`确认永久删除作品「${title}」？`)) return;
    await fetch(`/api/works/${id}`, { method: "DELETE" });
    router.refresh();
  };

  const statusLabel: Record<string, string> = {
    PUBLISHED: "已发布",
    DRAFT: "草稿",
    OFFLINE: "已下架",
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-xl border border-border bg-card px-3 text-xs"
          >
            <option value="">全部状态</option>
            <option value="PUBLISHED">已发布</option>
            <option value="DRAFT">草稿</option>
            <option value="OFFLINE">已下架</option>
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="h-9 rounded-xl border border-border bg-card px-3 text-xs"
          >
            <option value="">全部类型</option>
            <option value="VIDEO">视频</option>
            <option value="IMAGE">图片</option>
          </select>
        </div>

        {selected.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">已选 {selected.length} 项</span>
            <Button size="sm" variant="brand" disabled={busy} onClick={() => batchStatus("PUBLISHED")}>
              批量上架
            </Button>
            <Button size="sm" variant="outline" disabled={busy} onClick={() => batchStatus("OFFLINE")}>
              批量下架
            </Button>
          </div>
        )}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
            <tr>
              <th className="p-3 w-10">
                <input type="checkbox" checked={filtered.length > 0 && selected.length === filtered.length} onChange={toggleAll} />
              </th>
              <th className="p-3">作品</th>
              <th className="p-3">类型</th>
              <th className="p-3">模型</th>
              <th className="p-3">状态</th>
              <th className="p-3">发布时间</th>
              <th className="p-3 text-right">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((w) => (
              <tr key={w.id} className="hover:bg-muted/30">
                <td className="p-3">
                  <input type="checkbox" checked={selected.includes(w.id)} onChange={() => toggleOne(w.id)} />
                </td>
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                      <Image src={getMediaUrl(w.coverUrl)} alt={w.title} fill className="object-cover" />
                    </div>
                    <span className="font-medium line-clamp-1 max-w-[260px]">{w.title}</span>
                  </div>
                </td>
                <td className="p-3 text-xs">{w.type === "VIDEO" ? "视频" : "图片"}</td>
                <td className="p-3 text-xs">{w.modelName}</td>
                <td className="p-3">
                  <Badge variant={w.status === "PUBLISHED" ? "brand" : "secondary"}>
                    {statusLabel[w.status] || w.status}
                  </Badge>
                </td>
                <td className="p-3 text-xs text-muted-foreground">{formatDate(w.publishedAt || w.createdAt)}</td>
                <td className="p-3 text-right">
                  <div className="inline-flex items-center gap-1">
                    <Link href={`/work/${w.id}`} target="_blank" className="p-2 text-muted-foreground hover:text-foreground" title="预览">
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                    <Link href={`/admin/works/${w.id}/edit`} className="p-2 text-muted-foreground hover:text-primary" title="编辑">
                      <Pencil className="h-4 w-4" />
                    </Link>
                    <button type="button" onClick={() => handleDelete(w.id, w.title)} className="p-2 text-muted-foreground hover:text-destructive" title="删除">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
