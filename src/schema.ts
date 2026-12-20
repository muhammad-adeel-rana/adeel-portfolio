import { z } from "zod";
const line = z
  .string()
  .trim()
  .min(2)
  .max(120)
  .regex(/^[^\r\n]+$/);
export const contact = z
  .object({
    name: line,
    email: z.email().max(254),
    subject: line,
    message: z.string().trim().min(10).max(3000),
    website: z.literal("").optional(),
  })
  .strict();
export const chat = z
  .object({
    question: z.string().trim().min(1).max(500),
    history: z.array(z.string().max(500)).max(4).default([]),
  })
  .strict();
