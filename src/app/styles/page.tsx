import Link from "next/link";
import { Palette, Sparkles } from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function StylesDictionaryPage() {
  const styles = await prisma.style.findMany({ orderBy: { sortOrder: "asc" } });

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="rounded-3xl border border-border bg-card p-8 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-500/10 px-3 py-1 text-xs font-medium text-purple-600 dark:text-purple-300">
          <Sparkles className="h-3.5 w-3.5" />
          第二阶段功能预留
        </span>
        <h1 className="mt-4 text-2xl font-bold sm:text-3xl">AI 视觉风格词典</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          同提示词跨风格效果对比功能即将上线，目前可直接点击下方风格进入作品库查看实测案例：
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          {styles.map((s) => (
            <Link
              key={s.id}
              href={`/explore?style=${s.slug}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-medium hover:border-primary hover:text-primary transition-colors"
            >
              <Palette className="h-4 w-4 text-primary" />
              {s.name}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
