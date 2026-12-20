/* eslint-disable @next/next/no-img-element -- en el PDF van las fotos originales, sin optimizar. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ManholeMark } from "@/components/Brand";
import { isReferenceImage } from "@/components/Photo";
import type { Product } from "@/data/catalog";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/dictionaries";
import { listCategories, listHeroSlides, listProducts } from "@/lib/catalog";
import { paginar } from "@/lib/catalogo-pdf";
import { addressLine, site, telHref } from "@/lib/site";
import { storageUrl } from "@/lib/supabase/config";
import s from "./catalogo.module.css";

/*
 * Catálogo para imprimir o guardar en PDF (npm run catalogo:pdf).
 * Cada hoja mide una carta exacta, así los números de página se calculan aquí mismo.
 */

const EDICION = "2027";
const textos = {
  es: {
    edition: `Edición ${EDICION}`,
    indexKicker: "Índice",
    indexTitle: "Contenido",
    page: "Pág.",
    brandsNote:
      "¿No encuentras el equipo o la refacción que necesitas? Llámanos o escríbenos y te ayudamos a encontrarlo.",
    backLead: "Solicita tu cotización por teléfono o por correo.",
    apps: "Aplicaciones",
    incl: "Incluye",
    sections: "Taller y servicios · Marcas que representamos",
    quoteService: "Llámanos o escríbenos con los equipos que te interesan y te enviamos la cotización.",
  },
  en: {
    edition: `${EDICION} Edition`,
    indexKicker: "Index",
    indexTitle: "Contents",
    page: "Page",
    brandsNote: "Can't find the equipment or part you need? Call or email us and we'll help you find it.",
    backLead: "Request your quote by phone or email.",
    apps: "Applications",
    incl: "Includes",
    sections: "Shop & services · Brands we represent",
    quoteService: "Call or email us with the equipment you need and we'll send you a quote.",
  },
};

export async function generateMetadata({ params }: PageProps<"/imprimir/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { title: `PMSE · ${getDictionary(lang).catalog.title}` };
}

export default async function CatalogoImprimible({ params }: PageProps<"/imprimir/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const x = textos[lang];
  const [categorias, productos, slides] = await Promise.all([listCategories(), listProducts(), listHeroSlides()]);

  // Portada, taller, marcas e índice ocupan las hojas 1 a 4.
  const PRIMERA = 5;
  const hojas = paginar(categorias, productos);
  const secciones = hojas.flatMap((piezas, i) =>
    piezas.flatMap((pz) => (pz.tipo === "franja" ? [{ category: pz.category, total: pz.total, pagina: PRIMERA + i }] : [])),
  );
  const nombreDe = new Map(categorias.map((c) => [c.id, c.name[lang]]));
  const portada = slides.find((sl) => sl.image)?.image ?? null;

  return (
    <main className={s.doc}>
      {/* 1 · Portada */}
      <section className={`${s.page} ${s.cover}`}>
        {portada && <img src={portada} alt="" className={s.coverPhoto} />}
        <div className={s.coverShade} />
        <div className={s.coverLogo}>
          <img src="/brand/pmse-logo.png" alt="PMSE" />
        </div>
        <div className={s.coverText}>
          <p className={s.coverKicker}>
            <ManholeMark className="h-[15px] w-[27px]" />
            {t.hero.kicker}
          </p>
          <h1 className={s.coverTitle}>{t.catalog.title}</h1>
          <Stripe />
          <p className={s.coverEdition}>{x.edition}</p>
        </div>
        <div className={s.trust}>
          {t.trust.map((item) => (
            <div key={item.k}>
              <span>{item.k}</span>
              <p>{item.v}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 2 · Taller y servicios */}
      <section id="taller" className={s.page}>
        <div className={s.inner}>
          <p className={s.kicker}>{t.workshop.kicker}</p>
          <h2 className={s.title}>{t.workshop.title}</h2>
          <Stripe />
          <p className={s.lead}>{t.workshop.desc}</p>
          <img src={storageUrl("sitio/taller.webp") ?? ""} alt="" className={s.wide} />
          <div className={s.services}>
            {t.workshop.services.map((sv, i) => (
              <div key={sv.name} className={s.service}>
                <span className={s.check}>✓</span>
                <div>
                  <h3>{sv.name}</h3>
                  {/* En papel no hay carrito: la cotización se pide por teléfono o correo. */}
                  <p>{i === 2 ? x.quoteService : sv.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <Pie lang={lang} t={t} pagina={2} />
      </section>

      {/* 3 · Marcas */}
      <section className={s.page}>
        <div className={s.inner}>
          <p className={s.kicker}>{t.brands.kicker}</p>
          <h2 className={s.title}>{t.brands.title}</h2>
          <Stripe />
          <div className={s.brands}>
            {t.brands.items.map((b) => (
              <div key={b.id} className={s.brand}>
                <img src={storageUrl(`marcas/${b.id}.webp`) ?? ""} alt={b.name} />
                <h3>{b.name}</h3>
                <p>{b.desc}</p>
              </div>
            ))}
          </div>
          <p className={s.note}>{x.brandsNote}</p>
          <p className={s.note}>{t.footer.trademarks}</p>
        </div>
        <Pie lang={lang} t={t} pagina={3} />
      </section>

      {/* 4 · Índice */}
      <section className={s.page}>
        <div className={s.inner}>
          <p className={s.kicker}>{x.indexKicker}</p>
          <h2 className={s.title}>{x.indexTitle}</h2>
          <Stripe />
          <nav className={s.toc}>
            <a href="#taller">
              <img src={storageUrl("sitio/taller.webp") ?? ""} alt="" />
              <div>
                <strong>{x.sections}</strong>
              </div>
              <b>02</b>
            </a>
            {secciones.map((sec) => (
              <a key={sec.category.id} href={`#${sec.category.id}`}>
                {sec.category.image ? <img src={sec.category.image} alt="" /> : <span />}
                <div>
                  <span>{sec.category.tag[lang]}</span>
                  <strong>{sec.category.name[lang]}</strong>
                  <em>
                    {sec.total} {sec.total === 1 ? t.catalog.unit : t.catalog.units}
                  </em>
                </div>
                <b>{String(sec.pagina).padStart(2, "0")}</b>
              </a>
            ))}
          </nav>
        </div>
        <Pie lang={lang} t={t} pagina={4} />
      </section>

      {/* Categorías y equipos */}
      {hojas.map((piezas, i) => (
        <section key={i} className={s.page}>
          <Encabezado
            titulo={[...new Set(piezas.map((pz) => (pz.tipo === "franja" ? pz.category.id : pz.product.category)))]
              .map((id) => nombreDe.get(id))
              .join(" · ")}
          />
          <div className={`${s.inner} ${s.withHead}`}>
            {piezas.map((pz) =>
              pz.tipo === "franja" ? (
                <div key={pz.category.id} id={pz.category.id} className={s.banner}>
                  {pz.category.image && <img src={pz.category.image} alt="" />}
                  <div className={s.bannerText}>
                    <span>{pz.category.tag[lang]}</span>
                    <h2>{pz.category.name[lang]}</h2>
                    <p>
                      {pz.total} {pz.total === 1 ? t.catalog.unit : t.catalog.units}
                    </p>
                  </div>
                </div>
              ) : (
                <Ficha key={pz.product.slug} p={pz.product} lang={lang} t={t} />
              ),
            )}
          </div>
          <Pie lang={lang} t={t} pagina={PRIMERA + i} />
        </section>
      ))}

      {/* Contraportada */}
      <section className={`${s.page} ${s.back}`}>
        <div className={s.inner} style={{ top: "0.8in" }}>
          <div className={s.backLogo}>
            <img src="/brand/pmse-logo.png" alt="PMSE" />
          </div>
          <p className={s.kicker} style={{ marginTop: "0.6in" }}>
            {t.contact.kicker}
          </p>
          <h2 className={s.title}>{t.contact.title}</h2>
          <Stripe />
          <p className={s.lead} style={{ color: "rgb(255 255 255 / 0.75)" }}>
            {x.backLead}
          </p>
          <div className={s.contact}>
            <div>
              <span>{t.contact.officeLabel}</span>
              <a href={telHref(site.phoneOffice)}>{site.phoneOffice}</a>
            </div>
            <div>
              <span>{t.contact.mobileLabel}</span>
              <a href={telHref(site.phoneMobile)}>{site.phoneMobile}</a>
            </div>
            <div>
              <span>{t.contact.emailLabel}</span>
              <a href={`mailto:${site.email}`}>{site.email}</a>
            </div>
            <div>
              <span>{t.contact.addrLabel}</span>
              <p>
                {site.address.street}
                <br />
                {site.address.city}, {site.address.region} {site.address.postalCode}
              </p>
            </div>
            {site.hours && (
              <div style={{ gridColumn: "1 / -1" }}>
                <span>{t.contact.hoursLabel}</span>
                <p>{site.hours[lang]}</p>
              </div>
            )}
          </div>
        </div>
        <p className={s.backFoot}>
          {site.company} · {addressLine}
          <br />
          {t.footer.tagline}
        </p>
      </section>
    </main>
  );
}

function Stripe() {
  return (
    <div className={s.stripe} aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
    </div>
  );
}

function Encabezado({ titulo }: { titulo: string }) {
  return (
    <div className={s.head}>
      <img src="/brand/pmse-logo.png" alt="PMSE" />
      <span>{titulo}</span>
    </div>
  );
}

function Pie({ lang, t, pagina }: { lang: Locale; t: Dictionary; pagina: number }) {
  return (
    <div className={s.foot}>
      <span>
        <a href={telHref(site.phoneOffice)}>{site.phoneOffice}</a> · <a href={`mailto:${site.email}`}>{site.email}</a>
      </span>
      <span>
        {t.catalog.title} · {textos[lang].page} <b>{String(pagina).padStart(2, "0")}</b>
      </span>
    </div>
  );
}

function Ficha({ p, lang, t }: { p: Product; lang: Locale; t: Dictionary }) {
  const d = p[lang];
  const x = textos[lang];
  const [principal, ...resto] = p.images;
  const kpis = [
    { label: t.product.kpiPressure, value: p.kpis.pressure[lang] },
    { label: t.product.kpiFlow, value: p.kpis.flow[lang] },
    { label: t.product.kpiCapacity, value: p.kpis.capacity[lang] },
  ].filter((k) => k.value);

  return (
    <article className={s.card}>
      <div>
        <div className={s.photo}>
          {principal ? <img src={principal} alt={d.name} /> : <div className={s.pending}>{t.product.photoPending}</div>}
          <span className={s.badge}>{t.condition[p.condition]}</span>
          {isReferenceImage(principal) && <span className={s.ref}>{t.product.referenceImage}</span>}
        </div>
        {resto.length > 0 && (
          <div className={s.thumbs}>
            {resto.slice(0, 3).map((src) => (
              <img key={src} src={src} alt="" />
            ))}
          </div>
        )}
      </div>
      <div className={s.info}>
        <span className={s.sku}>{p.sku}</span>
        <h3 className={s.name}>{d.name}</h3>
        <p className={s.summary}>{d.summary}</p>
        {kpis.length > 0 && (
          <div className={s.kpis}>
            {kpis.map((k) => (
              <div key={k.label}>
                <small>{k.label}</small>
                {k.value}
              </div>
            ))}
          </div>
        )}
        {d.specs.length > 0 && (
          <ul className={s.specs}>
            {d.specs.map((sp) => (
              <li key={sp}>{sp}</li>
            ))}
          </ul>
        )}
        {d.apps.length > 0 && (
          <p className={s.extra}>
            <b>{x.apps}:</b> {d.apps.join(" · ")}
          </p>
        )}
        {d.incl.length > 0 && (
          <p className={s.extra}>
            <b>{x.incl}:</b> {d.incl.join(" · ")}
          </p>
        )}
      </div>
    </article>
  );
}
