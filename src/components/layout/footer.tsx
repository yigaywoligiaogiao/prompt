import Link from "next/link";

export function Footer() {
  const siteName = process.env.NEXT_PUBLIC_SITE_NAME || "提示词灵感库";
  const icp = process.env.NEXT_PUBLIC_ICP_RECORD || "京ICP备XXXXXXXX号-1（预留）";
  const police = process.env.NEXT_PUBLIC_POLICE_RECORD || "京公网安备XXXXXXXXXXXXXX号（预留）";

  return (
    <footer className="mt-16 border-t border-border bg-card/60 pb-24 md:pb-10">
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="font-bold text-base">{siteName}</div>
            <p className="mt-1 text-sm text-muted-foreground">
              看得见的灵感，复制就能用的 AI 视频与图片提示词作品库。
            </p>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <Link href="/about" className="hover:text-foreground">关于我们</Link>
            <Link href="/terms" className="hover:text-foreground">使用条款</Link>
            <Link href="/privacy" className="hover:text-foreground">隐私政策</Link>
            <Link href="/about#copyright" className="hover:text-foreground">版权投诉入口</Link>
            <Link href="/collections" className="hover:text-foreground">专题合集</Link>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <div>© {new Date().getFullYear()} {siteName}. 站内展示作品均标注“AI 生成”标识。</div>
          <div className="flex flex-wrap gap-4">
            <span>{icp}</span>
            <span>{police}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
