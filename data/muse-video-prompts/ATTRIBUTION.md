# Muse Video 提示词数据来源与授权

## 来源

- 上游仓库：[apimodels/muse-video-prompts](https://github.com/apimodels/muse-video-prompts)
- 上游页面：[apimodels.app/muse-video-prompts](https://apimodels.app/zh/muse-video-prompts)
- 本地原始数据：`prompts.json`（2026-12-08 拉取自上游 `main` 分支 `data/prompts.json`，原文未改）
- 数量：**205 条，编号 MV001–MV205，68 位作者**，原帖时间 2026-09-17 至 2026-11-04
- 语言：中文 155 条、英文 38 条、日文 8 条、中英 4 条
- 分类：男友 POV 39、 多镜头卡点 31、自拍/Vlog 28、古风/历史 23、舞蹈 14、奇幻/动画 CG 14、时尚人像 12、一句话/对话式 12、长视频/多段脚本 11、纪实/风光 9、转场/变装 5、电影感/剧情 5、ASMR 2

## 授权

上游仓库为 **CC-BY-4.0**（全文见 `LICENSE-CC-BY-4.0.txt`）。按协议要求：

- 每条入库作品的 `sourceNote` 都写明来源、作者和 X 原帖链接；
- 本文件和仓库 README 注明来源；
- 改编内容（转成 `prisma/seed-data.json` 的格式）不改变原提示词正文，删掉的部分只有“负面提示词”（已移到 `negativePrompt` 字段）和“用法”段（已移到 `notes` 字段）。

## 转换规则（`scripts/convert-muse-video-prompts.py`）

- `id` 为 `work-muse-<MVxxx>`，`type` 为 VIDEO，`status` 为 PUBLISHED，`modelSlug` 为 `muse`；
- 提示词正文按原文语言放入 `promptZh` 或 `promptEn`，另一字段放该语言的标题，保证切换不为空；
- `breakdown` 只取原文中真实存在的分段（人物/场景/风格/运镜/光线/机位），自由散文体原文不编拆解，57 条有拆解；
- 负面提示词只在原文有明确标题时提取，32 条有负面词；
- 媒体：110 条有 X 视频直链（`video_url`/`poster_url`），其余 95 条无视频，用对应场景占位图，与现有种子作品的做法一致；
- 画幅：原文缺失时先从视频链接尺寸推断，再默认 9:16；
- 场景/风格映射到本站现有 6 场景/8 风格（见脚本 `CAT_MAP`），原文分类一律保留为标签，不丢失；
- `daysAgo` 按原帖日期相对 2026-12-08 计算（34–82 天），未超过 90 天实测过期线。

## 更新

上游新增条目时：替换 `prompts.json`，从仓库根目录运行

```bash
python3 scripts/convert-muse-video-prompts.py
```

脚本会替换全部 `work-muse-*` 条目，保留其他 30 条种子作品，再按需在 `prisma/seed.ts` 里补合集。
