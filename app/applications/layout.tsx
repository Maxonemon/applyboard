import Link from "next/link";
import { signOut } from "@/auth";
import { requireSession } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { LayoutGrid } from "lucide-react";

export default async function ApplicationsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireSession();

  return (
    <div className="flex min-h-full flex-col">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-3">
          <Link href="/applications" className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <LayoutGrid className="size-4" />
            </span>
            <span className="font-heading text-sm font-semibold tracking-tight">
              ApplyBoard
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <Link href="/board" className="text-sm text-muted-foreground ">
              board
            </Link>
            <span className="hidden text-sm text-muted-foreground sm:inline">
              {session.user.email}
            </span>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/login" });
              }}
            >
              <Button type="submit" variant="ghost" size="sm">
                Sign out
              </Button>
            </form>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>
    </div>
  );
}
