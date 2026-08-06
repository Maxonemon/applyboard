import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LayoutGrid, ArrowRight } from "lucide-react";

export default function Page() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-24 text-center">
      <span className="flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
        <LayoutGrid className="size-6" />
      </span>

      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">
          ApplyBoard
        </h1>
        <p className="max-w-sm text-balance text-muted-foreground">
          Keep every job application, interview, and offer organized in one
          simple board.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <Button
          nativeButton={false}
          render={<Link href="/applications" />}
        >
          Go to applications
          <ArrowRight />
        </Button>
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href="/login" />}
        >
          Sign in
        </Button>
      </div>
    </main>
  );
}
