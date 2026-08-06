import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import ApplicationForm from "../../application-form";
import { updateApplication } from "../../actions";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";

export default async function EditApplicationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireSession();
  const { id } = await params;
  const applicationId = Number(id);
  if (!Number.isInteger(applicationId)) notFound();

  const application = await prisma.application.findFirst({
    where: { id: applicationId, userId: session.user.id },
  });
  if (!application) notFound();

  const updateThisApplication = updateApplication.bind(null, application.id);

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
          <CardTitle>Edit application</CardTitle>
        </CardHeader>
        <CardContent>
          <ApplicationForm
            action={updateThisApplication}
            defaultValues={{
              company: application.company,
              role: application.role,
              status: application.status,
              notes: application.notes,
            }}
            submitLabel="Save changes"
            pendingLabel="Saving…"
          />
        </CardContent>
      </Card>
    </div>
  );
}
