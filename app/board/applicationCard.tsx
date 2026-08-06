"use client";
import { Application } from "@/prisma/src/generated/prisma/client";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

export function ApplicationCard({ application }: { application: Application }) {
  const {
    attributes, // ← 1
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: application.id });

  const style = {
    // ← 2
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes} // ← 3
      {...listeners}
      className="cursor-grab rounded-lg border bg-card p-3"
    >
      <p className="text-sm font-medium">{application.company}</p>
      <p className="text-xs text-muted-foreground">{application.role}</p>
    </div>
  );
}
