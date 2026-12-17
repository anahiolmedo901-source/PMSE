"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { QUOTE_STATUSES } from "@/components/admin/ui";
import { QUOTE_ROLES, guardAction, type ActionResult } from "@/lib/admin/auth";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";

const quoteUpdate = z.object({
  id: z.uuid(),
  status: z.enum(QUOTE_STATUSES),
  internal_notes: z
    .string()
    .trim()
    .max(4000)
    .transform((s) => (s === "" ? null : s)),
});

/** Cambia el estado y las notas internas de una cotización. */
export async function updateQuote(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const t = getAdminDictionary(await getAdminLang());
  const ctx = await guardAction(QUOTE_ROLES);
  if (!ctx) return { ok: false, error: t.common.noPermission };

  const parsed = quoteUpdate.safeParse({
    id: form.get("id"),
    status: form.get("status"),
    internal_notes: String(form.get("internal_notes") ?? ""),
  });
  if (!parsed.success) return { ok: false, error: t.common.error };

  const { id, ...changes } = parsed.data;
  const { error } = await ctx.supabase.from("quote_requests").update(changes).eq("id", id);
  if (error) return { ok: false, error: t.common.error };
  refresh();
  return { ok: true, message: t.common.saved };
}
