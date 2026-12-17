import { LangSwitch } from "@/components/admin/LangSwitch";
import { Sidebar, type NavItem } from "@/components/admin/Sidebar";
import { CATALOG_ROLES, QUOTE_ROLES, requireRole } from "@/lib/admin/auth";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";
import { createSessionClient } from "@/lib/supabase/session";

export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  const user = await requireRole();
  const lang = await getAdminLang();
  const t = getAdminDictionary(lang);

  const canCatalog = CATALOG_ROLES.includes(user.role);
  const canQuotes = QUOTE_ROLES.includes(user.role);

  let newQuotes = 0;
  if (canQuotes) {
    const supabase = await createSessionClient();
    const { count } = await supabase
      .from("quote_requests")
      .select("id", { count: "exact", head: true })
      .eq("status", "new");
    newQuotes = count ?? 0;
  }

  const items: NavItem[] = [
    { href: "/admin", label: t.nav.dash },
    ...(canCatalog
      ? [
          { href: "/admin/productos", label: t.nav.prod },
          { href: "/admin/carrusel", label: t.nav.car },
          { href: "/admin/secciones", label: t.nav.sec },
        ]
      : []),
    ...(canQuotes ? [{ href: "/admin/cotizaciones", label: t.nav.quotes, badge: newQuotes }] : []),
    ...(user.role === "admin"
      ? [
          { href: "/admin/usuarios", label: t.nav.users },
          { href: "/admin/ajustes", label: t.nav.settings },
        ]
      : []),
  ];

  return (
    <div lang={lang} className="flex min-h-screen w-full flex-col bg-surface-container-low md:flex-row">
      <Sidebar
        items={items}
        userLabel={`${user.name} · ${t.roles[user.role]}`}
        t={{ menu: t.nav.menu, logout: t.nav.logout, site: t.nav.site, account: t.nav.account }}
      />
      <main className="flex min-w-0 flex-1 flex-col gap-gutter-lg p-gutter-sm md:p-gutter-xl">
        <div className="flex h-14 items-center justify-between rounded border border-outline-variant bg-surface px-gutter-md">
          <span className="font-body text-label-sm uppercase text-on-surface-variant">PMSE · Admin</span>
          <LangSwitch lang={lang} label={t.nav.lang} />
        </div>
        {children}
      </main>
    </div>
  );
}
