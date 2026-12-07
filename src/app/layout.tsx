import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { MobileTabBar } from "@/components/layout/mobile-tab-bar";

const siteName = process.env.NEXT_PUBLIC_SITE_NAME || "提示词灵感库";
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteName} - 看得见的灵感，复制就能用的 AI 提示词`,
    template: `%s | ${siteName}`,
  },
  description:
    "面向中国创作者的 AI 视频与图片提示词作品库，涵盖可灵、即梦、海螺、Vidu、Sora、Midjourney、Flux，附完整参数与结构化拆解。",
  keywords: ["AI提示词", "可灵提示词", "即梦提示词", "Midjourney提示词", "AI视频提示词", "Prompt"],
  openGraph: {
    type: "website",
    locale: "zh_CN",
    siteName,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col font-sans">
        <Providers>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <MobileTabBar />
        </Providers>
      </body>
    </html>
  );
}
