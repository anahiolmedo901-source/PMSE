import { z } from "zod";

export const clientTypes = ["municipality", "contractor", "plumber", "homeowner"] as const;

const text = (max: number) => z.string().trim().max(max);

export const quoteRequestSchema = z.object({
  name: text(120).min(2),
  company: text(160).min(2),
  clientType: z.enum(clientTypes),
  phone: text(30).regex(/^[0-9+()\-.\s]{7,30}$/),
  email: z.email().max(200),
  notes: text(2000).optional().default(""),
  items: z
    .array(
      z.object({
        slug: text(120).min(1),
        qty: z.number().int().min(1).max(99),
      }),
    )
    .max(50),
  locale: z.enum(["es", "en"]),
});

export type QuoteRequest = z.infer<typeof quoteRequestSchema>;

export const contactMessageSchema = z.object({
  name: text(120).min(2),
  email: z.email().max(200),
  message: text(2000).min(5),
});

export type ContactMessage = z.infer<typeof contactMessageSchema>;
