import Link from "next/link";

export default function SubmissionsPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-14 text-center">
      <div className="rounded-3xl border border-border bg-card p-8">
        <h1 className="text-2xl font-bold">创作者投稿中心</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          用户自主投稿与审核功能将在第二阶段开放，敬请期待！
        </p>
        <Link href="/me" className="brand-gradient mt-6 inline-flex h-11 items-center rounded-xl px-6 text-sm font-medium text-white">
          返回个人中心
        </Link>
      </div>
    </div>
  );
}
