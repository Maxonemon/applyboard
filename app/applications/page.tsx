import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/status-badge";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import DeleteApplicationButton from "./delete-application-button";

import Link from "next/link";
import { Pencil, Plus, Search, Briefcase } from "lucide-react";

export default async function ApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const session = await requireSession();

  const apps = await prisma.application.findMany({
    where: {
      userId: session.user.id,
      ...(q
        ? {
            OR: [
              { company: { contains: q, mode: "insensitive" } },
              { role: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            Your applications
          </h1>
          <p className="text-sm text-muted-foreground">
            {apps.length} {apps.length === 1 ? "application" : "applications"}
            {q ? ` matching "${q}"` : ""}
          </p>
        </div>
        <Button
          nativeButton={false}
          render={<Link href="/applications/new" />}
        >
          <Plus />
          New application
        </Button>
      </div>

      <form className="flex">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search by company or role"
            className="pl-8"
          />
        </div>
      </form>

      {apps.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl bg-card py-16 text-center ring-1 ring-foreground/10">
          <span className="flex size-10 items-center justify-center rounded-full bg-accent text-accent-foreground">
            <Briefcase className="size-5" />
          </span>
          <p className="font-medium">
            {q ? "No applications match your search" : "No applications yet"}
          </p>
          <p className="max-w-xs text-sm text-muted-foreground">
            {q
              ? "Try a different company or role."
              : "Start tracking your job search by adding your first application."}
          </p>
          {!q && (
            <Button
              size="sm"
              className="mt-2"
              nativeButton={false}
              render={<Link href="/applications/new" />}
            >
              <Plus />
              New application
            </Button>
          )}
        </div>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
          {apps.map((app) => (
            <li
              key={app.id}
              className="flex items-center justify-between gap-4 px-4 py-3.5"
            >
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate font-medium">{app.company}</span>
                <span className="truncate text-sm text-muted-foreground">
                  {app.role}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <StatusBadge status={app.status} />
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Edit application to ${app.company}`}
                  nativeButton={false}
                  render={<Link href={`/applications/${app.id}/edit`} />}
                >
                  <Pencil />
                </Button>
                <DeleteApplicationButton id={app.id} company={app.company} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
