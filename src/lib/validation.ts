import { z } from "zod";

export const clientTypes = ["municipality", "contractor", "plumber", "homeowner"] as const;

const text = (max: number) => z.string().trim().max(max);
/** Token de Cloudflare Turnstile (se verifica en el servidor). */
const turnstileToken = z.string().max(2048).optional();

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
    .max(50)
    // Un equipo una sola vez (con su cantidad), no repetido en varias líneas.
    .refine((items) => new Set(items.map((i) => i.slug)).size === items.length),
  locale: z.enum(["es", "en"]),
  turnstileToken,
});

export type QuoteRequest = z.infer<typeof quoteRequestSchema>;

export const contactMessageSchema = z.object({
  name: text(120).min(2),
  email: z.email().max(200),
  message: text(2000).min(5),
  locale: z.enum(["es", "en"]).default("es"),
  turnstileToken,
});

export type ContactMessage = z.infer<typeof contactMessageSchema>;
