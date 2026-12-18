import type { Metadata } from "next";
import { cookies } from "next/headers";
import { PasswordForm } from "@/components/admin/PasswordForm";
import { Card, PageHeader } from "@/components/admin/ui";
import { requireRole, SESSION_COOKIE } from "@/lib/admin/auth";
import { passwordChangeCheck } from "@/lib/admin/datos";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";

export const metadata: Metadata = { title: "Mi cuenta" };

export default async function AccountPage() {
  const user = await requireRole();
  const t = getAdminDictionary(await getAdminLang());
  const { needsCurrent } = await passwordChangeCheck((await cookies()).get(SESSION_COOKIE)?.value ?? "", user.id);

  return (
    <section className="flex flex-col gap-gutter-md">
      <PageHeader title={t.account.title} />
      <Card className="flex flex-col gap-gutter-md">
        <p className="font-body text-body-md">
          <span className="font-mono text-mono-md">{user.email}</span>
          <span className="text-on-surface-variant"> · {t.roles[user.role]}</span>
        </p>
        <p className="font-body text-body-md text-on-surface-variant">{needsCurrent ? t.account.change : t.account.setFirst}</p>
        <PasswordForm
          email={user.email}
          needsCurrent={needsCurrent}
          t={{ current: t.account.current, newPass: t.account.newPass, confirm: t.account.confirm, help: t.account.help, save: t.common.save, saving: t.common.saving }}
        />
      </Card>
    </section>
  );
}
