import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Listado, listadoMetadata } from "@/components/Listado";
import { isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

// Depende de la dirección y debe poder responder 404 (igual que las fichas).
export const instant = false;

export function generateStaticParams() {
  return locales.flatMap((lang) => getDictionary(lang).brands.items.map((b) => ({ lang, marca: b.id })));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/marcas/[marca]">): Promise<Metadata> {
  const { lang, marca } = await params;
  return isLocale(lang) ? listadoMetadata({ tipo: "marca", id: marca }, lang) : {};
}

export default async function BrandPage({ params }: PageProps<"/[lang]/marcas/[marca]">) {
  const { lang, marca } = await params;
  if (!isLocale(lang)) notFound();
  return <Listado vista={{ tipo: "marca", id: marca }} lang={lang} />;
}
