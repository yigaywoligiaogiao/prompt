import type { Metadata } from "next";
import { ExploreView } from "@/components/explore-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "AI 视频提示词专区",
  description: "精选可灵、即梦、海螺、Vidu、Sora 视频提示词，附运镜拆解与参数配置。",
  alternates: { canonical: "/video" },
};

export default function VideoPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  return (
    <ExploreView
      title="AI 视频提示词专区"
      subtitle="涵盖可灵、即梦、海螺、Vidu、Sora 等视频模型运镜与分镜提示词"
      lockedType="VIDEO"
      searchParams={searchParams}
    />
  );
}
