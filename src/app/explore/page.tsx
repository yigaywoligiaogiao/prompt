import type { Metadata } from "next";
import { ExploreView } from "@/components/explore-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "作品库探索",
  description: "按模型、场景、风格、画面比例与时长筛选 AI 视频与图片提示词。",
  alternates: { canonical: "/explore" },
};

export default function ExplorePage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  return (
    <ExploreView
      title="作品库探索"
      subtitle="浏览全部实测 AI 图片与视频提示词"
      searchParams={searchParams}
    />
  );
}
