# 提示词灵感库（Prompt Library）

面向中国创作者的 **AI 图片 / 视频提示词作品库**，基于 **Next.js 14 (App Router) + TypeScript + Tailwind CSS + Prisma + NextAuth** 一体化全栈架构开发。

> 核心理念：**成品 + 提示词 + 参数 + 拆解**，四位一体。看得爽、复制快、学得会。

## 功能亮点

- **首页与作品库**：Hero 联想搜索、模型快捷入口、本周精选、热门视频（桌面悬停 / 手机视口预览）、瀑布流 + 无限滚动（每页 20 条）、URL 同步多维筛选（类型/模型/场景/风格/比例/时长/排序）与手机端底部筛选抽屉。
- **作品详情页（核心）**：中英文提示词切换（记忆偏好）、按类别底色高亮的**提示词拆解**（主体/场景/风格/镜头/光线/运镜）、一键复制提示词/负面词/全部参数（带 2s 反馈与降级提示）、超过 90 天实测过期提示条、AI 生成标识、举报/版权投诉弹窗、相似作品推荐、手机端底部粘性复制栏。
- **用户与收藏系统**：NextAuth 邮箱验证码登录（开发期内置万能测试码 `123456`）、收藏/取消收藏、个人中心 `/me` 与我的收藏 `/me/favorites`；预留手机号与微信扫码登录入口。
- **管理后台 `/admin`**：作品增删改查、批量上下架、本地媒体上传（含内容审核钩子 `moderateMedia()`）、分类/标签管理、专题合集管理。
- **SEO 与合规**：SSR 渲染、动态作品 `generateMetadata`、自动生成 `sitemap.xml` 与 `robots.txt`、页脚 ICP/公安备案号环境变量配置、用户协议与隐私政策占位页。
- **开箱即用种子数据**：内置 8 个主流模型（可灵/即梦/海螺/Vidu/Sora/Midjourney/Flux/Muse Video）、6 个场景、8 种风格、**235 条实测示例作品**（原有 30 条：15 视频 + 15 图片；另有 205 条 Muse Video 实测提示词，见下）及 4 个专题合集。
- **Muse Video 提示词数据**：205 条（MV001–MV205）来自 [apimodels/muse-video-prompts](https://github.com/apimodels/muse-video-prompts)，CC-BY-4.0，原始数据在 `data/muse-video-prompts/prompts.json`，转换规则与授权说明见 `data/muse-video-prompts/ATTRIBUTION.md`，转换脚本为 `scripts/convert-muse-video-prompts.py`。每条作品的 `sourceNote` 注明作者与 X 原帖链接。

## 本地快速启动

```bash
# 1. 复制环境变量配置
cp .env.example .env

# 2. 安装依赖
npm install

# 3. 生成 Prisma Client、推送 SQLite 表结构并写入 235 条种子数据
npm run setup

# 4. 启动开发服务器
npm run dev
```

启动后访问：`http://localhost:3000`

### 测试账号（开发模式万能验证码：`123456`）
- 管理员账号（可访问 `/admin/works`）：`admin@promptlib.cn`
- 普通用户账号：`demo@promptlib.cn`

## 推送到 GitHub 仓库

压缩包内已初始化 Git 并配置好远程仓库 `https://github.com/yigaywoligiaogiao/prompt.git`，解压后直接执行：

```bash
cd prompt-library
git push -u origin main
```

## 生产环境部署说明（PostgreSQL + 国内 OSS / COS + CDN）

1. **切换 PostgreSQL**：将 `prisma/schema.prisma` 中的 `provider = "sqlite"` 改为 `provider = "postgresql"`，并在 `.env` 中配置 `DATABASE_URL`，然后执行 `npx prisma migrate deploy && npm run db:seed`。
2. **接入阿里云 OSS / 腾讯云 COS 与 CDN**：
   - 全站媒体链接均通过 `getMediaUrl()`（`src/lib/storage.ts` & `src/lib/storage-client.ts`）生成，配置 `NEXT_PUBLIC_MEDIA_CDN_URL` 即可切换 CDN 域名。
   - 在 `src/lib/storage.ts` 的 `uploadMediaFile()` 中接入 `ali-oss` 或 `cos-nodejs-sdk-v5`，并在 `moderateMedia()` 中接入内容安全审核 API。
3. **配置邮件验证码**：在 `src/app/api/auth/send-code/route.ts` 中接入 SMTP（如 Nodemailer）或阿里云邮件推送服务。
