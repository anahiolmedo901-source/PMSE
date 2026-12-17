import type { Metadata } from "next";
import { PasswordForm } from "@/components/admin/PasswordForm";
import { Card, PageHeader } from "@/components/admin/ui";
import { requireRole } from "@/lib/admin/auth";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";

export const metadata: Metadata = { title: "Mi cuenta" };

export default async function AccountPage() {
  const user = await requireRole();
  const t = getAdminDictionary(await getAdminLang());

  return (
    <section className="flex flex-col gap-gutter-md">
      <PageHeader title={t.account.title} />
      <Card className="flex flex-col gap-gutter-md">
        <p className="font-body text-body-md">
          <span className="font-mono text-mono-md">{user.email}</span>
          <span className="text-on-surface-variant"> · {t.roles[user.role]}</span>
        </p>
        <p className="font-body text-body-md text-on-surface-variant">{t.account.setFirst}</p>
        <PasswordForm
          email={user.email}
          t={{ newPass: t.account.newPass, confirm: t.account.confirm, help: t.account.help, save: t.common.save, saving: t.common.saving }}
        />
      </Card>
    </section>
  );
}
