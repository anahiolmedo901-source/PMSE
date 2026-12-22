import type { Metadata } from "next";
import Link from "next/link";
import { z } from "zod";
import { MailForm } from "@/components/admin/MailForm";
import { Card, PageHeader } from "@/components/admin/ui";
import { QUOTE_ROLES, requireRole } from "@/lib/admin/auth";
import { getQuoteAdmin } from "@/lib/admin/datos";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";
import { getEmailFrom, isEmailConfigured } from "@/lib/email/enviar";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Correo" };

/** Panel → Correo: mensajes libres desde el buzón de la empresa. ?cotizacion=<id> lo llena con el cliente. */
export default async function MailPage({ searchParams }: PageProps<"/admin/correo">) {
  await requireRole(QUOTE_ROLES);
  const lang = await getAdminLang();
  const t = getAdminDictionary(lang);
  const sp = await searchParams;

  const quoteId = typeof sp.cotizacion === "string" && z.uuid().safeParse(sp.cotizacion).success ? sp.cotizacion : null;
  const quote = quoteId ? await getQuoteAdmin(quoteId) : null;
  const clientLang = quote?.locale === "en" ? "en" : "es";
  const initial = quote
    ? {
        to: quote.email,
        subject: `PMSE ${quote.folio}`,
        message: clientLang === "es" ? `Hola ${quote.name},\n\n` : `Hello ${quote.name},\n\n`,
        lang: clientLang as "es" | "en",
      }
    : { to: "", subject: "", message: "", lang };

  const from = getEmailFrom();
  return (
    <section className="flex flex-col gap-gutter-md">
      {quote && (
        <Link href={`/admin/cotizaciones/${quote.id}`} className="font-body text-label-sm uppercase text-primary hover:underline">{t.mail.backToQuote}</Link>
      )}
      <PageHeader title={t.mail.title} />
      <p className="font-body text-body-md text-on-surface-variant">
        {quote ? t.mail.fromQuote.replace("{folio}", quote.folio) : t.mail.intro}
      </p>
      <div className="grid grid-cols-1 gap-gutter-md lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card className="flex min-w-0 flex-col gap-gutter-sm">
          <p className="font-body text-body-md">
            <span className="font-body text-label-sm uppercase text-on-surface-variant">{t.mail.from}: </span>
            <span className="break-all font-mono">{from}</span>
          </p>
          <p className="-mt-2 font-body text-label-sm text-on-surface-variant">{t.mail.fromHelp}</p>
          <MailForm
            key={quote?.id ?? "nuevo"}
            from={from}
            enabled={isEmailConfigured()}
            initial={initial}
            quick={[{ label: t.mail.quickBeto, email: site.email }]}
            t={{
              to: t.mail.to,
              toHelp: t.mail.toHelp,
              cc: t.mail.cc,
              ccHelp: t.mail.ccHelp,
              add: t.mail.add,
              other: t.mail.other,
              subject: t.mail.subject,
              message: t.mail.message,
              messageHelp: t.mail.messageHelp,
              lang: t.mail.lang,
              copyMe: t.mail.copyMe,
              send: t.mail.send,
              sending: t.mail.sending,
              confirmTitle: t.mail.confirmTitle,
              confirmText: t.mail.confirmText,
              confirmBtn: t.mail.confirmBtn,
              cancel: t.common.cancel,
              emailOff: t.mail.emailOff,
            }}
          />
        </Card>
        <Card className="flex min-w-0 flex-col gap-2 self-start">
          <h2 className="font-display text-title-lg uppercase">{t.mail.manualTitle}</h2>
          <p className="font-body text-body-md">{t.mail.manualText.replace("{from}", from)}</p>
          <a href="https://mail.hostinger.com" target="_blank" rel="noopener noreferrer" className="font-body text-label-sm uppercase text-primary hover:underline">
            {t.mail.manualLink} ↗
          </a>
        </Card>
      </div>
    </section>
  );
}
