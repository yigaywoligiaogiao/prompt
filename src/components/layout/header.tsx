"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useTheme } from "next-themes";
import { useState, useEffect } from "react";
import { Sparkles, Sun, Moon, Menu, X, ShieldCheck, Heart, User, LogOut } from "lucide-react";
import { SearchBox } from "@/components/search-box";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "首页" },
  { href: "/video", label: "视频" },
  { href: "/image", label: "图片" },
  { href: "/collections", label: "合集" },
  { href: "/camera", label: "镜头词典" },
  { href: "/styles", label: "风格词典" },
];

export function Header() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-border/80 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-3 px-4">
        {/* 左侧 Logo 与主导航 */}
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg tracking-tight shrink-0">
            <span className="brand-gradient flex h-8 w-8 items-center justify-center rounded-xl text-white shadow-sm">
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="hidden sm:inline">提示词灵感库</span>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* 中间搜索框 */}
        <div className="hidden md:block flex-1 max-w-sm">
          <SearchBox size="sm" />
        </div>

        {/* 右侧主题切换 + 登录/用户入口 */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="切换深浅主题"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground hover:text-foreground transition-colors"
          >
            {mounted ? (theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />) : <Moon className="h-4 w-4" />}
          </button>

          {session?.user ? (
            <div className="flex items-center gap-1.5">
              {session.user.role === "ADMIN" && (
                <Link
                  href="/admin/works"
                  className="hidden sm:inline-flex items-center gap-1 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 h-10 text-xs font-medium text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  后台
                </Link>
              )}
              <Link
                href="/me"
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3 h-10 text-sm font-medium hover:bg-muted"
              >
                <User className="h-4 w-4 text-primary" />
                <span className="max-w-[84px] truncate hidden sm:inline">{session.user.name || "我的"}</span>
              </Link>
              <button
                type="button"
                aria-label="退出登录"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="hidden sm:flex h-10 w-10 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="brand-gradient inline-flex h-10 items-center rounded-xl px-4 text-sm font-medium text-white shadow-sm hover:opacity-95"
            >
              登录
            </Link>
          )}

          {/* 手机端汉堡菜单 */}
          <button
            type="button"
            aria-label="打开菜单"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="flex lg:hidden h-10 w-10 items-center justify-center rounded-xl border border-border bg-card"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* 手机端展开导航抽屉 */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-border bg-background px-4 pb-4 pt-3 shadow-lg">
          <div className="mb-3 md:hidden">
            <SearchBox size="sm" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl border border-border bg-card px-3 py-2.5 text-sm font-medium"
              >
                {item.label}
              </Link>
            ))}
            {session?.user && (
              <Link
                href="/me/favorites"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2.5 text-sm font-medium"
              >
                <Heart className="h-4 w-4 text-rose-500" />
                我的收藏
              </Link>
            )}
            {session?.user?.role === "ADMIN" && (
              <Link
                href="/admin/works"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-2.5 text-sm font-medium text-indigo-600 dark:text-indigo-300"
              >
                <ShieldCheck className="h-4 w-4" />
                管理后台
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
