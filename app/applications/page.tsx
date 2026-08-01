import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";

import Link from "next/link";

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
    <>
      <main className="flex min-h-screen  flex-col">
        <h1>hello maguette</h1>

        <div className=" border-dashed border-black border-2 rounded-md ">
          <div className="flex flex-row justify-around items-center">
            <h2 className="text-2xl m-3">Your applications</h2>
            <Button
              size="sm"
              nativeButton={false}
              render={<Link href="/applications/new">New application</Link>}
            />
          </div>

          <ul>
            {apps.map((app) => (
              <li
                key={app.id}
                className="flex flex-row justify-around items center"
              >
                {app.company}
                {app.role}
                {app.status}
              </li>
            ))}
          </ul>
        </div>
      </main>
    </>
  );
}
