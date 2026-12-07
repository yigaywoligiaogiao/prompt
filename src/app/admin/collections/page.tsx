"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Trash2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CollectionItem {
  id: string;
  title: string;
  slug: string;
  description?: string | null;
  _count: { works: number };
}

export default function AdminCollectionsPage() {
  const [items, setItems] = useState<CollectionItem[]>([]);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");

  const load = async () => {
    const res = await fetch("/api/collections");
    if (res.ok) {
      const d = await res.json();
      setItems(d.items || []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/collections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, slug, description }),
    });
    if (res.ok) {
      setTitle("");
      setSlug("");
      setDescription("");
      load();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("确认删除该合集？")) return;
    await fetch(`/api/collections/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">专题合集管理</h1>

      <form onSubmit={handleCreate} className="grid grid-cols-1 gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-4">
        <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="合集标题 *" className="h-10 rounded-xl border border-border bg-background px-3 text-sm" />
        <input required value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="英文路径 slug *" className="h-10 rounded-xl border border-border bg-background px-3 text-sm" />
        <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="简短简介" className="h-10 rounded-xl border border-border bg-background px-3 text-sm" />
        <Button type="submit" variant="brand" size="sm" className="h-10">
          <Plus className="h-4 w-4" /> 新建合集
        </Button>
      </form>

      <div className="space-y-3">
        {items.map((c) => (
          <div key={c.id} className="flex items-center justify-between rounded-2xl border border-border bg-card p-4">
            <div>
              <Link href={`/collections/${c.slug}`} className="font-semibold hover:text-primary">{c.title}</Link>
              <div className="mt-0.5 text-xs text-muted-foreground">/collections/{c.slug} · {c._count.works} 篇作品</div>
            </div>
            <button type="button" onClick={() => handleDelete(c.id)} className="p-2 text-muted-foreground hover:text-destructive">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
