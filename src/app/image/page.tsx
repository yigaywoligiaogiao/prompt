import type { Metadata } from "next";
import { ExploreView } from "@/components/explore-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "AI 图片提示词专区",
  description: "精选 Midjourney、Flux、即梦等 AI 绘画提示词与商业海报参数。",
  alternates: { canonical: "/image" },
};

export default function ImagePage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  return (
    <ExploreView
      title="AI 图片提示词专区"
      subtitle="涵盖电商海报、国风插画、角色三视图与室内建筑摄影提示词"
      lockedType="IMAGE"
      searchParams={searchParams}
    />
  );
}
