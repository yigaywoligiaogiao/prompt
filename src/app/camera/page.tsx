import Link from "next/link";
import { Video, Sparkles } from "lucide-react";

export default function CameraDictionaryPage() {
  const examples = [
    { name: "推镜 (Dolly In)", desc: "镜头缓慢向主体靠近，强化人物情绪或产品细节" },
    { name: "环绕运镜 (Orbit)", desc: "围绕主体 180°/360° 平稳旋转，适合电商 3C 与雕塑展示" },
    { name: "低机位仰拍 (Low Angle)", desc: "增强气势与压迫感，常用于机甲、建筑与汽车广告" },
    { name: "一镜到底航拍 (FPV One-take)", desc: "高速穿梭建筑与人群，打造沉浸式空间纵深感" },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="rounded-3xl border border-border bg-card p-8 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-600 dark:text-indigo-300">
          <Sparkles className="h-3.5 w-3.5" />
          第二阶段功能预留
        </span>
        <h1 className="mt-4 text-2xl font-bold sm:text-3xl">AI 视频镜头语言词典</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          我们正在录制每种运镜的实拍对比动画与中英双语关键词卡片，即将开放。
        </p>
        <div className="mt-8 grid grid-cols-1 gap-4 text-left sm:grid-cols-2">
          {examples.map((item) => (
            <div key={item.name} className="rounded-2xl border border-border bg-background p-4">
              <div className="flex items-center gap-2 font-semibold text-sm">
                <Video className="h-4 w-4 text-primary" />
                {item.name}
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </div>
        <Link href="/video" className="brand-gradient mt-8 inline-flex h-11 items-center rounded-xl px-6 text-sm font-medium text-white">
          先去视频专区看实战案例
        </Link>
      </div>
    </div>
  );
}
