import Link from "next/link";
import { redirect } from "next/navigation";
import { LayoutGrid, PlusCircle, Tags, Layers, ArrowLeft } from "lucide-react";
import { getAuthSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getAuthSession();
  if (!session?.user) {
    redirect("/login?callbackUrl=/admin/works");
  }
  if (session.user.role !== "ADMIN") {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="rounded-2xl border border-border bg-card p-8">
          <h1 className="text-xl font-bold">无管理后台权限</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            请使用管理员账号（开发测试账号：admin@promptlib.cn，验证码 123456）登录。
          </p>
          <Link href="/" className="brand-gradient mt-6 inline-flex h-11 items-center rounded-xl px-6 text-sm font-medium text-white">
            返回首页
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/admin/works" className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-sm font-medium hover:bg-muted">
            <LayoutGrid className="h-4 w-4" />
            作品管理
          </Link>
          <Link href="/admin/works/new" className="brand-gradient inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium text-white">
            <PlusCircle className="h-4 w-4" />
            新增作品
          </Link>
          <Link href="/admin/taxonomy" className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-sm font-medium hover:bg-muted">
            <Tags className="h-4 w-4" />
            分类标签管理
          </Link>
          <Link href="/admin/collections" className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-sm font-medium hover:bg-muted">
            <Layers className="h-4 w-4" />
            合集管理
          </Link>
        </div>
        <Link href="/" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" />
          返回前台
        </Link>
      </div>
      {children}
    </div>
  );
}
