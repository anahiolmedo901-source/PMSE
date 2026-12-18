import type { Metadata } from "next";
import { AjustesForm } from "@/components/admin/AjustesForm";
import { Badge, Card, PageHeader } from "@/components/admin/ui";
import { ADMIN_ROLES, requireRole } from "@/lib/admin/auth";
import { getNotifyEmailsSetting } from "@/lib/admin/datos";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";
import { getEmailFrom, getEmailMethod } from "@/lib/email/enviar";
import { isTurnstileConfigured } from "@/lib/turnstile";

export const metadata: Metadata = { title: "Ajustes" };

export default async function SettingsPage() {
  await requireRole(ADMIN_ROLES);
  const t = getAdminDictionary(await getAdminLang());
  const emails = await getNotifyEmailsSetting();

  const method = getEmailMethod();
  const from = getEmailFrom();
  const sandbox = method === "resend" && from.includes("@resend.dev");
  const turnstileReady = isTurnstileConfigured() && Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
  const status = (ok: boolean) => <Badge tone={ok ? "ok" : "warn"}>{ok ? t.settings.on : t.settings.off}</Badge>;

  return (
    <section className="flex flex-col gap-gutter-md">
      <PageHeader title={t.settings.title} />

      <Card className="flex flex-col gap-gutter-sm lg:p-gutter-lg">
        <h2 className="font-display text-title-lg uppercase">{t.settings.notifyTitle}</h2>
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
            <dd className="flex items-center gap-2">
              {method && <span className="font-mono text-mono-md">{method === "smtp" ? "SMTP" : "Resend"}</span>}
              {status(method !== null)}
            </dd>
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
