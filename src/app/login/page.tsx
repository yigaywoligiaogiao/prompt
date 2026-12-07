"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Mail, Smartphone, MessageCircle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";

  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [agreed, setAgreed] = useState(true);
  const [sending, setSending] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [tip, setTip] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSendCode = async () => {
    setError(null);
    setTip(null);
    if (!email.trim()) {
      setError("请先输入邮箱地址");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/auth/send-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "发送失败");
        return;
      }
      setTip(
        data.devCode
          ? `开发模式验证码：${data.devCode}（也可直接输入 123456 测试）`
          : "验证码已发送至您的邮箱，10 分钟内有效"
      );
      setCountdown(60);
      const timer = setInterval(() => {
        setCountdown((c) => {
          if (c <= 1) {
            clearInterval(timer);
            return 0;
          }
          return c - 1;
        });
      }, 1000);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!agreed) {
      setError("请先阅读并勾选同意《用户协议》与《隐私政策》");
      return;
    }
    setSubmitting(true);
    const res = await signIn("email-code", {
      email,
      code,
      redirect: false,
      callbackUrl,
    });
    setSubmitting(false);

    if (res?.error) {
      setError("验证码无效或已过期，请重新获取");
      return;
    }
    router.push(callbackUrl);
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <div className="text-center">
          <span className="brand-gradient mx-auto flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow">
            <Sparkles className="h-6 w-6" />
          </span>
          <h1 className="mt-4 text-xl font-bold">登录 / 注册提示词灵感库</h1>
          <p className="mt-1 text-xs text-muted-foreground">未注册邮箱验证后将自动创建账号</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium">邮箱地址</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="例如 admin@promptlib.cn"
                className="h-11 w-full rounded-xl border border-border bg-background pl-10 pr-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium">邮箱验证码</label>
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="6 位数字验证码"
                className="h-11 flex-1 rounded-xl border border-border bg-background px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              <Button
                type="button"
                variant="outline"
                disabled={sending || countdown > 0}
                onClick={handleSendCode}
                className="shrink-0"
              >
                {countdown > 0 ? `${countdown}s 后重试` : "获取验证码"}
              </Button>
            </div>
          </div>

          {tip && <p className="rounded-xl bg-indigo-500/10 p-2.5 text-xs text-indigo-600 dark:text-indigo-300">{tip}</p>}
          {error && <p className="rounded-xl bg-destructive/10 p-2.5 text-xs text-destructive">{error}</p>}

          <Button type="submit" variant="brand" className="w-full" disabled={submitting}>
            {submitting ? "登录中..." : "立即登录"}
          </Button>
        </form>

        {/* 预留：手机号 & 微信登录 */}
        <div className="mt-6 border-t border-border pt-5">
          <p className="mb-3 text-center text-xs text-muted-foreground">其他登录方式（即将开放）</p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled
              className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-border bg-muted/50 text-xs text-muted-foreground opacity-60 cursor-not-allowed"
            >
              <Smartphone className="h-4 w-4" />
              手机号（即将开放）
            </button>
            <button
              type="button"
              disabled
              className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-border bg-muted/50 text-xs text-muted-foreground opacity-60 cursor-not-allowed"
            >
              <MessageCircle className="h-4 w-4" />
              微信扫码（即将开放）
            </button>
          </div>
        </div>

        <label className="mt-5 flex items-start gap-2 text-xs text-muted-foreground">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-0.5 rounded border-border"
          />
          <span>
            登录即表示已阅读并同意{" "}
            <Link href="/terms" className="text-primary hover:underline">《用户协议》</Link>{" "}
            和{" "}
            <Link href="/privacy" className="text-primary hover:underline">《隐私政策》</Link>
          </span>
        </label>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
