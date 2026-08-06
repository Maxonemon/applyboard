"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ApplicationSchema, Status } from "@/lib/schema";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type FormState = {
  // ← 2
  errors?: Record<string, string[]>;
  message?: string;
};

export async function createApplication(_prev: FormState, FormData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return { message: "require authentification" };

  const parsed = ApplicationSchema.safeParse({
    company: FormData.get("company"),
    role: FormData.get("role"),
    status: FormData.get("status"),
    notes: FormData.get("notes"),
  });
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  await prisma.application.create({
    data: { ...parsed.data, userId: session.user.id },
  });

  revalidatePath("/applications");
  redirect("/applications");
}

export async function deleteApplication(id: number) {
  const session = await auth();
  if (!session?.user?.id) return { message: "require authentification" };

  await prisma.application.deleteMany({
    where: { id, userId: session.user.id },
  });

  revalidatePath("/applications");
}

export async function updateApplication(
  id: number,
  _prev: FormState,
  FormData: FormData,
): Promise<FormState> {
  const session = await auth();
  if (!session?.user?.id) return { message: "require authentification" };

  const parsed = ApplicationSchema.safeParse({
    company: FormData.get("company"),
    role: FormData.get("role"),
    status: FormData.get("status"),
    notes: FormData.get("notes"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const res = await prisma.application.updateMany({
    where: { id, userId: session.user.id },
    data: parsed.data,
  });
  if (res.count === 0) return { message: "Not Found" };

  revalidatePath("/applications");
  redirect("/applications");
}
export async function moveApplication(
  id: number,
  status: Status,
  order: number,
) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Not authenticated");

  const res = await prisma.application.updateMany({
    where: { id, userId: session.user.id },
    data: { status, order },
  });
  if (res.count === 0) throw new Error("Not found or not yours");

  revalidatePath("/board");
  revalidatePath("/applications");
}
