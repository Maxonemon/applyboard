"use client";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";

import { Application } from "@/prisma/src/generated/prisma/client";
import { ApplicationCard } from "./applicationCard";

export function Column({
  id,
  label,
  applications,
}: {
  id: string;
  label: string;
  applications: Application[];
}) {
  const { setNodeRef, isOver } = useDroppable({ id }); // ← 1

  return (
    <div
      ref={setNodeRef} // ← 2
      className={isOver ? "bg-muted rounded-lg p-2" : "rounded-lg p-2"}
    >
      <h2 className="mb-2 text-sm font-medium">{label}</h2>

      <SortableContext // ← 3
        items={applications.map((m) => m.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex min-h-24 flex-col gap-2">
          {" "}
          {/* ← 4 */}
          {applications.map((app) => (
            <ApplicationCard key={app.id} application={app} />
          ))}
        </div>
      </SortableContext>
    </div>
  );
}
