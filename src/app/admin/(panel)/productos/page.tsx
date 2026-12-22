import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { restoreProduct } from "@/app/admin/acciones/productos";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { DeleteForeverForm } from "@/components/admin/DeleteForeverForm";
import { Notice } from "@/components/admin/Notice";
import { ProductFilters } from "@/components/admin/ProductFilters";
import { Badge, ButtonLink, Card, PageHeader, ghostButton } from "@/components/admin/ui";
import { CATALOG_ROLES, requireRole } from "@/lib/admin/auth";
import {
  PRODUCT_SORTS,
  countProductsAdmin,
  listCategoriesAdmin,
  listProductsAdmin,
  type ProductListRow,
  type ProductSort,
} from "@/lib/admin/datos";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";
import { storageUrl } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "Productos" };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function ProductsPage({ searchParams }: PageProps<"/admin/productos">) {
  await requireRole(CATALOG_ROLES);
  const lang = await getAdminLang();
  const t = getAdminDictionary(lang);
  const sp = await searchParams;

  const archived = one(sp.vista) === "archivados";
  const q = one(sp.q).trim().slice(0, 80);
  const cat = /^[a-z0-9-]{1,60}$/.test(one(sp.cat)) ? one(sp.cat) : "";
  const estado = one(sp.estado) === "published" || one(sp.estado) === "draft" ? (one(sp.estado) as "published" | "draft") : undefined;
  const orden: ProductSort = (PRODUCT_SORTS as readonly string[]).includes(one(sp.orden)) ? (one(sp.orden) as ProductSort) : "categoria";
  const deletedNotice = one(sp.eliminado) === "1";

  const [products, categories, counts] = await Promise.all([
    listProductsAdmin({ archived, q, category: cat, status: estado, sort: orden }),
    listCategoriesAdmin(),
    countProductsAdmin(),
  ]);
  const catName = new Map(categories.map((c) => [c.id, (lang === "en" && c.name_en) || c.name_es]));
  const statusTone = { published: "ok", draft: "warn", archived: "muted" } as const;
  const name = (p: ProductListRow) => (lang === "en" && p.name_en) || p.name_es;
  const filtered = Boolean(q || cat || estado);

  // Con «Por categoría» la lista va en bloques, cada uno con el nombre de su categoría.
  const groups: { id: string; items: ProductListRow[] }[] = [];
  if (orden === "categoria") {
    for (const p of products) {
      const last = groups[groups.length - 1];
      if (last?.id === p.category_id) last.items.push(p);
      else groups.push({ id: p.category_id, items: [p] });
    }
  } else groups.push({ id: "", items: products });

  /** Recuadro con la foto principal; sin foto, un recuadro con el aviso. */
  const thumb = (p: ProductListRow, size: "sm" | "md") => {
    const url = storageUrl(p.image_path);
    const box = size === "sm" ? "size-14" : "size-20";
    return (
      <span className={`relative block ${box} shrink-0 overflow-hidden rounded border border-outline-variant bg-surface-container`}>
        {url ? (
          <Image src={url} alt="" fill sizes={size === "sm" ? "56px" : "80px"} className="object-cover" />
        ) : (
          <span className="flex h-full items-center justify-center p-1 text-center font-body text-[10px] uppercase leading-tight text-on-surface-variant">
            {t.prod.noPhoto}
          </span>
        )}
      </span>
    );
  };

  const tabClass = (active: boolean) =>
    `inline-flex items-center gap-2 border-b-2 px-3 py-2 font-body text-label-sm uppercase ${
      active ? "border-primary text-primary" : "border-transparent text-on-surface-variant hover:text-on-surface"
    }`;

  const actions = (p: ProductListRow) =>
    archived ? (
      <div className="flex flex-wrap items-center gap-x-gutter-md gap-y-2">
        <form action={restoreProduct.bind(null, p.id)}>
          <ConfirmButton title={t.prod.restoreTitle} message={t.prod.restoreConfirm} confirmLabel={t.prod.restoreBtn} cancelLabel={t.common.cancel} tone="primary" className={ghostButton}>{t.prod.restore}</ConfirmButton>
        </form>
        <DeleteForeverForm
          id={p.id}
          sku={p.sku}
          t={{ deleteForever: t.prod.deleteForever, deleteForeverHelp: t.prod.deleteForeverHelp, deleteForeverBtn: t.prod.deleteForeverBtn, cancel: t.common.cancel }}
        />
      </div>
    ) : (
      <Link href={`/admin/productos/${p.id}`} className={ghostButton} aria-label={`${t.common.edit}: ${name(p)}`}>
        {t.common.edit}
      </Link>
    );

  return (
    <section className="flex flex-col gap-gutter-md">
      <PageHeader title={t.prod.title} action={<ButtonLink href="/admin/productos/nuevo">{t.prod.newBtn}</ButtonLink>} />

      <nav aria-label={t.prod.title} className="flex gap-2 border-b border-outline-variant">
        <Link href="/admin/productos" aria-current={!archived ? "page" : undefined} className={tabClass(!archived)}>
          {t.prod.tabActive} <span className="font-mono">{counts.active}</span>
        </Link>
        <Link href="/admin/productos?vista=archivados" aria-current={archived ? "page" : undefined} className={tabClass(archived)}>
          {t.prod.tabArchived} <span className="font-mono">{counts.archived}</span>
        </Link>
      </nav>

      {archived && <p className="font-body text-body-md text-on-surface-variant">{t.prod.archivedHint}</p>}
      {deletedNotice && (
        <Notice tone="ok">{t.prod.deleted}</Notice>
      )}

      <Card>
        <ProductFilters
          archived={archived}
          values={{ q, cat, estado: estado ?? "", orden }}
          categories={categories.map((c) => ({ id: c.id, name: (lang === "en" && c.name_en) || c.name_es }))}
          sorts={t.prod.sorts}
          t={{
            search: t.prod.search,
            searchPlaceholder: t.prod.searchPlaceholder,
            category: t.prod.category,
            allCategories: t.prod.allCategories,
            status: t.prod.status,
            allStatuses: t.prod.allStatuses,
            sortLabel: t.prod.sortLabel,
            clear: t.prod.clear,
            statuses: { published: t.statuses.published, draft: t.statuses.draft },
          }}
        />
      </Card>

      <p className="font-body text-label-sm uppercase text-on-surface-variant" aria-live="polite">
        {t.prod.results.replace("{n}", String(products.length))}
      </p>

      {products.length === 0 ? (
        <Card>
          <p className="font-body text-body-md text-on-surface-variant">
            {filtered ? t.prod.noResults : archived ? t.prod.archivedEmpty : t.common.empty}
          </p>
        </Card>
      ) : (
        groups.map((g) => (
          <div key={g.id || "todos"} className="flex flex-col gap-gutter-sm">
            {g.id && (
              <h2 className="font-display text-title-lg uppercase text-on-surface">
                {catName.get(g.id) ?? g.id} <span className="font-mono text-label-sm text-on-surface-variant">({g.items.length})</span>
              </h2>
            )}

            {/* Teléfono: tarjetas */}
            <ul className="flex flex-col gap-gutter-sm md:hidden">
              {g.items.map((p) => (
                <li key={p.id}>
                  <Card className="flex flex-col gap-2">
                    <div className="flex items-start gap-gutter-sm">
                      {thumb(p, "md")}
                      <div className="flex min-w-0 flex-1 items-start justify-between gap-2">
                        <Link href={`/admin/productos/${p.id}`} className="font-body text-body-md font-medium text-on-surface hover:text-primary hover:underline">
                          {name(p)}
                        </Link>
                        {p.featured && <span className="font-mono text-label-sm text-secondary-hover" aria-label="★">★</span>}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 font-body text-label-sm text-on-surface-variant">
                      <span className="font-mono">{p.sku}</span>
                      {!g.id && <span>· {catName.get(p.category_id) ?? p.category_id}</span>}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Badge tone={statusTone[p.status as keyof typeof statusTone] ?? "muted"}>{t.statuses[p.status as keyof typeof t.statuses]}</Badge>
                      {p.name_en && p.summary_en ? <Badge tone="ok">EN ✓</Badge> : <Badge tone="warn">{t.prod.missingEn}</Badge>}
                    </div>
                    {actions(p)}
                  </Card>
                </li>
              ))}
            </ul>

            {/* Pantallas medianas y grandes: tabla */}
            <Card className="relative hidden overflow-x-auto p-0 md:block">
              <table className="w-full text-left">
                <thead className="border-b border-outline-variant font-body text-label-sm uppercase text-on-surface-variant">
                  <tr>
                    <th scope="col" className="w-20 py-3 pl-gutter-md pr-0"><span className="sr-only">{t.prod.photo}</span></th>
                    <th scope="col" className="px-gutter-md py-3">{t.prod.colName}</th>
                    <th scope="col" className="px-3 py-3">{t.prod.colSku}</th>
                    {!g.id && <th scope="col" className="px-3 py-3">{t.prod.colCategory}</th>}
                    <th scope="col" className="px-3 py-3">{t.prod.colStatus}</th>
                    <th scope="col" className="px-3 py-3">{t.prod.colEn}</th>
                    <th scope="col" className="px-3 py-3 text-right"><span className="sr-only">{t.common.edit}</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant font-body text-body-md">
                  {g.items.map((p) => (
                    <tr key={p.id} className="hover:bg-surface-container-low">
                      <td className="py-2 pl-gutter-md pr-0">{thumb(p, "sm")}</td>
                      <td className="px-gutter-md py-3">
                        <Link href={`/admin/productos/${p.id}`} className="font-medium text-on-surface hover:text-primary hover:underline">
                          {name(p)}
                        </Link>
                        {p.featured && <span className="ml-2 font-mono text-label-sm text-secondary-hover">★</span>}
                      </td>
                      <td className="px-3 py-3 font-mono text-mono-md">{p.sku}</td>
                      {!g.id && <td className="px-3 py-3">{catName.get(p.category_id) ?? p.category_id}</td>}
                      <td className="px-3 py-3">
                        <Badge tone={statusTone[p.status as keyof typeof statusTone] ?? "muted"}>{t.statuses[p.status as keyof typeof t.statuses]}</Badge>
                      </td>
                      <td className="px-3 py-3">
                        {p.name_en && p.summary_en ? <Badge tone="ok">EN ✓</Badge> : <Badge tone="warn">{t.prod.missingEn}</Badge>}
                      </td>
                      <td className="px-3 py-3 text-right">
                        <div className="flex justify-end">{actions(p)}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </div>
        ))
      )}
    </section>
  );
}
