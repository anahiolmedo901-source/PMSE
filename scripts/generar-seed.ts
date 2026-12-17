/*
 * Genera supabase/seed.sql a partir de src/data/catalog.ts y src/lib/site.ts,
 * para que el catálogo inicial viva en un solo lugar.
 * Uso: npm run db:seed-sql
 */
import { writeFileSync } from "node:fs";
import { categories, heroSlides, products } from "../src/data/catalog.ts";
import { site } from "../src/lib/site.ts";

const q = (value: string | null | undefined) =>
  value === null || value === undefined ? "null" : `'${value.replace(/'/g, "''")}'`;
const arr = (values: string[]) => `array[${values.map(q).join(", ")}]::text[]`;
const json = (value: unknown) => `${q(JSON.stringify(value))}::jsonb`;

const lines: string[] = [
  "-- Generado por scripts/generar-seed.ts. No editar a mano: cambia src/data/catalog.ts y vuelve a generarlo.",
  "",
  "insert into public.site_settings (company, phone_office, phone_mobile, email, street, city, region, postal_code, hours)",
  `values (${[
    q(site.company),
    q(site.phoneOffice),
    q(site.phoneMobile),
    q(site.email),
    q(site.address.street),
    q(site.address.city),
    q(site.address.region),
    q(site.address.postalCode),
    site.hours ? json(site.hours) : "null",
  ].join(", ")})`,
  "on conflict (id) do nothing;",
  "",
];

for (const c of categories) {
  lines.push(
    "insert into public.categories (id, name_es, name_en, tag_es, tag_en, image_path, sort_order)",
    `values (${[q(c.id), q(c.name.es), q(c.name.en), q(c.tag.es), q(c.tag.en), q(c.image), c.order].join(", ")})`,
    "on conflict (id) do nothing;",
  );
}
lines.push("");

products.forEach((p, i) => {
  lines.push(
    "insert into public.products (category_id, slug, sku, name_es, name_en, summary_es, summary_en, specs_es, specs_en, apps_es, apps_en, incl_es, incl_en, kpis, condition, featured, status, sort_order)",
    `values (${[
      q(p.category),
      q(p.slug),
      q(p.sku),
      q(p.es.name),
      q(p.en.name),
      q(p.es.summary),
      q(p.en.summary),
      arr(p.es.specs),
      arr(p.en.specs),
      arr(p.es.apps),
      arr(p.en.apps),
      arr(p.es.incl),
      arr(p.en.incl),
      json(p.kpis),
      q(p.condition),
      String(p.featured),
      q("published"),
      i + 1,
    ].join(", ")})`,
    "on conflict (slug) do nothing;",
  );
  p.images.forEach((path, j) => {
    lines.push(
      "insert into public.product_images (product_id, path, sort_order)",
      `select id, ${q(path)}, ${j} from public.products where slug = ${q(p.slug)}`,
      `and not exists (select 1 from public.product_images pi join public.products pr on pr.id = pi.product_id where pr.slug = ${q(p.slug)} and pi.path = ${q(path)});`,
    );
  });
});
lines.push("");

heroSlides.forEach((s, i) => {
  lines.push(
    "insert into public.hero_slides (key, title_es, title_en, desc_es, desc_en, image_desktop, sort_order)",
    `values (${[q(s.id), q(s.title.es), q(s.title.en), q(s.desc.es), q(s.desc.en), q(s.image), i + 1].join(", ")})`,
    "on conflict (key) do nothing;",
  );
});

writeFileSync(new URL("../supabase/seed.sql", import.meta.url), lines.join("\n") + "\n", "utf8");
console.log(`seed.sql: ${categories.length} categorías, ${products.length} productos, ${heroSlides.length} diapositivas`);
