import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Listado, listadoMetadata } from "@/components/Listado";
import { isLocale, locales } from "@/i18n/config";
import { categoryIdOf, categorySlug } from "@/i18n/rutas";

/*
 * Igual que las fichas: depende de la dirección y debe poder responder 404. En la compilación se
 * genera solo la página 2; las demás se generan en su primera visita y quedan en caché.
 */
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang, categoria: categorySlug("cables", "es"), n: "2" }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/categorias/[categoria]/pagina/[n]">): Promise<Metadata> {
  const { lang, categoria, n } = await params;
  return isLocale(lang) ? listadoMetadata({ tipo: "categoria", id: categoryIdOf(categoria) }, lang, Number(n)) : {};
}

export default async function CategoryPageN({ params }: PageProps<"/[lang]/categorias/[categoria]/pagina/[n]">) {
  const { lang, categoria, n } = await params;
  if (!isLocale(lang)) notFound();
  return <Listado vista={{ tipo: "categoria", id: categoryIdOf(categoria) }} lang={lang} page={Number(n)} />;
}
