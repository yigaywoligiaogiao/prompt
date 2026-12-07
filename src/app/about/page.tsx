export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 space-y-6">
      <h1 className="text-2xl font-bold">关于提示词灵感库</h1>
      <p className="text-sm leading-relaxed text-muted-foreground">
        提示词灵感库是一个面向中国 AI 创作者的图片与视频提示词作品库。我们坚持“成品 + 提示词 + 参数 + 拆解”四位一体，帮助你不仅能复制好用的提示词，更能看懂为什么这样写。
      </p>
      <section id="copyright" className="rounded-2xl border border-border bg-card p-6">
        <h2 className="text-lg font-semibold">版权投诉与侵权处理</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          如您发现站内展示的示例作品或提示词侵犯了您的合法权益，可在对应作品详情页点击底部“举报 / 版权投诉”按钮提交说明，或发送邮件至 copyright@promptlib.cn，我们将在 24 小时内核实并下架处理。
        </p>
      </section>
    </div>
  );
}
