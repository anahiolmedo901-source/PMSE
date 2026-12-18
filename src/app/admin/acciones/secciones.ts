"use server";

import { updateTag } from "next/cache";
import { CATALOG_ROLES, guardAction, type ActionResult } from "@/lib/admin/auth";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";
import { CATALOG_TAG, HOME_SECTIONS } from "@/lib/catalog";

export async function setSectionVisible(key: string, visible: boolean): Promise<ActionResult> {
  const t = getAdminDictionary(await getAdminLang());
  const ctx = await guardAction(CATALOG_ROLES);
  if (!ctx) return { ok: false, error: t.common.noPermission };
  if (!(HOME_SECTIONS as readonly string[]).includes(key) || typeof visible !== "boolean") return { ok: false, error: t.common.error };

  const { error } = await ctx.supabase.from("page_sections").update({ is_visible: visible }).eq("key", key);
  if (error) return { ok: false, error: t.common.error };
  updateTag(CATALOG_TAG);
  return { ok: true };
}
