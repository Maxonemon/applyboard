"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteApplication } from "./actions";

export default function DeleteApplicationButton({
  id,
  company,
}: {
  id: number;
  company: string;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={`Delete application to ${company}`}
      disabled={pending}
      onClick={() => {
        if (!window.confirm(`Delete your application to ${company}?`)) return;
        startTransition(async () => {
          await deleteApplication(id);
        });
      }}
      className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
    >
      <Trash2 />
    </Button>
  );
}
