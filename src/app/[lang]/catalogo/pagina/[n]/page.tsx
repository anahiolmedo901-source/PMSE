import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Listado, listadoMetadata } from "@/components/Listado";
import { isLocale, locales } from "@/i18n/config";

/*
 * Igual que las fichas: depende de la dirección y debe poder responder 404. En la compilación se
 * genera solo la página 2; las demás se generan en su primera visita y quedan en caché.
 */
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang, n: "2" }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/catalogo/pagina/[n]">): Promise<Metadata> {
  const { lang, n } = await params;
  return isLocale(lang) ? listadoMetadata({ tipo: "catalogo" }, lang, Number(n)) : {};
}

export default async function CatalogPageN({ params }: PageProps<"/[lang]/catalogo/pagina/[n]">) {
  const { lang, n } = await params;
  if (!isLocale(lang)) notFound();
  return <Listado vista={{ tipo: "catalogo" }} lang={lang} page={Number(n)} />;
}
