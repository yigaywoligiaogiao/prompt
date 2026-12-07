import Link from "next/link";
import { redirect } from "next/navigation";
import { Heart, UploadCloud, ShieldCheck, User } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await getAuthSession();
  if (!session?.user) {
    redirect("/login?callbackUrl=/me");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { _count: { select: { favorites: true, works: true } } },
  });

  if (!user) redirect("/login");

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="rounded-3xl border border-border bg-card p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="brand-gradient flex h-16 w-16 items-center justify-center rounded-2xl text-white text-2xl font-bold">
              {user.nickname.slice(0, 1)}
            </div>
            <div>
              <h1 className="text-xl font-bold">{user.nickname}</h1>
              <p className="text-xs text-muted-foreground">{user.email}</p>
              <p className="mt-1 text-sm text-muted-foreground">{user.bio || "热爱探索 AI 视觉与提示词工程"}</p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="rounded-2xl bg-muted/60 px-5 py-3 text-center">
              <div className="text-xl font-bold">{user._count.favorites}</div>
              <div className="text-xs text-muted-foreground">我的收藏</div>
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Link
            href="/me/favorites"
            className="flex items-center gap-3 rounded-2xl border border-border bg-background p-4 hover:border-primary transition-colors"
          >
            <Heart className="h-5 w-5 text-rose-500" />
            <div>
              <div className="font-semibold text-sm">我的收藏</div>
              <div className="text-xs text-muted-foreground">查看收藏的提示词作品</div>
            </div>
          </Link>

          <Link
            href="/me/submissions"
            className="flex items-center gap-3 rounded-2xl border border-border bg-background p-4 hover:border-primary transition-colors"
          >
            <UploadCloud className="h-5 w-5 text-indigo-500" />
            <div>
              <div className="font-semibold text-sm">我的投稿</div>
              <div className="text-xs text-muted-foreground">第二阶段开放</div>
            </div>
          </Link>

          {user.role === "ADMIN" ? (
            <Link
              href="/admin/works"
              className="flex items-center gap-3 rounded-2xl border border-indigo-500/40 bg-indigo-500/10 p-4 hover:bg-indigo-500/15 transition-colors"
            >
              <ShieldCheck className="h-5 w-5 text-indigo-600 dark:text-indigo-300" />
              <div>
                <div className="font-semibold text-sm">进入管理后台</div>
                <div className="text-xs text-muted-foreground">作品、分类与合集管理</div>
              </div>
            </Link>
          ) : (
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-muted/30 p-4 text-muted-foreground">
              <User className="h-5 w-5" />
              <div>
                <div className="font-semibold text-sm">普通创作者账号</div>
                <div className="text-xs">支持无限收藏与复制</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
