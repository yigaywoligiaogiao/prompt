"use client";

import { useState, useEffect } from "react";
import { Trash2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TaxonomyData {
  models: { id: string; name: string; slug: string }[];
  scenes: { id: string; name: string; slug: string }[];
  styles: { id: string; name: string; slug: string }[];
  tags: { id: string; name: string }[];
}

export default function AdminTaxonomyPage() {
  const [data, setData] = useState<TaxonomyData>({ models: [], scenes: [], styles: [], tags: [] });
  const [kind, setKind] = useState<"model" | "scene" | "style" | "tag">("scene");
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  const load = async () => {
    const res = await fetch("/api/taxonomy");
    if (res.ok) setData(await res.json());
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/taxonomy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, name, slug }),
    });
    const d = await res.json();
    if (!res.ok) {
      setMsg(d.error || "添加失败");
      return;
    }
    setName("");
    setSlug("");
    setMsg("添加成功");
    load();
  };

  const handleDelete = async (k: string, id: string) => {
    if (!confirm("确认删除该项？")) return;
    const res = await fetch("/api/taxonomy", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: k, id }),
    });
    if (!res.ok) {
      const d = await res.json();
      setMsg(d.error || "删除失败");
      return;
    }
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">分类与标签管理</h1>

      <form onSubmit={handleAdd} className="flex flex-wrap items-end gap-3 rounded-2xl border border-border bg-card p-4">
        <div>
          <label className="mb-1 block text-xs font-medium">分类类型</label>
          <select value={kind} onChange={(e) => setKind(e.target.value as "model" | "scene" | "style" | "tag")} className="h-10 rounded-xl border border-border bg-background px-3 text-sm">
            <option value="model">AI 模型</option>
            <option value="scene">场景</option>
            <option value="style">风格</option>
            <option value="tag">标签</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">名称 *</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="如：珠宝摄影" className="h-10 rounded-xl border border-border bg-background px-3 text-sm" />
        </div>
        {kind !== "tag" && (
          <div>
            <label className="mb-1 block text-xs font-medium">英文 Slug</label>
            <input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="如：jewelry" className="h-10 rounded-xl border border-border bg-background px-3 text-sm" />
          </div>
        )}
        <Button type="submit" variant="brand" size="sm" className="h-10">
          <Plus className="h-4 w-4" /> 新增
        </Button>
        {msg && <span className="text-xs text-primary">{msg}</span>}
      </form>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {[
          { title: "AI 模型", key: "model", items: data.models },
          { title: "场景分类", key: "scene", items: data.scenes },
          { title: "风格分类", key: "style", items: data.styles },
          { title: "热门标签", key: "tag", items: data.tags },
        ].map((group) => (
          <div key={group.key} className="rounded-2xl border border-border bg-card p-4">
            <h2 className="mb-3 text-sm font-semibold">{group.title} ({group.items.length})</h2>
            <div className="flex flex-wrap gap-2">
              {group.items.map((item) => (
                <span key={item.id} className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs">
                  {item.name}
                  <button type="button" onClick={() => handleDelete(group.key, item.id)} className="text-muted-foreground hover:text-destructive">
                    <Trash2 className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
