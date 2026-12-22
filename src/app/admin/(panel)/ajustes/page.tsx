import type { Metadata } from "next";
import { AjustesForm } from "@/components/admin/AjustesForm";
import { Badge, Card, PageHeader } from "@/components/admin/ui";
import { ADMIN_ROLES, requireRole } from "@/lib/admin/auth";
import { getNotifyEmailsSetting } from "@/lib/admin/datos";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";
import { getEmailFrom, isEmailConfigured } from "@/lib/email/enviar";

export const metadata: Metadata = { title: "Ajustes" };

export default async function SettingsPage() {
  await requireRole(ADMIN_ROLES);
  const t = getAdminDictionary(await getAdminLang());
  const emails = await getNotifyEmailsSetting();

  const emailReady = isEmailConfigured();
  const from = getEmailFrom();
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
            <dd>{status(emailReady)}</dd>
          </div>
          {emailReady && (
            <div className="flex flex-wrap items-center justify-between gap-2 py-2">
              <dt>{t.settings.from}</dt>
              <dd className="break-all font-mono text-mono-md">{from}</dd>
            </div>
          )}
        </dl>
      </Card>
    </section>
  );
}
