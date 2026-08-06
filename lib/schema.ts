import { z } from "zod";

export const STATUSES = [
  "WISHLIST",
  "APPLIED",
  "INTERVIEW",
  "OFFER",
  "REJECTED",
] as const;

export type Status = (typeof STATUSES)[number];

export const ApplicationSchema = z.object({
  company: z.string().trim().min(1, "Company is required").max(80),
  role: z.string().trim().min(1, "Role is required"),
  status: z.enum(STATUSES),
  notes: z.string().trim().optional(),
});

export type MessageInput = z.infer<typeof ApplicationSchema>;
