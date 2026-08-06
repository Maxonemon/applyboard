import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireSession } from "@/lib/session";
import ApplicationForm from "../application-form";
import { createApplication } from "../actions";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function NewApplicationPage() {
  await requireSession();

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4 p-6">
      <Link
        href="/applications"
        className="inline-flex w-fit items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" />
        Back to applications
      </Link>
      <Card>
        <CardHeader>
          <CardTitle>New application</CardTitle>
        </CardHeader>
        <CardContent>
          <ApplicationForm action={createApplication} />
        </CardContent>
      </Card>
    </div>
  );
}
