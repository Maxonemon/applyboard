import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { Board } from "./board";

export default async function BoardPage() {
  const session = await requireSession();

  const applications = await prisma.application.findMany({
    where: { userId: session.user.id },
    orderBy: { order: "asc" },
  });

  return (
    <div className="mx-auto max-w-6xl p-6">
      <Board applications={applications} />
    </div>
  );
}
