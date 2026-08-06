"use client";

import { useActionState } from "react";
import { FormState } from "./actions";
import { Label } from "@/components/ui/label";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { STATUSES, Status } from "@/lib/schema";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";

const initial: FormState = {};

const STATUS_LABELS: Record<Status, string> = {
  WISHLIST: "Wishlist",
  APPLIED: "Applied",
  INTERVIEW: "Interview",
  OFFER: "Offer",
  REJECTED: "Rejected",
};

export type ApplicationFormValues = {
  company: string;
  role: string;
  status: Status;
  notes: string | null;
};

export default function ApplicationForm({
  action,
  defaultValues,
  submitLabel = "Add application",
  pendingLabel = "Saving…",
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  defaultValues?: ApplicationFormValues;
  submitLabel?: string;
  pendingLabel?: string;
}) {
  const [state, formAction, pending] = useActionState(action, initial);

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="company">Company</Label>
        <Input
          id="company"
          name="company"
          placeholder="Acme Inc."
          defaultValue={defaultValues?.company}
        />
        {state.errors?.company && (
          <p className="text-sm text-destructive">{state.errors.company[0]}</p>
        )}
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="role">Role</Label>
        <Input
          id="role"
          name="role"
          placeholder="Software Engineer"
          defaultValue={defaultValues?.role}
        />
        {state.errors?.role && (
          <p className="text-sm text-destructive">{state.errors.role[0]}</p>
        )}
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="status">Status</Label>
        <Select
          name="status"
          defaultValue={defaultValues?.status ?? "APPLIED"}
        >
          <SelectTrigger id="status" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {STATUS_LABELS[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          name="notes"
          placeholder="Referral, interview prep, follow-ups…"
          defaultValue={defaultValues?.notes ?? undefined}
        />
      </div>

      <Button type="submit" disabled={pending} className="mt-1">
        {pending ? pendingLabel : submitLabel}
      </Button>
      {state.message && (
        <p className="text-sm text-destructive">{state.message}</p>
      )}
    </form>
  );
}
