// app/board/board.tsx
"use client";
import { useState } from "react";

import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type DragStartEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { Status, STATUSES } from "@/lib/schema";
import { Column } from "./column";
import { Card, CardContent } from "@/components/ui/card";
import { Application } from "@/prisma/src/generated/prisma/client";
import { moveApplication } from "@/app/applications/actions";

const COLUMN_LABEL: Record<(typeof STATUSES)[number], string> = {
  WISHLIST: "Wishlist",
  APPLIED: "Applied",
  INTERVIEW: "Interview",
  OFFER: "Offer",
  REJECTED: "Rejected",
};

const isStatus = (id: UniqueIdentifier): id is Status =>
  typeof id === "string" && (STATUSES as readonly string[]).includes(id);

// Human-readable labels for the live region — raw ids/statuses mean nothing read aloud.
function describeCard(id: UniqueIdentifier, apps: Application[]) {
  const app = apps.find((a) => a.id === id);
  return app ? `${app.company} (${app.role})` : "the card";
}

function describeColumnFor(overId: UniqueIdentifier, apps: Application[]) {
  const status = isStatus(overId)
    ? overId
    : apps.find((a) => a.id === overId)?.status;
  return status ? COLUMN_LABEL[status] : "the board";
}

// Pure: given the current board and a drop target, returns the reordered
// array plus the moved card (with its new status/order stamped on) — or
// null if the drop didn't land anywhere meaningful.
function computeMove(
  apps: Application[],
  activeId: UniqueIdentifier,
  overId: UniqueIdentifier,
): { next: Application[]; moved: Application } | null {
  const activeIndex = apps.findIndex((a) => a.id === activeId);
  if (activeIndex === -1) return null;

  const overIsColumn = isStatus(overId);
  const overApp = overIsColumn ? undefined : apps.find((a) => a.id === overId);
  const targetStatus = overIsColumn ? overId : overApp?.status;
  if (!targetStatus) return null;

  // Stamp the new column onto the dragged card (no-op if same column).
  const withStatus =
    apps[activeIndex].status === targetStatus
      ? apps
      : apps.map((a) =>
          a.id === activeId ? { ...a, status: targetStatus } : a,
        );

  let reordered: Application[];
  if (overIsColumn) {
    // Dropped on empty column space — send it to the end of that column.
    const withoutActive = withStatus.filter((a) => a.id !== activeId);
    const lastIndex = withoutActive.reduce(
      (idx, a, i) => (a.status === targetStatus ? i : idx),
      -1,
    );
    const activeCard = withStatus.find((a) => a.id === activeId)!;
    const insertAt = lastIndex + 1;
    reordered = [
      ...withoutActive.slice(0, insertAt),
      activeCard,
      ...withoutActive.slice(insertAt),
    ];
  } else {
    // Dropped on another card — slot in right next to it.
    const newActiveIndex = withStatus.findIndex((a) => a.id === activeId);
    const newOverIndex = withStatus.findIndex((a) => a.id === overId);
    reordered = arrayMove(withStatus, newActiveIndex, newOverIndex);
  }

  // Fractional index: sit the card between its new neighbors' existing
  // `order` values, so only this one row needs to be written.
  const column = reordered.filter((a) => a.status === targetStatus);
  const posInColumn = column.findIndex((a) => a.id === activeId);
  const before = column[posInColumn - 1];
  const after = column[posInColumn + 1];
  const order =
    before && after
      ? (before.order + after.order) / 2
      : before
        ? before.order + 1000
        : after
          ? after.order - 1000
          : 1000;

  const moved = { ...withStatus.find((a) => a.id === activeId)!, order };
  const next = reordered.map((a) => (a.id === activeId ? moved : a));

  return { next, moved };
}

export function Board({
  applications: initialApplications,
}: {
  applications: Application[];
}) {
  // Optimistic local copy; moveApplication persists it, with rollback on failure.
  const [applications, setApplications] = useState(initialApplications);
  const [activeApp, setActiveApp] = useState<Application | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 4 }, // avoid hijacking plain clicks
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  // Narrates each step of a drag for screen readers, via DndContext's live region.
  const announcements: Announcements = {
    onDragStart({ active }) {
      return `Picked up ${describeCard(active.id, applications)}.`;
    },
    onDragOver({ active, over }) {
      if (!over) {
        return `${describeCard(active.id, applications)} is no longer over a column.`;
      }
      return `${describeCard(active.id, applications)} is over the ${describeColumnFor(over.id, applications)} column.`;
    },
    onDragEnd({ active, over }) {
      if (!over) {
        return `${describeCard(active.id, applications)} was dropped.`;
      }
      return `${describeCard(active.id, applications)} was moved to the ${describeColumnFor(over.id, applications)} column.`;
    },
    onDragCancel({ active }) {
      return `Moving ${describeCard(active.id, applications)} was cancelled.`;
    },
  };

  function handleDragStart(event: DragStartEvent) {
    const app = applications.find((a) => a.id === event.active.id);
    setActiveApp(app ?? null);
  }

  async function handleDragEnd(event: DragEndEvent) {
    setActiveApp(null);
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;
    if (activeId === overId) return;

    // Snapshot before touching state, so a failed write can restore it exactly.
    const snapshot = applications;
    const result = computeMove(snapshot, activeId, overId);
    if (!result) return;

    setApplications(result.next); // optimistic — the card moves immediately

    try {
      await moveApplication(
        result.moved.id,
        result.moved.status,
        result.moved.order,
      );
    } catch {
      setApplications(snapshot); // rollback — server rejected it, snap back
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      accessibility={{ announcements }}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {STATUSES.map((status) => (
          <Column
            key={status}
            id={status}
            label={COLUMN_LABEL[status]}
            applications={applications.filter((a) => a.status === status)}
          />
        ))}
      </div>

      <DragOverlay>
        {activeApp && (
          <Card size="sm" className="cursor-grabbing shadow-lg">
            <CardContent>
              <p className="text-sm font-medium">{activeApp.company}</p>
              <p className="text-xs text-muted-foreground">{activeApp.role}</p>
            </CardContent>
          </Card>
        )}
      </DragOverlay>
    </DndContext>
  );
}
