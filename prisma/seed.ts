import { PrismaClient } from "@prisma/client";
import worksData from "./seed-data.json";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 开始初始化提示词灵感库种子数据...");

  const admin = await prisma.user.upsert({
    where: { email: "admin@promptlib.cn" },
    update: {},
    create: {
      email: "admin@promptlib.cn",
      nickname: "灵感库官方编辑",
      bio: "专注整理可直接复用的高质量 AI 视频与图片提示词。",
      role: "ADMIN",
    },
  });

  await prisma.user.upsert({
    where: { email: "demo@promptlib.cn" },
    update: {},
    create: {
      email: "demo@promptlib.cn",
      nickname: "AI 创作者小夏",
      bio: "短视频与电商视觉创作者",
      role: "USER",
    },
  });

  const modelsInput = [
    { name: "可灵", slug: "kling", officialUrl: "https://klingai.kuaishou.com/", supportedTypes: "VIDEO,IMAGE", sortOrder: 1 },
    { name: "即梦", slug: "jimeng", officialUrl: "https://jimeng.jianying.com/", supportedTypes: "VIDEO,IMAGE", sortOrder: 2 },
    { name: "海螺", slug: "hailuo", officialUrl: "https://hailuoai.com/video", supportedTypes: "VIDEO", sortOrder: 3 },
    { name: "Vidu", slug: "vidu", officialUrl: "https://www.vidu.cn/", supportedTypes: "VIDEO", sortOrder: 4 },
    { name: "Sora", slug: "sora", officialUrl: "https://sora.com/", supportedTypes: "VIDEO", sortOrder: 5 },
    { name: "Midjourney", slug: "midjourney", officialUrl: "https://www.midjourney.com/", supportedTypes: "IMAGE", sortOrder: 6 },
    { name: "Flux", slug: "flux", officialUrl: "https://blackforestlabs.ai/", supportedTypes: "IMAGE", sortOrder: 7 },
    { name: "Muse Video", slug: "muse", officialUrl: "https://muse.ai/", supportedTypes: "VIDEO", sortOrder: 8 },
  ];

  const modelMap = new Map<string, { id: string; officialUrl: string | null }>();
  for (const m of modelsInput) {
    const rec = await prisma.aiModel.upsert({
      where: { slug: m.slug },
      update: m,
      create: m,
    });
    modelMap.set(m.slug, { id: rec.id, officialUrl: rec.officialUrl });
  }

  const scenesInput = [
    { name: "电商产品展示", slug: "ecommerce", description: "高转化商品主图与广告短片", cover: "/placeholders/scene-ecommerce.svg", sortOrder: 1 },
    { name: "国风古风", slug: "guofeng", description: "东方美学、盛唐夜景与新中式水墨", cover: "/placeholders/scene-guofeng.svg", sortOrder: 2 },
    { name: "角色设计", slug: "character", description: "潮玩三视图、游戏立绘与IP形象", cover: "/placeholders/scene-character.svg", sortOrder: 3 },
    { name: "短剧分镜", slug: "short-drama", description: "强情绪特写、电影感叙事镜头", cover: "/placeholders/scene-short-drama.svg", sortOrder: 4 },
    { name: "广告创意", slug: "ad-creative", description: "品牌大片、流体微距与创意视觉", cover: "/placeholders/scene-ad-creative.svg", sortOrder: 5 },
    { name: "建筑空间", slug: "architecture", description: "室内美学、极简光影与概念城市", cover: "/placeholders/scene-architecture.svg", sortOrder: 6 },
  ];

  const sceneMap = new Map<string, string>();
  for (const s of scenesInput) {
    const rec = await prisma.scene.upsert({
      where: { slug: s.slug },
      update: s,
      create: s,
    });
    sceneMap.set(s.slug, rec.id);
  }

  const stylesInput = [
    { name: "电影写实", slug: "cinematic", sortOrder: 1 },
    { name: "极简商业", slug: "minimal-commercial", sortOrder: 2 },
    { name: "新中式水墨", slug: "ink-chinese", sortOrder: 3 },
    { name: "赛博朋克", slug: "cyberpunk", sortOrder: 4 },
    { name: "皮克斯3D", slug: "pixar-3d", sortOrder: 5 },
    { name: "胶片复古", slug: "film-retro", sortOrder: 6 },
    { name: "暗黑奇幻", slug: "dark-fantasy", sortOrder: 7 },
    { name: "治愈系动漫", slug: "anime-healing", sortOrder: 8 },
  ];

  const styleMap = new Map<string, string>();
  for (const st of stylesInput) {
    const rec = await prisma.style.upsert({
      where: { slug: st.slug },
      update: st,
      create: st,
    });
    styleMap.set(st.slug, rec.id);
  }

  const now = Date.now();
  for (const item of worksData) {
    const modelInfo = modelMap.get(item.modelSlug);
    if (!modelInfo) continue;

    const testedAt = new Date(now - item.daysAgo * 24 * 60 * 60 * 1000);
    const publishedAt = new Date(now - Math.max(1, item.daysAgo - 1) * 24 * 60 * 60 * 1000);

    await prisma.work.upsert({
      where: { id: item.id },
      update: {},
      create: {
        id: item.id,
        title: item.title,
        type: item.type,
        status: item.status,
        isFeatured: item.isFeatured,
        mediaUrl: item.mediaUrl,
        coverUrl: item.coverUrl,
        previewUrl: item.previewUrl,
        width: item.width,
        height: item.height,
        aspectRatio: item.aspectRatio,
        duration: item.duration,
        modelId: modelInfo.id,
        modelVersion: item.modelVersion,
        promptZh: item.promptZh,
        promptEn: item.promptEn,
        negativePrompt: item.negativePrompt,
        breakdown: JSON.stringify(item.breakdown),
        params: JSON.stringify(item.params),
        notes: item.notes,
        sourceNote: item.sourceNote,
        testedAt,
        publishedAt,
        generateUrl: modelInfo.officialUrl,
        authorId: admin.id,
        viewCount: item.viewCount,
        favoriteCount: item.favoriteCount,
        copyCount: item.copyCount,
      },
    });

    const sceneId = sceneMap.get(item.sceneSlug);
    if (sceneId) {
      await prisma.workScene.upsert({
        where: { workId_sceneId: { workId: item.id, sceneId } },
        update: {},
        create: { workId: item.id, sceneId },
      });
    }

    const styleId = styleMap.get(item.styleSlug);
    if (styleId) {
      await prisma.workStyle.upsert({
        where: { workId_styleId: { workId: item.id, styleId } },
        update: {},
        create: { workId: item.id, styleId },
      });
    }

    for (const tagName of item.tags) {
      const tag = await prisma.tag.upsert({
        where: { name: tagName },
        update: {},
        create: { name: tagName },
      });
      await prisma.workTag.upsert({
        where: { workId_tagId: { workId: item.id, tagId: tag.id } },
        update: {},
        create: { workId: item.id, tagId: tag.id },
      });
    }
  }

  const collectionsInput = [
    {
      title: "爆款电商产品展示合集",
      slug: "ecommerce-burst",
      cover: "/placeholders/col-ecommerce-burst.svg",
      description: "精选美妆护肤、3C数码、鞋服与饮品商业级提示词，直接复制即可用于主图与信息流广告。",
      workIds: ["work-v01", "work-v04", "work-v07", "work-v12", "work-i01", "work-i06", "work-i10", "work-i13"],
    },
    {
      title: "绝美东方国风视觉精选",
      slug: "guofeng-aesthetics",
      cover: "/placeholders/col-guofeng-aesthetics.svg",
      description: "涵盖江南烟雨、盛唐上元夜市、宋代点茶与敦煌飞天，带你掌握东方美学的光线与材质关键词。",
      workIds: ["work-v02", "work-v05", "work-v10", "work-i02", "work-i04", "work-i14"],
    },
    {
      title: "电影级运镜与短剧分镜指南",
      slug: "cinematic-camera",
      cover: "/placeholders/col-cinematic-camera.svg",
      description: "聚焦推拉摇移、高速跟拍与强情绪逆光特写，适合 AI 短剧与漫剧创作者快速复刻分镜。",
      workIds: ["work-v03", "work-v06", "work-v09", "work-v11", "work-i05", "work-i11"],
    },
    {
      title: "Muse Video 实测提示词精选",
      slug: "muse-video-picks",
      cover: "/placeholders/col-cinematic-camera.svg",
      description: "来自 apimodels/muse-video-prompts（CC-BY-4.0）的 205 条 Muse Video 实测提示词精选，含敦煌飞天群舞、竹林白衣剑舞等古风条目，每条注明作者与 X 原帖。",
      workIds: ["work-muse-MV001", "work-muse-MV050", "work-muse-MV100", "work-muse-MV106", "work-muse-MV130", "work-muse-MV020"],
    },
  ];

  for (let i = 0; i < collectionsInput.length; i++) {
    const c = collectionsInput[i];
    const col = await prisma.collection.upsert({
      where: { slug: c.slug },
      update: { title: c.title, cover: c.cover, description: c.description, sortOrder: i + 1 },
      create: { title: c.title, slug: c.slug, cover: c.cover, description: c.description, sortOrder: i + 1 },
    });

    for (let j = 0; j < c.workIds.length; j++) {
      await prisma.collectionWork.upsert({
        where: { collectionId_workId: { collectionId: col.id, workId: c.workIds[j] } },
        update: { sortOrder: j + 1 },
        create: { collectionId: col.id, workId: c.workIds[j], sortOrder: j + 1 },
      });
    }
  }

  console.log("✅ 种子数据初始化完成：8 个模型、6 个场景、8 个风格、235 条作品、4 个专题合集。");
}

main()
  .catch((e) => {
    console.error("❌ 种子数据写入失败:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
