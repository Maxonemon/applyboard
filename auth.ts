import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";

export const { handlers, auth, signIn, signOut } = NextAuth({
  // ← 1
  adapter: PrismaAdapter(prisma), // ← 2
  session: { strategy: "database" }, // ← 3
  providers: [Google], // ← 4
  callbacks: {
    async session({ session, user }) {
      // ← 5
      if (session.user) session.user.id = user.id;
      return session;
    },
  },
  pages: { signIn: "/login" }, // ← 6
});
