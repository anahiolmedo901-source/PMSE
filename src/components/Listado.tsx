import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StripeDivider } from "@/components/Brand";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { JsonLd } from "@/components/JsonLd";
import { toCardData, type Category, type Product } from "@/data/catalog";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { listadosUi, textoCategoria, tituloMarca } from "@/i18n/listados";
import { localePath } from "@/i18n/rutas";
import { listCategories, listProducts } from "@/lib/catalog";
import { breadcrumbJsonLd } from "@/lib/datos-estructurados";
import { marcaDe } from "@/lib/marca";
import { pageCountOf } from "@/lib/paginacion";
import { alternatesFor, openGraphFor } from "@/lib/seo";

/*
 * Catálogo completo, por marca y por categoría. Los tres usan el mismo listado con filtros;
 * cambian los productos, el título y el texto. Cada página de 50 tiene su propia dirección
 * (/es/marcas/gorlitz/pagina/2) para que los buscadores lleguen a todos los productos.
 */
export type Vista = { tipo: "catalogo" } | { tipo: "marca"; id: string } | { tipo: "categoria"; id: string };

interface Datos {
  /** Dirección sin idioma, con nombres internos. */
  path: string;
  kicker: string;
  title: string;
  seoTitle: string;
  intro: string;
  description: string;
  products: Product[];
  allProducts: Product[];
  categories: Category[];
}

/** Datos de una vista, o null si la marca o la categoría no existe o no tiene productos. */
async function datosDe(vista: Vista, lang: Locale): Promise<Datos | null> {
  const t = getDictionary(lang);
  const ui = listadosUi[lang];
  const [categories, allProducts] = await Promise.all([listCategories(), listProducts()]);
  const base = { allProducts, categories };
  if (vista.tipo === "catalogo") {
    const { kicker, title, seoTitle, howTo, metaDescription } = t.catalog;
    return { ...base, path: "/catalogo", kicker, title, seoTitle, intro: howTo, description: metaDescription, products: allProducts };
  }
  if (vista.tipo === "marca") {
    const marca = t.brands.items.find((b) => b.id === vista.id);
    const products = allProducts.filter((p) => marcaDe(p, t.brands.items) === vista.id);
    if (!marca || products.length === 0) return null;
    const title = tituloMarca(marca.id, lang, marca.name);
    const intro = `${marca.desc} ${ui.brandNote}`;
    return { ...base, path: `/marcas/${marca.id}`, kicker: marca.name, title, seoTitle: title, intro, description: intro, products };
  }
  const category = categories.find((c) => c.id === vista.id);
  const products = allProducts.filter((p) => p.category === vista.id);
  if (!category || products.length === 0) return null;
  const title = category.name[lang];
  const intro = `${textoCategoria(category.id, lang)} ${ui.categoryNote}`.trim();
  return { ...base, path: `/categorias/${category.id}`, kicker: t.nav.catalog, title, seoTitle: `${title} ${ui.forSale}`, intro, description: intro, products };
}

const pagePath = (path: string, page: number) => (page > 1 ? `${path}/pagina/${page}` : path);

/** Página pedida en la dirección: 2 o más, y dentro de lo que hay. */
const isValidPage = (page: number, total: number) => Number.isInteger(page) && page >= 1 && page <= pageCountOf(total);

export async function listadoMetadata(vista: Vista, lang: Locale, page = 1): Promise<Metadata> {
  const d = await datosDe(vista, lang);
  if (!d || !isValidPage(page, d.products.length)) return {};
  const title = page > 1 ? `${d.seoTitle} · ${listadosUi[lang].page} ${page}` : d.seoTitle;
  const path = pagePath(d.path, page);
  return { title, description: d.description, alternates: alternatesFor(path, lang), openGraph: openGraphFor(lang, title, d.description, path) };
}

export async function Listado({ vista, lang, page = 1 }: { vista: Vista; lang: Locale; page?: number }) {
  const d = await datosDe(vista, lang);
  if (!d || !isValidPage(page, d.products.length)) notFound();
  const t = getDictionary(lang);
  const ui = listadosUi[lang];
  const own = vista.tipo !== "catalogo";

  const usedCategories = new Set(d.products.map((p) => p.category));
  const allCategories = new Set(d.allProducts.map((p) => p.category));
  const allBrands = new Set(d.allProducts.map((p) => marcaDe(p, t.brands.items)));
  const groups = [
    {
      title: ui.byCategory,
      links: d.categories.filter((c) => allCategories.has(c.id)).map((c) => ({ path: `/categorias/${c.id}`, name: c.name[lang] })),
    },
    { title: ui.byBrand, links: t.brands.items.filter((b) => allBrands.has(b.id)).map((b) => ({ path: `/marcas/${b.id}`, name: b.name })) },
  ];

  return (
    <main className="flex-1 bg-surface-container-low py-gutter-lg md:py-gutter-xl">
      {own && (
        <JsonLd
          data={breadcrumbJsonLd([
            { name: t.nav.home, path: localePath(lang, "") },
            { name: t.nav.catalog, path: localePath(lang, "/catalogo") },
            { name: d.title, path: localePath(lang, d.path) },
          ])}
        />
      )}
      <div className="mx-auto flex max-w-7xl flex-col gap-gutter-lg px-gutter-md md:px-page-margin">
        <div className="flex flex-col gap-gutter-xs border-b border-outline-variant pb-gutter-md">
          {own ? (
            <nav aria-label={ui.breadcrumb} className="flex flex-wrap items-center gap-2 font-body text-label-sm uppercase text-on-surface-variant">
              <Link href={localePath(lang, "/catalogo")} className="text-primary hover:underline">
                {t.nav.catalog}
              </Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{vista.tipo === "marca" ? d.kicker : d.title}</span>
            </nav>
          ) : (
            <span className="font-body text-label-sm uppercase text-primary">{d.kicker}</span>
          )}
          <h1 className="font-display text-headline-lg-mobile uppercase md:text-display-md">{d.title}</h1>
          <StripeDivider />
          <p className="mt-1 max-w-3xl font-body text-body-md text-on-surface-variant md:text-body-lg">{d.intro}</p>
        </div>
        <CatalogBrowser
          key={d.path}
          lang={lang}
          basePath={d.path}
          categories={vista.tipo === "categoria" ? [] : d.categories.filter((c) => usedCategories.has(c.id))}
          products={d.products.map((p) => ({ ...toCardData(p), brand: marcaDe(p, t.brands.items) }))}
          brands={vista.tipo === "marca" ? [] : t.brands.items.map(({ id, name }) => ({ id, name }))}
          t={{ catalog: t.catalog, condition: t.condition, product: t.product, quote: t.quote }}
        />
        <div className="grid gap-gutter-lg border-t border-outline-variant pt-gutter-lg md:grid-cols-2">
          {groups.map((g) => (
            <nav key={g.title} aria-label={g.title} className="flex flex-col gap-gutter-sm">
              <h2 className="font-display text-title-lg uppercase">{g.title}</h2>
              <ul className="flex flex-wrap gap-2">
                {g.links.map((l) => (
                  <li key={l.path}>
                    <Link
                      href={localePath(lang, l.path)}
                      aria-current={l.path === d.path ? "page" : undefined}
                      className="inline-block rounded border border-outline-variant bg-surface px-3 py-2 font-body text-body-md transition-colors duration-150 hover:border-primary hover:text-primary aria-[current=page]:border-primary aria-[current=page]:text-primary"
                    >
                      {l.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
    </main>
  );
}
