import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Listado, listadoMetadata } from "@/components/Listado";
import { isLocale, locales } from "@/i18n/config";
import { categoryIdOf, categorySlug } from "@/i18n/rutas";
import { listCategories } from "@/lib/catalog";

// Depende de la dirección y debe poder responder 404 (igual que las fichas).
export const instant = false;

export async function generateStaticParams() {
  const categories = await listCategories();
  return locales.flatMap((lang) => categories.map((c) => ({ lang, categoria: categorySlug(c.id, "es") })));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/categorias/[categoria]">): Promise<Metadata> {
  const { lang, categoria } = await params;
  return isLocale(lang) ? listadoMetadata({ tipo: "categoria", id: categoryIdOf(categoria) }, lang) : {};
}

export default async function CategoryPage({ params }: PageProps<"/[lang]/categorias/[categoria]">) {
  const { lang, categoria } = await params;
  if (!isLocale(lang)) notFound();
  return <Listado vista={{ tipo: "categoria", id: categoryIdOf(categoria) }} lang={lang} />;
}
