import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  email: z.string().email("请输入有效的邮箱地址"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "邮箱格式错误" }, { status: 400 });
    }

    const email = parsed.data.email.trim().toLowerCase();
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 分钟有效

    await prisma.verificationCode.create({
      data: { target: email, code, expiresAt },
    });

    // 开发期在服务端终端打印验证码；生产环境可在此接入 SMTP / 阿里云邮件推送
    console.log(`\n📧 [提示词灵感库] 登录验证码 -> ${email}: ${code} (10分钟内有效)\n`);

    return NextResponse.json({
      ok: true,
      message: "验证码已发送",
      // 仅本地开发模式返回提示，方便零配置测试
      devCode: process.env.NODE_ENV !== "production" ? code : undefined,
    });
  } catch {
    return NextResponse.json({ error: "发送验证码失败，请稍后重试" }, { status: 500 });
  }
}
