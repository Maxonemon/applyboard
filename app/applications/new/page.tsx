import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireSession } from "@/lib/session";
import NewApplicationForm from "./form";
import Link from "next/link";

export default async function NewApplicationPage() {
  await requireSession();

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-4 p-6">
      <Link
        href="/applications"
        className="self-start text-sm text-muted-foreground hover:text-foreground"
      >
        ← Back to applications
      </Link>
      <Card>
        <CardHeader>
          <CardTitle>New application</CardTitle>
        </CardHeader>
        <CardContent>
          <NewApplicationForm />
        </CardContent>
      </Card>
    </main>
  );
}
