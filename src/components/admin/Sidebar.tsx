"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/admin/acciones/sesion";

export interface NavItem {
  href: string;
  label: string;
  badge?: number;
}

interface SidebarProps {
  items: NavItem[];
  userLabel: string;
  t: { menu: string; logout: string; site: string; account: string };
}

export function Sidebar({ items, userLabel, t }: SidebarProps) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  return (
    <aside className="flex shrink-0 flex-col gap-gutter-md border-b-2 border-primary bg-pure-black p-gutter-sm text-on-carbony md:sticky md:top-0 md:h-screen md:w-64 md:justify-between md:border-b-0 md:border-r-2 md:p-gutter-md">
      <div className="flex flex-col gap-gutter-sm md:gap-gutter-lg">
        <Link href="/admin" className="flex items-center justify-center rounded bg-surface p-2">
          <Image src="/brand/pmse-logo.png" alt="PMSE" width={2400} height={907} className="h-9 w-auto" />
        </Link>
        <nav aria-label={t.menu} className="-mx-1 overflow-x-auto md:mx-0 md:overflow-visible">
          <ul className="flex gap-1 px-1 font-body text-label-lg uppercase tracking-wider md:flex-col md:px-0">
            {items.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.href} className="shrink-0">
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center justify-between gap-3 rounded px-3 py-2.5 ${active ? "bg-primary text-on-primary" : "text-on-carbony/80 hover:bg-carbony"}`}
                  >
                    {item.label}
                    {item.badge ? (
                      <span className="rounded bg-secondary px-2 py-0.5 text-label-sm tabular-nums text-on-secondary">{item.badge}</span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
      <div className="flex flex-wrap items-center gap-x-gutter-md gap-y-2 border-t border-graphite pt-gutter-sm md:flex-col md:items-start">
        <span className="font-mono text-label-sm uppercase text-on-carbony/75">{userLabel}</span>
        <Link href="/admin/cuenta" className="font-body text-label-sm uppercase text-ash hover:text-on-carbony">{t.account}</Link>
        <Link href="/es" target="_blank" className="font-body text-label-sm uppercase text-ash hover:text-on-carbony">{t.site} ↗</Link>
        <form action={signOut}>
          <button type="submit" className="font-body text-label-sm uppercase text-ash hover:text-on-carbony">{t.logout}</button>
        </form>
      </div>
    </aside>
  );
}
