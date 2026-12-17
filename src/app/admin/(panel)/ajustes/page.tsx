import type { Metadata } from "next";
import { AjustesForm } from "@/components/admin/AjustesForm";
import { Badge, Card, PageHeader } from "@/components/admin/ui";
import { requireRole } from "@/lib/admin/auth";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";
import { isEmailConfigured } from "@/lib/email/enviar";
import { createSessionClient } from "@/lib/supabase/session";
import { isTurnstileConfigured } from "@/lib/turnstile";

export const metadata: Metadata = { title: "Ajustes" };

export default async function SettingsPage() {
  await requireRole(["admin"]);
  const t = getAdminDictionary(await getAdminLang());
  const supabase = await createSessionClient();
  const { data } = await supabase.from("site_settings").select("notify_emails").maybeSingle();
  const emails = (data?.notify_emails as string[] | undefined) ?? [];

  const from = process.env.EMAIL_FROM || "PMSE <onboarding@resend.dev>";
  const sandbox = from.includes("@resend.dev");
  const turnstileReady = isTurnstileConfigured() && Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
  const status = (ok: boolean) => <Badge tone={ok ? "ok" : "warn"}>{ok ? t.settings.on : t.settings.off}</Badge>;

  return (
    <section className="flex flex-col gap-gutter-md">
      <PageHeader title={t.settings.title} />

      <Card className="flex flex-col gap-gutter-sm lg:p-gutter-lg">
        <h2 className="font-display text-title-lg uppercase">{t.settings.notifyTitle}</h2>
        {emails.length === 0 && (
          <p role="alert" className="rounded border border-warning bg-warning-container p-3 font-body text-body-md text-on-warning-container">
            {t.settings.notifyEmpty}
          </p>
        )}
        <AjustesForm
          emails={emails}
          t={{
            notifyTitle: t.settings.notifyTitle,
            notifyHelp: t.settings.notifyHelp,
            save: t.common.save,
            saving: t.common.saving,
            testBtn: t.settings.testBtn,
            testSending: t.settings.testSending,
          }}
        />
      </Card>

      <Card className="flex flex-col gap-gutter-sm lg:p-gutter-lg">
        <h2 className="font-display text-title-lg uppercase">{t.settings.services}</h2>
        <dl className="divide-y divide-outline-variant font-body text-body-md">
          <div className="flex flex-wrap items-center justify-between gap-2 py-2">
            <dt>{t.settings.resend}</dt>
            <dd>{status(isEmailConfigured())}</dd>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 py-2">
            <dt>{t.settings.from}</dt>
            <dd className="font-mono text-mono-md">{from}</dd>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 py-2">
            <dt>{t.settings.turnstile}</dt>
            <dd>{status(turnstileReady)}</dd>
          </div>
        </dl>
        {sandbox && <p className="font-body text-body-md text-on-surface-variant">{t.settings.sandboxNote}</p>}
        <p className="font-body text-label-sm text-on-surface-variant">{t.settings.servicesHelp}</p>
      </Card>
    </section>
  );
}
