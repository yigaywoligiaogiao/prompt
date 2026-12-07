import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email?: string | null;
      name?: string | null;
      image?: string | null;
      role: string;
    };
  }
  interface User {
    id: string;
    role: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: string;
  }
}

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 天
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      id: "email-code",
      name: "邮箱验证码登录",
      credentials: {
        email: { label: "邮箱", type: "email" },
        code: { label: "验证码", type: "text" },
      },
      async authorize(credentials) {
        const email = credentials?.email?.trim().toLowerCase();
        const code = credentials?.code?.trim();
        if (!email || !code) return null;

        // 校验验证码（开发期同时支持万能测试码 123456 方便本地快速体验）
        const isDevBypass = process.env.NODE_ENV !== "production" && code === "123456";

        if (!isDevBypass) {
          const record = await prisma.verificationCode.findFirst({
            where: {
              target: email,
              code,
              used: false,
              expiresAt: { gt: new Date() },
            },
            orderBy: { createdAt: "desc" },
          });

          if (!record) return null;

          await prisma.verificationCode.update({
            where: { id: record.id },
            data: { used: true },
          });
        }

        // 查找或自动注册用户
        let user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
          const defaultNick = email.split("@")[0].slice(0, 16) || "灵感创作者";
          user = await prisma.user.create({
            data: {
              email,
              nickname: defaultNick,
              role: "USER",
            },
          });
        }

        return {
          id: user.id,
          email: user.email,
          name: user.nickname,
          image: user.avatar,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
      }
      return session;
    },
  },
};

export function getAuthSession() {
  return getServerSession(authOptions);
}
