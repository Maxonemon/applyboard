"use client";

import { useActionState } from "react";
import { createApplication, FormState } from "../actions";
import { Label } from "@/components/ui/label";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { STATUSES } from "@/lib/schema";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
const initial: FormState = {};

export default function NewApplicationForm() {
  const [state, action, pending] = useActionState(createApplication, initial);

  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="company">Company</Label>
        <Input id="company" name="company" placeholder="Company" />
        {state.errors?.company && (
          <p className="text-sm text-destructive">{state.errors.company[0]}</p>
        )}
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="company">Role</Label>
        <Input id="role" name="role" placeholder="Role" />
        {state.errors?.role && (
          <p className="text-sm text-destructive">{state.errors.role[0]}</p>
        )}
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="status">Status</Label>
        <Select name="status" defaultValue="APPLIED">
          <SelectTrigger id="status" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" name="notes" placeholder="Notes" />
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Add application"}
      </Button>
      {state.message && (
        <p className="text-sm text-destructive">{state.message}</p>
      )}
    </form>
  );
}
