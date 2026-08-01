// lib/session.ts
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import type { Session } from "next-auth";

// `redirect()` returns `never`, but TS's narrowing from that doesn't survive
// being returned out of an async function — callers would still see
// `session.user` typed as possibly-undefined. Spell the guaranteed shape out
// explicitly instead of relying on inference here.
// (`ReturnType<typeof auth>` can't be used for this: `auth` is overloaded —
// it also wraps middleware handlers in proxy.ts — and TS's ReturnType only
// ever resolves an overloaded function's *last* signature.)
type AuthedSession = Session & {
  user: NonNullable<Session["user"]> & { id: string };
};

/**
 * Use at the top of any protected Server Component (page or layout).
 *
 * Middleware (proxy.ts) already blocks anonymous requests to /dashboard,
 * /applications, and /board — but never trust that alone. This is the
 * "defense in depth" recheck: if middleware config ever drifts (a new
 * protected route added there but not here, or vice versa), this is the
 * backstop that still keeps other users' data from leaking.
 */
export async function requireSession(): Promise<AuthedSession> {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return session as AuthedSession;
}
