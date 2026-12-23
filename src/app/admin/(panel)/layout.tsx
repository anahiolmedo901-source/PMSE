import { LangSwitch } from "@/components/admin/LangSwitch";
import { Sidebar, type NavItem } from "@/components/admin/Sidebar";
import { PanelRefresh } from "@/components/admin/PanelRefresh";
import { Toaster } from "@/components/admin/Toaster";
import { CATALOG_ROLES, QUOTE_ROLES, requireRole } from "@/lib/admin/auth";
import { countNewQuotes } from "@/lib/admin/datos";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";

export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  const user = await requireRole();
  const lang = await getAdminLang();
  const t = getAdminDictionary(lang);

  const canCatalog = CATALOG_ROLES.includes(user.role);
  const canQuotes = QUOTE_ROLES.includes(user.role);

  const newQuotes = canQuotes ? await countNewQuotes() : 0;

  const items: NavItem[] = [
    { href: "/admin", label: t.nav.dash },
    ...(canCatalog
      ? [
          { href: "/admin/productos", label: t.nav.prod },
          { href: "/admin/carrusel", label: t.nav.car },
          { href: "/admin/secciones", label: t.nav.sec },
        ]
      : []),
    ...(canQuotes
      ? [
          { href: "/admin/cotizaciones", label: t.nav.quotes, badge: newQuotes },
          { href: "/admin/correo", label: t.nav.mail },
        ]
      : []),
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
        t={{ menu: t.nav.menu, open: t.nav.open, close: t.nav.close, logout: t.nav.logout, site: t.nav.site, account: t.nav.account }}
      />
      <main className="flex min-w-0 flex-1 flex-col gap-gutter-lg p-gutter-sm md:p-gutter-xl">
        <div className="flex h-11 items-center justify-end rounded border border-outline-variant bg-surface px-gutter-sm md:h-14 md:justify-between md:px-gutter-md">
          <span className="hidden font-body text-label-sm uppercase text-on-surface-variant md:inline">PMSE · Admin</span>
          <LangSwitch lang={lang} label={t.nav.lang} />
        </div>
        {children}
      </main>
      <Toaster closeLabel={t.nav.close} />
      <PanelRefresh />
    </div>
  );
}
