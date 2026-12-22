import type { Metadata } from "next";
import { InviteForm, UserRoleForm } from "@/components/admin/UsuariosForm";
import { Badge, Card, PageHeader, formatDate } from "@/components/admin/ui";
import { ADMIN_ROLES, requireRole } from "@/lib/admin/auth";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";
import { listUsers } from "@/lib/admin/datos";

export const metadata: Metadata = { title: "Usuarios" };

export default async function UsersPage() {
  const me = await requireRole(ADMIN_ROLES);
  const lang = await getAdminLang();
  const t = getAdminDictionary(lang);
  const users = await listUsers();
  const roleOptions = [
    { value: "admin", label: t.roles.admin },
    { value: "manager", label: t.roles.manager },
  ];

  return (
    <section className="flex flex-col gap-gutter-md">
      <PageHeader title={t.users.title} />
      <p className="max-w-3xl font-body text-body-md text-on-surface-variant">{t.users.help}</p>

      <Card className="flex flex-col gap-gutter-sm lg:p-gutter-lg">
        <h2 className="font-display text-title-lg uppercase">{t.users.inviteTitle}</h2>
        <InviteForm
          roles={roleOptions}
          t={{
            email: t.users.email,
            role: t.users.role,
            invite: t.users.invite,
            inviting: t.users.inviting,
            copy: t.users.copy,
            copied: t.users.copied,
            linkLabel: t.users.linkLabel,
          }}
        />
      </Card>

      {/* En celular cada persona es una tarjeta; desde md, tabla. */}
      <Card className="relative p-0 md:overflow-x-auto">
        <table className="block w-full text-left font-body text-body-md md:table md:min-w-[640px]">
          <caption className="sr-only">{t.users.title}</caption>
          <thead className="hidden border-b border-outline-variant bg-surface-container font-body text-label-sm uppercase text-on-surface-variant md:table-header-group">
            <tr>
              <th scope="col" className="px-4 py-3">{t.users.colUser}</th>
              <th scope="col" className="px-4 py-3">{t.users.colLast}</th>
              <th scope="col" className="px-4 py-3">{t.users.colRole}</th>
            </tr>
          </thead>
          <tbody className="block divide-y divide-outline-variant md:table-row-group">
            {users.length === 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-6 text-on-surface-variant">{t.users.empty}</td>
              </tr>
            )}
            {users.map((u) => (
              <tr key={u.id} className={`flex flex-col gap-1 py-2 md:table-row md:py-0 ${u.role ? "" : "text-on-surface-variant"}`}>
                <td className="block px-4 py-1 md:table-cell md:py-3">
                  <span className="block font-mono text-mono-md">{u.email}</span>
                  {u.name && <span className="block text-label-sm text-on-surface-variant">{u.name}</span>}
                </td>
                <td className="block whitespace-nowrap px-4 py-1 text-label-sm md:table-cell md:py-3">
                  <span className="text-on-surface-variant md:hidden">{t.users.colLast}: </span>
                  {u.lastSignIn ? formatDate(u.lastSignIn, lang) : t.users.never}
                </td>
                <td className="block px-4 py-1 md:table-cell md:py-3">
                  {u.id === me.id ? (
                    <span className="flex items-center gap-2">
                      <Badge tone="ok">{t.roles[me.role]}</Badge>
                      <span className="text-label-sm text-on-surface-variant">{t.users.you}</span>
                    </span>
                  ) : (
                    <UserRoleForm
                      id={u.id}
                      email={u.email}
                      role={u.role}
                      roles={roleOptions}
                      t={{
                        role: t.users.role,
                        noAccess: t.users.noAccess,
                        change: t.users.change,
                        remove: t.users.remove,
                        removeConfirm: t.users.removeConfirm,
                        cancel: t.common.cancel,
                        confirm: t.common.confirm,
                      }}
                    />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </section>
  );
}
