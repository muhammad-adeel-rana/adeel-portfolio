import { z } from "zod";
const line = z
  .string()
  .trim()
  .min(2)
  .max(120)
  .regex(/^[^\r\n]+$/);
const email = z.string().trim().pipe(z.email().max(254));
const website = z.literal("").optional();
export const resumeRequest = z.object({ email, website }).strict();
export const contact = z
  .object({
    name: line,
    email,
    subject: line,
    message: z.string().trim().min(10).max(3000),
    website,
  })
  .strict();
export const chat = z
  .object({
    question: z.string().trim().min(1).max(500),
    history: z.array(z.string().max(500)).max(4).default([]),
  })
  .strict();
