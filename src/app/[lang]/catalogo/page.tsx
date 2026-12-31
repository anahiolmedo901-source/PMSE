import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Listado, listadoMetadata } from "@/components/Listado";
import { isLocale } from "@/i18n/config";

export async function generateMetadata({ params }: PageProps<"/[lang]/catalogo">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? listadoMetadata({ tipo: "catalogo" }, lang) : {};
}

export default async function CatalogPage({ params }: PageProps<"/[lang]/catalogo">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <Listado vista={{ tipo: "catalogo" }} lang={lang} />;
}
