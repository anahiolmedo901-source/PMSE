"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { signOut } from "@/app/admin/acciones/sesion";

export interface NavItem {
  href: string;
  label: string;
  badge?: number;
}

interface SidebarProps {
  items: NavItem[];
  userLabel: string;
  t: { menu: string; open: string; close: string; logout: string; site: string; account: string };
}

/*
 * Menú del panel.
 * - Celular y tableta vertical: barra con el logo, la sección actual y un botón que abre
 *   todas las secciones en cuadrícula (antes era una franja que escondía la mitad).
 * - Computadora: columna fija a la izquierda; si la pantalla es baja, la lista se desplaza.
 */
export function Sidebar({ items, userLabel, t }: SidebarProps) {
  const pathname = usePathname();
  // El menú del celular queda abierto solo en la página donde se abrió: al navegar se cierra.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;
  const setOpen = (v: boolean | ((prev: boolean) => boolean)) => {
    const next = typeof v === "function" ? v(open) : v;
    setOpenAt(next ? pathname : null);
  };
  const menuId = useId();
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  const current = items.find((i) => isActive(i.href));
  const pending = items.reduce((n, i) => n + (i.badge ?? 0), 0);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenAt(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const link = (item: NavItem, mobile: boolean) => {
    const active = isActive(item.href);
    return (
      <Link
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={`flex items-center justify-between gap-2 rounded px-3 ${mobile ? "min-h-12 py-2" : "py-2.5"} ${
          active ? "bg-primary text-on-primary" : "text-on-carbony/85 hover:bg-carbony hover:text-on-carbony"
        }`}
      >
        <span className="truncate">{item.label}</span>
        {item.badge ? <span className="shrink-0 rounded bg-secondary px-2 py-0.5 text-label-sm tabular-nums text-on-secondary">{item.badge}</span> : null}
      </Link>
    );
  };

  const account = (
    <div className="flex flex-wrap items-center gap-x-gutter-md gap-y-2 border-t border-graphite pt-gutter-sm md:flex-col md:items-start">
      <span className="w-full font-mono text-label-sm uppercase text-on-carbony/75">{userLabel}</span>
      <Link href="/admin/cuenta" className="py-1 font-body text-label-sm uppercase text-ash hover:text-on-carbony">{t.account}</Link>
      <Link href="/es" target="_blank" className="py-1 font-body text-label-sm uppercase text-ash hover:text-on-carbony">{t.site} ↗</Link>
      <form action={signOut}>
        <button type="submit" className="py-1 font-body text-label-sm uppercase text-ash hover:text-on-carbony">{t.logout}</button>
      </form>
    </div>
  );

  return (
    <aside className="sticky top-0 z-40 shrink-0 border-b-2 border-primary bg-pure-black text-on-carbony md:h-screen md:w-60 md:border-b-0 md:border-r-2 lg:w-64">
      {/* Celular y tableta vertical */}
      <div className="flex items-center gap-gutter-sm px-gutter-sm py-2 md:hidden">
        <Link href="/admin" className="flex shrink-0 items-center rounded bg-surface px-2 py-1">
          <Image src="/brand/pmse-logo.png" alt="PMSE" width={127} height={48} className="h-7 w-auto" />
        </Link>
        <span className="min-w-0 flex-1 truncate font-body text-label-lg uppercase tracking-wider">{current?.label}</span>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((v) => !v)}
          className="relative flex min-h-11 items-center gap-2 rounded border border-graphite px-3 font-body text-label-sm uppercase hover:border-on-carbony"
        >
          <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
            <path d={open ? "M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" : "M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"} />
          </svg>
          {open ? t.close : t.open}
          {!open && pending > 0 && <span className="absolute -right-1.5 -top-1.5 size-3 rounded-full bg-secondary" aria-hidden="true" />}
        </button>
      </div>
      {open && (
        <div id={menuId} className="flex max-h-[calc(100dvh-4rem)] flex-col gap-gutter-sm overflow-y-auto border-t border-graphite px-gutter-sm pb-gutter-sm pt-gutter-sm md:hidden">
          <nav aria-label={t.menu}>
            <ul className="grid grid-cols-2 gap-1.5 font-body text-label-lg uppercase tracking-wider">
              {items.map((item) => (
                <li key={item.href}>{link(item, true)}</li>
              ))}
            </ul>
          </nav>
          {account}
        </div>
      )}

      {/* Computadora y tableta horizontal */}
      <div className="hidden h-full flex-col gap-gutter-md p-gutter-md md:flex">
        <Link href="/admin" className="flex shrink-0 items-center justify-center rounded bg-surface p-2">
          <Image src="/brand/pmse-logo.png" alt="PMSE" width={127} height={48} className="h-9 w-auto" />
        </Link>
        <nav aria-label={t.menu} className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1">
          <ul className="flex flex-col gap-1 font-body text-label-lg uppercase tracking-wider">
            {items.map((item) => (
              <li key={item.href}>{link(item, false)}</li>
            ))}
          </ul>
        </nav>
        <div className="shrink-0">{account}</div>
      </div>
    </aside>
  );
}
