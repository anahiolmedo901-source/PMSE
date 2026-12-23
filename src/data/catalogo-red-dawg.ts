import type { Localized } from "@/i18n/config";
import type { Product } from "./catalog";
import { crearFicha, igual } from "./ficha-marca.ts";

/*
 * Boquillas y accesorios Red Dawg® (Texas Underground, Inc., Pearland, TX).
 * Datos del catálogo Red Dawg versión 8 y de reddawgnozzles.com, diciembre de 2026.
 * Donde el catálogo y el sitio no coinciden se usa el catálogo; lo que no viene en ninguno se omite.
 */

const ficha = crearFicha("red-dawg", {
  es: "Marca: Red Dawg® (Texas Underground, Inc.)",
  en: "Brand: Red Dawg® (Texas Underground, Inc.)",
});

/** Productos de otros fabricantes que Red Dawg vende en su catálogo. */
const DEL_CATALOGO: Localized = {
  es: "Del catálogo Red Dawg® (Texas Underground, Inc.)",
  en: "From the Red Dawg® catalog (Texas Underground, Inc.)",
};

const gpm = (s: string) => igual(`${s} GPM`);
const entrada = (s: string): Localized => ({ es: `Entrada ${s} FNPT`, en: `${s} FNPT inlet` });

const AYUDA_ES = "Dinos el caudal (GPM) y el diámetro de manguera de tu jetter y te recomendamos la serie correcta.";
const AYUDA_EN = "Tell us your jetter's flow (GPM) and hose size and we will recommend the right series.";

export const redDawgProducts: Product[] = [
  // ------------------------------------------------------------------ Boquillas para colector y laterales
  ficha({
    slug: "boquilla-red-dawg-root-dawg",
    sku: "RD-3007-176",
    category: "boquillas",
    fotos: 2,
    kpis: { flow: gpm("25–85"), format: entrada('1"') },
    es: {
      name: "Boquilla Red Dawg® Root Dawg",
      summary: "Boquilla de uso general con chorro frontal giratorio que rompe raíces y grasa sin dañar la tubería.",
      description:
        "La Root Dawg sirve para limpieza general y para destapar líneas con grasa o raíces. Sus chorros traseros dan empuje y tallan las paredes, y su chorro frontal giratorio empieza a girar a unos 1,000 PSI para romper lo que encuentre enfrente, sin dañar la tubería sin importar el material.\n\n" +
        "La punta giratoria se reconstruye en campo con piezas de reemplazo sencillas. " + AYUDA_ES,
      specs: [
        "Serie 3007-176; cuerpo de acero inoxidable y Delrin",
        "Chorro frontal giratorio tipo Ripsaw, reconstruible en campo",
        "8 puertos traseros M6 a 15°",
        'Entrada de 1" FNPT',
        'Medidas: 3" de diámetro × 6" de largo; peso: 3 lb',
        "Caudal: de 25 a 85 GPM",
        'Tubería recomendada: de 6" a 12"',
      ],
      apps: ["Colectores sanitarios y pluviales", "Obstrucciones por raíces y grasa", "Limpieza general"],
      incl: ["Boquilla Root Dawg"],
    },
    en: {
      name: "Red Dawg® Root Dawg Nozzle",
      summary: "All-purpose nozzle with a rotating front jet that breaks up roots and grease without damaging the pipe.",
      description:
        "The Root Dawg handles general cleaning and stoppages caused by grease or roots. Its rear jets provide thrust and scour the pipe walls, and its rotating front jet starts spinning at about 1,000 PSI to break up whatever is in its path, without damaging the pipe whatever its material.\n\n" +
        "The rotating tip is field-rebuildable with simple replacement parts. " + AYUDA_EN,
      specs: [
        "3007-176 series; stainless steel and Delrin body",
        "Ripsaw-style rotating front jet, field-rebuildable",
        "8 rear M6 ports at 15°",
        '1" FNPT inlet',
        'Size: 3" diameter × 6" long; weight: 3 lb',
        "Flow: 25 to 85 GPM",
        'Recommended pipe: 6" to 12"',
      ],
      apps: ["Sanitary and storm mains", "Root and grease stoppages", "General cleaning"],
      incl: ["Root Dawg nozzle"],
    },
  }),
  ficha({
    slug: "boquilla-red-dawg-texan",
    sku: "RD-3007-111ST",
    category: "boquillas",
    fotos: 2,
    kpis: { flow: gpm("40–100"), format: entrada('1"') },
    es: {
      name: "Boquillas Red Dawg® Texan y Texan Lite",
      summary: "Boquillas de producción de 12 chorros traseros con insertos EST, en acero inoxidable (Texan) o aluminio (Texan Lite).",
      description:
        "La Texan tiene el mismo patrón de 12 chorros de la Big Texan en un cuerpo más chico. Usa solo insertos EST (Enhanced Stream Technology), que enfocan el chorro para limpiar más con menos agua. La Texan es de acero inoxidable 304; la Texan Lite es de aluminio, más ligera, ideal para tramos largos o con mucha pendiente.\n\n" +
        "Su nariz lisa y cola cónica ayudan a que avance sin atorarse. " + AYUDA_ES,
      specs: [
        "Texan (3007-111ST): una pieza de acero inoxidable 304; 22.5 lb; de 80 a 100 GPM",
        "Texan Lite (3007-111ST-ALUM): una pieza de aluminio; 5 lb; de 40 a 100 GPM",
        'Chorro frontal a 0° de 1/8" FNPT',
        'Chorros traseros de 1/8" FNPT: 4 a 7°, 4 a 15° y 4 a 20°',
        "Solo insertos EST",
        'Entrada de 1" FNPT; medidas: 4.25" de diámetro × 7" de largo',
      ],
      apps: ["Limpieza de producción en colectores", "Líneas sanitarias y pluviales", "Tramos largos y pendientes (Texan Lite)"],
      incl: ["Boquilla del modelo elegido"],
    },
    en: {
      name: "Red Dawg® Texan and Texan Lite Nozzles",
      summary: "12-rear-jet production nozzles with EST inserts, in stainless steel (Texan) or aluminum (Texan Lite).",
      description:
        "The Texan has the same 12-jet pattern as the Big Texan in a smaller body. It uses EST (Enhanced Stream Technology) inserts only, which focus the stream to clean more with less water. The Texan is 304 stainless steel; the Texan Lite is aluminum, lighter and ideal for long runs or steep grades.\n\n" +
        "Its smooth nose and tapered tail help it travel without hanging up. " + AYUDA_EN,
      specs: [
        "Texan (3007-111ST): one-piece 304 stainless steel; 22.5 lb; 80 to 100 GPM",
        "Texan Lite (3007-111ST-ALUM): one-piece aluminum; 5 lb; 40 to 100 GPM",
        '0° front jet, 1/8" FNPT',
        'Rear 1/8" FNPT jets: 4 at 7°, 4 at 15° and 4 at 20°',
        "EST inserts only",
        '1" FNPT inlet; size: 4.25" diameter × 7" long',
      ],
      apps: ["Production cleaning of mains", "Sanitary and storm lines", "Long runs and steep grades (Texan Lite)"],
      incl: ["Nozzle of the selected model"],
    },
  }),
  ficha({
    slug: "boquilla-red-dawg-big-texan",
    sku: "RD-3007-111",
    category: "boquillas",
    fotos: 1,
    kpis: { format: entrada('1"') },
    es: {
      name: "Boquilla Red Dawg® Big Texan",
      summary: "Boquilla grande de 12 chorros traseros a tres ángulos para colectores pluviales y sanitarios de diámetro mayor.",
      description:
        "La Big Texan es la boquilla de producción más grande de la línea Texan: 12 chorros traseros con insertos EST a tres ángulos (7°, 12° y 18°) y un chorro frontal, para limpiar colectores grandes con mucho sedimento.\n\n" +
        "Se fabrica en acero inoxidable 303 de una pieza o en aluminio 6061, tiene zonas de agarre en el cuerpo y puede llevar unión giratoria recta. " + AYUDA_ES,
      specs: [
        "Serie 3007-111.2 (acero inoxidable 303) y 3007-111.2AL (aluminio 6061)",
        "12 chorros traseros EST a 7°, 12° y 18°; 1 chorro frontal a 0°",
        'Entrada de 1" FNPT',
        'Medidas: 4.25" de diámetro × 13.75" de largo',
        "Peso: 45 lb (acero inoxidable)",
        "Unión giratoria recta disponible",
      ],
      apps: ["Colectores pluviales y sanitarios grandes", "Líneas con mucho sedimento"],
      incl: ["Boquilla Big Texan"],
    },
    en: {
      name: "Red Dawg® Big Texan Nozzle",
      summary: "Large 12-rear-jet nozzle with three jet angles for larger-diameter storm and sanitary mains.",
      description:
        "The Big Texan is the largest production nozzle in the Texan line: 12 rear EST jets at three angles (7°, 12° and 18°) plus a front jet, for cleaning large mains with heavy sediment.\n\n" +
        "It is made from one-piece 303 stainless steel or 6061 aluminum, has grip areas on the body and can take a straight swivel. " + AYUDA_EN,
      specs: [
        "3007-111.2 (303 stainless steel) and 3007-111.2AL (6061 aluminum) series",
        "12 rear EST jets at 7°, 12° and 18°; 1 front jet at 0°",
        '1" FNPT inlet',
        'Size: 4.25" diameter × 13.75" long',
        "Weight: 45 lb (stainless steel)",
        "Straight swivel available",
      ],
      apps: ["Large storm and sanitary mains", "Lines with heavy sediment"],
      incl: ["Big Texan nozzle"],
    },
  }),
  ficha({
    slug: "boquilla-red-dawg-baby-texan",
    sku: "RD-3007-119",
    category: "boquillas",
    fotos: 2,
    kpis: { flow: gpm("18–85"), format: entrada('3/4" o 1"') },
    es: {
      name: "Boquilla Red Dawg® Baby Texan",
      summary: 'Boquilla compacta de acero inoxidable para producción, grasa y obstrucciones en líneas de 6" a 24".',
      description:
        "La Baby Texan lleva el concepto Texan a jetters con sistemas de agua de 1/2\" y 3/4\": un cuerpo compacto de acero inoxidable endurecido, con ranuras de agarre, chorros traseros para empuje y limpieza, y un chorro frontal que se puede tapar si se pide.\n\n" +
        "Sirve para limpieza de producción, obstrucciones, grasa, líneas problemáticas y mucho escombro. " + AYUDA_ES,
      specs: [
        '3007-119: entrada de 3/4" FNPT; de 18 a 60 GPM',
        '3007-120: entrada de 1" FNPT; de 35 a 85 GPM',
        "Cuerpo de acero inoxidable; 8 puertos traseros M6 a 15°",
        "Chorro frontal reemplazable (se puede tapar a pedido)",
        'Medidas: 3" de diámetro × 6" de largo; peso: 3 lb',
        'Tubería de 6" a 24"',
      ],
      apps: ["Limpieza de producción", "Grasa y obstrucciones", "Líneas con mucho escombro"],
      incl: ["Boquilla del modelo elegido"],
    },
    en: {
      name: "Red Dawg® Baby Texan Nozzle",
      summary: 'Compact stainless steel nozzle for production cleaning, grease and stoppages in 6" to 24" lines.',
      description:
        "The Baby Texan brings the Texan concept to jetters with 1/2\" and 3/4\" water systems: a compact hardened stainless steel body with grip grooves, rear jets for thrust and cleaning, and a front jet that can be plugged on request.\n\n" +
        "It handles production cleaning, stoppages, grease, problem lines and heavy debris. " + AYUDA_EN,
      specs: [
        '3007-119: 3/4" FNPT inlet; 18 to 60 GPM',
        '3007-120: 1" FNPT inlet; 35 to 85 GPM',
        "Stainless steel body; 8 rear M6 ports at 15°",
        "Replaceable front jet (can be plugged on request)",
        'Size: 3" diameter × 6" long; weight: 3 lb',
        '6" to 24" pipe',
      ],
      apps: ["Production cleaning", "Grease and stoppages", "Lines with heavy debris"],
      incl: ["Nozzle of the selected model"],
    },
  }),
  ficha({
    slug: "boquilla-red-dawg-barricade",
    sku: "RD-3007-103",
    category: "boquillas",
    fotos: 2,
    kpis: { flow: gpm("60–85"), format: entrada('1"') },
    es: {
      name: "Boquilla Red Dawg® Barricade (anti-retorno)",
      summary: "Boquilla con chorros frontales en abanico que evitan que se vacíen o revienten los inodoros durante la limpieza.",
      description:
        "La Barricade es para líneas donde los inodoros de las casas se vacían o salpican al limpiar. Sus siete chorros frontales a 60° forman una cortina que bloquea el aire y evita el efecto venturi, mientras los chorros traseros empujan y limpian.\n\n" +
        'Tiene cuerpo de aluminio anodizado y placas de aletas intercambiables de acero inoxidable para centrarla en colectores de 6" a 12". También sirve para aplicar químicos y desengrasantes. Necesita al menos 60 GPM.',
      specs: [
        "Serie 3007-103; cuerpo de aluminio anodizado",
        "Placas de aletas intercambiables de acero inoxidable",
        '7 puertos frontales de 1/8" FNPT a 60°',
        '6 puertos traseros de 1/8" FNPT a 10°',
        'Entrada de 1" FNPT',
        'Medidas: 4.75" de diámetro × 7" de largo (sin aletas); peso: 6 lb',
        "Caudal: de 60 a 85 GPM",
        'Colectores de 6" a 12"',
      ],
      apps: ["Líneas con problemas de inodoros que se vacían", "Limpieza de producción", "Tratamiento de grasas (F.O.G.)"],
      incl: ["Boquilla Barricade con placas de aletas"],
    },
    en: {
      name: "Red Dawg® Barricade Anti-Blast Nozzle",
      summary: "Nozzle with forward fan jets that keep toilets from blowing or draining during cleaning.",
      description:
        "The Barricade is made for lines where home toilets blow or drain during cleaning. Its seven forward jets at 60° form a curtain that blocks air and prevents the venturi effect, while the rear jets provide thrust and cleaning.\n\n" +
        'It has an anodized aluminum body and interchangeable stainless steel fin plates to center it in 6" to 12" mains. It can also apply chemicals and degreasers. It needs at least 60 GPM.',
      specs: [
        "3007-103 series; anodized aluminum body",
        "Interchangeable stainless steel fin plates",
        '7 front 1/8" FNPT ports at 60°',
        '6 rear 1/8" FNPT ports at 10°',
        '1" FNPT inlet',
        'Size: 4.75" diameter × 7" long (without fins); weight: 6 lb',
        "Flow: 60 to 85 GPM",
        '6" to 12" mains',
      ],
      apps: ["Lines with toilet blow-back problems", "Production cleaning", "F.O.G. treatment"],
      incl: ["Barricade nozzle with fin plates"],
    },
  }),
  ficha({
    slug: "boquilla-red-dawg-huli-huli",
    sku: "RD-3007-311",
    category: "boquillas",
    fotos: 2,
    kpis: { flow: gpm("14–25"), format: entrada('1/2"') },
    es: {
      name: "Boquilla de bola Red Dawg® Huli-Huli",
      summary: "Bola giratoria de acero inoxidable que corta obstrucciones de grasa, raíces y acumulaciones en laterales.",
      description:
        "La Huli-Huli es una bola para tubería muy eficaz para quitar obstrucciones. Tres chorros internos mueven unas aspas que la hacen girar a alta velocidad, llevando toda la energía al corte; las superficies de corte van al frente para no dañar las paredes de la tubería.\n\n" +
        "Es de acero inoxidable endurecido de una pieza y se puede pedir con recubrimiento de carburo de tungsteno para que dure más.",
      specs: [
        "Serie 3007-311 (311-TC con recubrimiento de carburo de tungsteno)",
        "Cuerpo de acero inoxidable de una pieza",
        "3 chorros internos que mueven las aspas de giro",
        '6 chorros traseros de 1/16" FNPT a 15°',
        'Entrada de 1/2" FNPT',
        'Medidas: 2.95" de diámetro × 2.7" de largo; peso: 3 lb',
        "Caudal: de 14 a 25 GPM",
        'Tubería de 4" a 12"',
      ],
      apps: ["Laterales y registros", "Grasa, raíces y acumulaciones", "Obstrucciones difíciles"],
      incl: ["Boquilla Huli-Huli"],
    },
    en: {
      name: "Red Dawg® Huli-Huli Pipe Ball Nozzle",
      summary: "Spinning stainless steel pipe ball that cuts through grease, roots and buildup in laterals.",
      description:
        "The Huli-Huli is a pipe ball that is very effective at clearing obstructions. Three internal jets drive vanes that spin it at high speed, carrying all the energy into the cut; the cutting surfaces stay at the front so the pipe walls are not damaged.\n\n" +
        "It is one-piece hardened stainless steel and can be ordered with a tungsten carbide coating for longer life.",
      specs: [
        "3007-311 series (311-TC with tungsten carbide coating)",
        "One-piece stainless steel body",
        "3 internal jets that drive the spinning vanes",
        '6 rear 1/16" FNPT jets at 15°',
        '1/2" FNPT inlet',
        'Size: 2.95" diameter × 2.7" long; weight: 3 lb',
        "Flow: 14 to 25 GPM",
        '4" to 12" pipe',
      ],
      apps: ["Laterals and cleanouts", "Grease, roots and buildup", "Tough stoppages"],
      incl: ["Huli-Huli nozzle"],
    },
  }),
  ficha({
    slug: "boquilla-red-dawg-titan-torrent",
    sku: "RD-3007-254",
    category: "boquillas",
    fotos: 2,
    kpis: { flow: gpm("40–80") },
    es: {
      name: "Boquilla Red Dawg® Titan Torrent",
      summary: 'Boquilla de acero inoxidable con cono de chorro frontal para destapar y limpiar colectores de 6" a 12".',
      description:
        "La Titan Torrent combina un cono de chorro frontal a 20° para atacar la obstrucción con ocho chorros traseros que dan empuje y limpian la pared del tubo.\n\n" +
        'Es de acero inoxidable, compacta y ligera (2 lb), para colectores de 6" a 12". Pregúntanos por la entrada que necesitas para tu jetter.',
      specs: [
        "Serie 3007-254; cuerpo de acero inoxidable",
        "Cono de chorro frontal a 20°",
        '8 puertos traseros de 1/16" FNPT a 15°',
        'Medidas: 2.5" de diámetro × 3.4" de largo; peso: 2 lb',
        "Caudal: de 40 a 80 GPM",
        'Colectores de 6" a 12"',
      ],
      apps: ["Destape de obstrucciones", "Limpieza de producción", "Tratamiento de grasas (F.O.G.)"],
      incl: ["Boquilla Titan Torrent"],
    },
    en: {
      name: "Red Dawg® Titan Torrent Nozzle",
      summary: 'Stainless steel nozzle with a forward jet cone for clearing and cleaning 6" to 12" mains.',
      description:
        "The Titan Torrent pairs a 20° forward jet cone that attacks the blockage with eight rear jets that provide thrust and clean the pipe wall.\n\n" +
        'It is stainless steel, compact and light (2 lb), for 6" to 12" mains. Ask us about the inlet you need for your jetter.',
      specs: [
        "3007-254 series; stainless steel body",
        "20° forward jet cone",
        '8 rear 1/16" FNPT ports at 15°',
        'Size: 2.5" diameter × 3.4" long; weight: 2 lb',
        "Flow: 40 to 80 GPM",
        '6" to 12" mains',
      ],
      apps: ["Stoppage clearing", "Production cleaning", "F.O.G. treatment"],
      incl: ["Titan Torrent nozzle"],
    },
  }),
  ficha({
    slug: "boquilla-red-dawg-bloodhound-mini",
    sku: "RD-3007-100",
    category: "boquillas",
    fotos: 2,
    kpis: { flow: gpm("14–85") },
    es: {
      name: "Boquilla porta-sonda Red Dawg® Bloodhound Mini",
      summary: "Boquilla que lleva tu propia sonda dentro para localizar colectores y tubería colapsada mientras limpias.",
      description:
        "La Bloodhound Mini permite localizar dentro de la tubería aunque no tengas un jetter de 1\": en su cuerpo ligero de acero inoxidable y Delrin se coloca la sonda que ya tienes, se corre la boquilla como siempre y se sigue desde arriba con cualquier localizador.\n\n" +
        "El portasonda de Delrin acepta sondas tipo cartucho de hasta 4.3\" de largo y 0.91\" de diámetro, sin herramientas.",
      specs: [
        '3007-100: 6 chorros traseros de 1/16" a 15°; entrada de 1/2" o 3/4" FNPT; 2.3" × 7.5"; 2 lb; de 14 a 50 GPM',
        '3007-109: 8 chorros traseros de 1/8" a 15°; entrada de 3/4" o 1" FNPT; 3" × 7"; 4 lb; de 35 a 85 GPM',
        "Diseño de 2 piezas de acero inoxidable y Delrin",
        'Acepta sondas tipo cartucho de hasta 4.3" × 0.91"; se cambia sin herramientas',
      ],
      apps: ["Localización de colectores", "Localización de tubería colapsada"],
      incl: ["Boquilla Bloodhound Mini (sonda no incluida)"],
    },
    en: {
      name: "Red Dawg® Bloodhound Mini Sonde Nozzle",
      summary: "Nozzle that carries your own sonde inside, to locate mains and collapsed pipe while you clean.",
      description:
        "The Bloodhound Mini lets you locate inside the pipe even without a 1\" jetter: you place the sonde you already own in its light stainless steel and Delrin body, run the nozzle as usual and follow it from above with any locator.\n\n" +
        "The Delrin carrier takes shotgun-style sondes up to 4.3\" long and 0.91\" in diameter, with no tools.",
      specs: [
        '3007-100: 6 rear 1/16" jets at 15°; 1/2" or 3/4" FNPT inlet; 2.3" × 7.5"; 2 lb; 14 to 50 GPM',
        '3007-109: 8 rear 1/8" jets at 15°; 3/4" or 1" FNPT inlet; 3" × 7"; 4 lb; 35 to 85 GPM',
        "2-piece stainless steel and Delrin design",
        'Takes shotgun-style sondes up to 4.3" × 0.91"; tool-free change',
      ],
      apps: ["Locating mains", "Locating collapsed pipe"],
      incl: ["Bloodhound Mini nozzle (sonde not included)"],
    },
  }),
  ficha({
    slug: "boquilla-red-dawg-hero",
    sku: "RD-3007-169",
    category: "boquillas",
    fotos: 2,
    kpis: { flow: gpm("18–85"), format: entrada('1"') },
    es: {
      name: "Boquilla Red Dawg® Hero",
      summary: 'Boquilla de uso diario con 12 chorros traseros de doble ángulo, para líneas desde 6".',
      description:
        "La Hero está pensada como la boquilla de todos los días: sus 12 chorros traseros de doble ángulo dan empuje y limpian al mismo tiempo, y su cuerpo de 3\" cabe en líneas desde 6\" con jetters de hasta 80 GPM.\n\n" +
        "Su diseño interno Tier III la hace muy eficiente para limpiar antes de la inspección con cámara o para limpieza de producción con poca agua.",
      specs: [
        "Serie 3007-169; cuerpo de acero al carbón",
        'Chorro frontal a 0° de 1/16" FNPT',
        'Chorros traseros de 1/16" FNPT: 6 a 7° y 6 a 18°',
        'Entrada de 1" FNPT; conductos internos Tier III',
        'Medidas: 3" de diámetro × 5" de largo; peso: 4.5 lb',
        "Caudal: de 18 a 85 GPM",
      ],
      apps: ["Limpieza de producción", "Arena y grava", "Tramos largos", "Limpieza antes de la inspección con cámara"],
      incl: ["Boquilla Hero"],
    },
    en: {
      name: "Red Dawg® Hero Nozzle",
      summary: 'Everyday nozzle with 12 dual-angle rear jets, for lines from 6".',
      description:
        "The Hero is meant to be your everyday nozzle: its 12 dual-angle rear jets provide thrust and cleaning at the same time, and its 3\" body fits lines from 6\" on jetters up to 80 GPM.\n\n" +
        "Its Tier III internal design makes it very efficient for cleaning ahead of a camera crew or for production cleaning with little water.",
      specs: [
        "3007-169 series; carbon steel body",
        '0° front jet, 1/16" FNPT',
        'Rear 1/16" FNPT jets: 6 at 7° and 6 at 18°',
        '1" FNPT inlet; Tier III internal porting',
        'Size: 3" diameter × 5" long; weight: 4.5 lb',
        "Flow: 18 to 85 GPM",
      ],
      apps: ["Production cleaning", "Sand and gravel", "Long runs", "Cleaning ahead of camera inspection"],
      incl: ["Hero nozzle"],
    },
  }),
  ficha({
    slug: "boquilla-red-dawg-10-jet",
    sku: "RD-3007-166",
    category: "boquillas",
    fotos: 2,
    kpis: { flow: gpm("14–85"), format: entrada('3/4" o 1"') },
    es: {
      name: "Boquilla Red Dawg® 10-Jet",
      summary: "Boquilla de limpieza pesada con 10 chorros traseros alternados, para camiones combinados.",
      description:
        "La 10-Jet alterna chorros traseros a dos ángulos para combinar limpieza y empuje, y su peso la mantiene en el fondo de la línea. Es una boquilla de uso común en camiones combinados.\n\n" +
        "Está tratada térmicamente y recubierta para durar en campo, y admite un patín de aletas opcional que se puede agregar después.",
      specs: [
        '3007-166: entrada de 3/4" FNPT; 2.3" × 4"; 1.5 lb; de 14 a 50 GPM',
        '3007-159: entrada de 1" FNPT; 3.5" × 4"; 14 lb; de 40 a 85 GPM',
        "Cuerpo de acero al carbón tratado térmicamente",
        'Chorro frontal a 0° de 1/16" FNPT',
        'Chorros traseros de 1/16" FNPT: 5 a 7° y 5 a 15°',
        "Conductos internos Tier III",
        'Opcional: patín de aletas 3007-59-Skid (para tubería de 6")',
      ],
      apps: ["Colectores sanitarios y pluviales", "Camiones combinados"],
      incl: ["Boquilla del modelo elegido"],
    },
    en: {
      name: "Red Dawg® 10-Jet Nozzle",
      summary: "Heavy-cleaning nozzle with 10 alternating rear jets, for combination trucks.",
      description:
        "The 10-Jet alternates rear jets at two angles to combine cleaning and thrust, and its weight keeps it down in the line. It is a common issue nozzle on combination trucks.\n\n" +
        "It is heat-treated and plated to last in the field, and takes an optional retrofit fin skid.",
      specs: [
        '3007-166: 3/4" FNPT inlet; 2.3" × 4"; 1.5 lb; 14 to 50 GPM',
        '3007-159: 1" FNPT inlet; 3.5" × 4"; 14 lb; 40 to 85 GPM',
        "Heat-treated carbon steel body",
        '0° front jet, 1/16" FNPT',
        'Rear 1/16" FNPT jets: 5 at 7° and 5 at 15°',
        "Tier III internal porting",
        'Optional: 3007-59-Skid fin skid (for 6" pipe)',
      ],
      apps: ["Sanitary and storm mains", "Combination trucks"],
      incl: ["Nozzle of the selected model"],
    },
  }),
  ficha({
    slug: "boquilla-red-dawg-mud-dawg",
    sku: "RD-3007-48",
    category: "boquillas",
    fotos: 2,
    kpis: { flow: gpm("14–85"), format: entrada('1/2"') },
    es: {
      name: "Boquilla Red Dawg® Mud Dawg",
      summary: "Boquilla plana para colectores pluviales y sanitarios grandes con escombro pesado en el fondo.",
      description:
        "La Mud Dawg está hecha para que el jetter haga trabajo pesado en colectores pluviales y sanitarios de diámetro grande. Sus chorros forman una huella amplia y pegada al fondo, ideal para escombro pesado, lodo y alcantarillas.\n\n" +
        "Es de acero 4140 tratado térmicamente, con patas y jaulas reemplazables, y se pueden usar dos juntas con un kit divisor de flujo con rótulas para más poder de limpieza.",
      specs: [
        '3007-48: chorro frontal a 0° de 1/8"; de 14 a 40 GPM',
        '3007-58: 3 chorros frontales a 4° de 1/8"; de 40 a 85 GPM',
        "Diseño plano de acero 4140 tratado térmicamente",
        'Entrada de 1/2" FNPT; medidas: 1.5" × 4"',
        "Patas de deslizamiento y jaulas superiores reemplazables",
        "Opcional: kit divisor de flujo para usar dos boquillas juntas",
      ],
      apps: ["Colectores pluviales y alcantarillas", "Escombro pesado y lodo", "Limpieza de producción"],
      incl: ["Boquilla del modelo elegido"],
    },
    en: {
      name: "Red Dawg® Mud Dawg Nozzle",
      summary: "Flat nozzle for large storm and sanitary mains with heavy debris on the invert.",
      description:
        "The Mud Dawg lets your jetter do heavy work in large-diameter storm and sanitary mains. Its jets form a wide footprint low on the invert, ideal for heavy debris, mud and culverts.\n\n" +
        "It is heat-treated 4140 steel with replaceable skid feet and upper cages, and two can be run together with a ball-socket flow divider kit for more cleaning power.",
      specs: [
        '3007-48: 0° front 1/8" jet; 14 to 40 GPM',
        '3007-58: 3 front 1/8" jets at 4°; 40 to 85 GPM',
        "Flat heat-treated 4140 steel design",
        '1/2" FNPT inlet; size: 1.5" × 4"',
        "Replaceable skid feet and upper cages",
        "Optional: flow divider kit to pair two nozzles",
      ],
      apps: ["Storm mains and culverts", "Heavy debris and mud", "Production cleaning"],
      incl: ["Nozzle of the selected model"],
    },
  }),
  ficha({
    slug: "boquilla-red-dawg-chisel",
    sku: "RD-3007-41",
    category: "boquillas",
    fotos: 2,
    kpis: { flow: gpm("14–85"), format: entrada('1/2" a 1"') },
    es: {
      name: "Boquilla de cincel Red Dawg® Chisel",
      summary: "Boquilla clásica con cuatro chorros al frente para romper obstrucciones orgánicas y grasa.",
      description:
        "Un clásico de la industria hecho con acero estadounidense. Sus cuatro chorros al frente destrozan obstrucciones orgánicas y acumulaciones de grasa para recuperar el flujo rápido.\n\n" +
        "Viene en tres tamaños. Con tapones opcionales en los chorros frontales se convierte en boquilla de empuje para colector.",
      specs: [
        '3007-41: entrada de 1/2" FNPT; 1.5" × 4"; de 14 a 25 GPM',
        '3007-49: entrada de 3/4" FNPT; 2.3" × 4.5"; de 30 a 50 GPM',
        '3007-42: entrada de 1" FNPT; 3" × 5"; de 30 a 85 GPM',
        "Acero al carbón tratado térmicamente",
        "1 chorro frontal a 0° y 3 frontales en ángulo",
        "6 chorros traseros a 15°",
        "Tapones frontales opcionales para usarla como boquilla de empuje",
      ],
      apps: ["Obstrucciones orgánicas y grasa", "Laterales y servicios", "Colectores sanitarios y pluviales"],
      incl: ["Boquilla del tamaño elegido"],
    },
    en: {
      name: "Red Dawg® Chisel Nozzle",
      summary: "Classic nozzle with four forward jets to break up organic blockages and grease.",
      description:
        "An industry classic made with American steel. Its four forward jets tear up organic blockages and grease buildup to get you back to full flow quickly.\n\n" +
        "It comes in three sizes. With optional front plugs it becomes a mainline thrust nozzle.",
      specs: [
        '3007-41: 1/2" FNPT inlet; 1.5" × 4"; 14 to 25 GPM',
        '3007-49: 3/4" FNPT inlet; 2.3" × 4.5"; 30 to 50 GPM',
        '3007-42: 1" FNPT inlet; 3" × 5"; 30 to 85 GPM',
        "Heat-treated carbon steel",
        "1 front jet at 0° and 3 angled front jets",
        "6 rear jets at 15°",
        "Optional front plugs to use it as a thrust nozzle",
      ],
      apps: ["Organic blockages and grease", "Laterals and service lines", "Sanitary and storm mains"],
      incl: ["Nozzle of the selected size"],
    },
  }),
  ficha({
    slug: "boquilla-red-dawg-sand-hog",
    sku: "RD-3007-138",
    category: "boquillas",
    fotos: 2,
    kpis: { flow: gpm("14–85"), format: entrada('3/4" o 1"') },
    es: {
      name: "Boquilla Red Dawg® Sand Hog",
      summary: "Boquilla ligera de aluminio para líneas débiles, con arena o con mucha pendiente.",
      description:
        "Su cuerpo de aluminio hace a la Sand Hog muy ligera, así que sirve para limpiar líneas débiles, llenas de arena, con mucha pendiente o para limpieza sanitaria general. Es muy usada donde las líneas acumulan arena.\n\n" +
        'Se fabrica con entradas de 1", 3/4", 1/2" y 3/8", para que haya una Sand Hog para cada jetter.',
      specs: [
        '3007-138: entrada de 3/4" FNPT; 2.3" × 6"; 3 lb; de 14 a 50 GPM',
        '3007-148: entrada de 1" FNPT; 3" × 9"; 5 lb; de 30 a 85 GPM',
        "También hay series de 1/2\" y 3/8\" (3007-118 y 3007-128)",
        "Cuerpo de aluminio anodizado",
        'Chorro frontal a 0° de 1/8" FNPT; 8 chorros traseros de 1/8" FNPT a 15°',
        "Conductos internos Tier III",
      ],
      apps: ["Líneas con arena", "Líneas débiles o con mucha pendiente", "Limpieza de producción"],
      incl: ["Boquilla del modelo elegido"],
    },
    en: {
      name: "Red Dawg® Sand Hog Nozzle",
      summary: "Light aluminum nozzle for weak lines, sand-filled lines and steep grades.",
      description:
        "Its aluminum body makes the Sand Hog very light, so it suits weak lines, lines full of sand, steep grades or general sanitary cleaning. It is a favorite where lines collect sand.\n\n" +
        'It is made with 1", 3/4", 1/2" and 3/8" inlets, so there is a Sand Hog for every jetter.',
      specs: [
        '3007-138: 3/4" FNPT inlet; 2.3" × 6"; 3 lb; 14 to 50 GPM',
        '3007-148: 1" FNPT inlet; 3" × 9"; 5 lb; 30 to 85 GPM',
        '1/2" and 3/8" series also available (3007-118 and 3007-128)',
        "Anodized aluminum body",
        '0° front 1/8" FNPT jet; 8 rear 1/8" FNPT jets at 15°',
        "Tier III internal porting",
      ],
      apps: ["Sandy lines", "Weak lines or steep grades", "Production cleaning"],
      incl: ["Nozzle of the selected model"],
    },
  }),
  ficha({
    slug: "boquilla-red-dawg-hot-dawg",
    sku: "RD-3007-143",
    category: "boquillas",
    fotos: 2,
    kpis: { flow: gpm("14–85"), format: entrada('3/4" o 1"') },
    es: {
      name: "Boquilla Red Dawg® Hot Dawg",
      summary: "Boquilla pesada de mucho empuje para colectores sanitarios y pluviales.",
      description:
        "La Hot Dawg reúne lo que más piden los operadores: mucho empuje y bastante peso. Sus chorros de empuje de ángulo bajo evitan que se levante en la línea.\n\n" +
        "Está hecha de acero aleado tratado térmicamente para durar muchos años, y sus insertos reemplazables permiten ajustarla a tu sistema de agua.",
      specs: [
        '3007-143: acero aleado; entrada de 3/4" FNPT; 2.3" × 9"; 10 lb; de 14 a 50 GPM',
        '3007-147: acero inoxidable 304; entrada de 1" FNPT; 3" × 9"; 14 lb; de 40 a 85 GPM',
        "Chorro frontal a 0° (3007-143) o 3 frontales a 4° (3007-147)",
        "6 chorros traseros a 15°, con insertos reemplazables",
        "Planos para llave en la parte trasera",
      ],
      apps: ["Colectores sanitarios y pluviales", "Tramos donde se necesita mucho empuje"],
      incl: ["Boquilla del modelo elegido"],
    },
    en: {
      name: "Red Dawg® Hot Dawg Nozzle",
      summary: "Heavy, high-thrust nozzle for sanitary and storm mains.",
      description:
        "The Hot Dawg brings together what operators ask for most: plenty of thrust and plenty of weight. Its low-angle thrust jets keep it from lifting in the line.\n\n" +
        "It is made from heat-treated alloy steel for a long service life, and its replaceable inserts let you set it up for your water system.",
      specs: [
        '3007-143: alloy steel; 3/4" FNPT inlet; 2.3" × 9"; 10 lb; 14 to 50 GPM',
        '3007-147: 304 stainless steel; 1" FNPT inlet; 3" × 9"; 14 lb; 40 to 85 GPM',
        "0° front jet (3007-143) or 3 front jets at 4° (3007-147)",
        "6 rear jets at 15°, with replaceable inserts",
        "Rear wrench flats",
      ],
      apps: ["Sanitary and storm mains", "Runs that need a lot of thrust"],
      incl: ["Nozzle of the selected model"],
    },
  }),
  ficha({
    slug: "boquilla-red-dawg-bulkhead",
    sku: "RD-3007-249",
    category: "boquillas",
    fotos: 2,
    kpis: { flow: gpm("25–120") },
    es: {
      name: "Boquilla Red Dawg® Bulkhead para colector pluvial",
      summary: "Boquilla tipo limpiador de piso para colectores grandes y alcantarillas con mucho sedimento.",
      description:
        "La Bulkhead limpia colectores de cualquier diámetro: es un limpiador de piso que barre el sedimento del fondo con hasta 14 chorros traseros. Hay una versión de 8 chorros para jetters de 3/4\" y otra de 14 chorros para equipos grandes.\n\n" +
        "No tiene soldaduras: placas de acero inoxidable atornilladas a un múltiple de aluminio anodizado, así que cada pieza se puede cambiar si se desgasta. Se le pueden agregar pesas para mantenerla en tubos redondos grandes.",
      specs: [
        "3007-249: 8 chorros traseros; de 25 a 50 GPM; 33 lb",
        "3007-250: 14 chorros traseros; de 60 a 120 GPM; 53 lb",
        "Placas de acero inoxidable atornilladas sobre múltiple de aluminio anodizado, sin soldaduras",
        "Placas de AR400 a pedido",
        "Insertos EST traseros reemplazables",
        "Pesas adicionales disponibles",
      ],
      apps: ["Colectores pluviales grandes", "Alcantarillas de cajón", "Líneas con mucho sedimento"],
      incl: ["Boquilla del modelo elegido"],
    },
    en: {
      name: "Red Dawg® Bulkhead Stormwater Nozzle",
      summary: "Floor-cleaner nozzle for large mains and culverts with heavy sediment.",
      description:
        "The Bulkhead takes on pipes of any diameter: it is a floor cleaner that sweeps sediment off the invert with up to 14 rear jets. There is an 8-jet version for 3/4\" jetters and a 14-jet version for large units.\n\n" +
        "It has no weldments: stainless steel plates bolted to an anodized aluminum manifold, so every piece can be replaced as it wears. Extra weights are available to keep it in large round pipe.",
      specs: [
        "3007-249: 8 rear jets; 25 to 50 GPM; 33 lb",
        "3007-250: 14 rear jets; 60 to 120 GPM; 53 lb",
        "Stainless steel plates bolted to an anodized aluminum manifold, no welds",
        "AR400 plates on request",
        "Replaceable rear EST inserts",
        "Extra weights available",
      ],
      apps: ["Large storm mains", "Box culverts", "Lines with heavy sediment"],
      incl: ["Nozzle of the selected model"],
    },
  }),
  ficha({
    slug: "boquilla-red-dawg-triple-tap",
    sku: "RD-3007-198TT",
    category: "boquillas",
    fotos: 1,
    kpis: { format: { es: 'Sistemas de 1/2" y 3/4"', en: '1/2" and 3/4" systems' } },
    es: {
      name: "Boquilla Red Dawg® Triple Tap",
      summary: "Boquilla para laterales con tres chorros EST centrados que golpean directo la obstrucción.",
      description:
        "La Triple Tap trabaja de forma parecida a la Lateral Knife, pero lanza un golpe más directo hacia el centro de la línea con tres chorros EST centrados, muy potentes contra la obstrucción.\n\n" +
        "Se fabrica para sistemas de 3/4\" y 1/2\", y es ideal para laterales y líneas de servicio de diámetro chico que dan problemas.",
      specs: ["Serie 3007-198TT", "3 chorros EST centrados al frente", 'Para sistemas de agua de 1/2" y 3/4"'],
      apps: ["Laterales y líneas de servicio", "Obstrucciones en líneas de diámetro chico"],
      incl: ["Boquilla Triple Tap"],
    },
    en: {
      name: "Red Dawg® Triple Tap Nozzle",
      summary: "Lateral nozzle with three centered EST jets that hit the blockage head-on.",
      description:
        "The Triple Tap works much like the Lateral Knife but delivers a more direct blast toward the center of the line with three centered EST jets that hit the blockage hard.\n\n" +
        "It is made for 3/4\" and 1/2\" systems and is ideal for troublesome laterals and small-diameter service lines.",
      specs: ["3007-198TT series", "3 centered forward EST jets", 'For 1/2" and 3/4" water systems'],
      apps: ["Laterals and service lines", "Blockages in small-diameter lines"],
      incl: ["Triple Tap nozzle"],
    },
  }),
  ficha({
    slug: "boquilla-red-dawg-low-pro",
    sku: "RD-3007-71",
    category: "boquillas",
    fotos: 2,
    kpis: { flow: gpm("14–85"), format: entrada('1/2" a 1"') },
    es: {
      name: "Boquilla de perfil bajo Red Dawg® Low Pro",
      summary: "Boquilla de perfil bajo para registros y obstrucciones: pasa codos sin atorarse.",
      description:
        "La Low Pro es muy buena para trabajo de registros y destapes. Sus tres chorros al frente atacan cualquier obstáculo, y su perfil bajo evita atorones en codos y cambios de dirección.\n\n" +
        "Los seis chorros traseros a 30° dejan las paredes limpias y se pueden reemplazar cuando se desgastan.",
      specs: [
        'Serie 71 (cuerpo de 1/2"): 1.13" × 1.5"; de 14 a 25 GPM',
        'Serie 72 (cuerpo de 3/4"): 1.5" × 2"; de 40 a 50 GPM',
        'Serie 73 (cuerpo de 1"): 1.75" × 2"; de 60 a 85 GPM',
        "Acero al carbón; peso menor a 1 lb",
        "3 chorros frontales M6 a 10°; 6 chorros traseros M6 a 30°",
      ],
      apps: ["Registros y laterales", "Destape de obstrucciones", "Líneas con codos"],
      incl: ["Boquilla de la serie elegida"],
    },
    en: {
      name: "Red Dawg® Low Pro Nozzle",
      summary: "Low-profile nozzle for cleanouts and stoppages that gets through bends without hanging up.",
      description:
        "The Low Pro is excellent for cleanout and stoppage work. Its three forward jets go after any obstacle, and its low profile avoids hang-ups at elbows and bends.\n\n" +
        "The six rear jets at 30° leave the walls clean and can be replaced when worn.",
      specs: [
        '71 series (1/2" body): 1.13" × 1.5"; 14 to 25 GPM',
        '72 series (3/4" body): 1.5" × 2"; 40 to 50 GPM',
        '73 series (1" body): 1.75" × 2"; 60 to 85 GPM',
        "Carbon steel; under 1 lb",
        "3 front M6 jets at 10°; 6 rear M6 jets at 30°",
      ],
      apps: ["Cleanouts and laterals", "Stoppage clearing", "Lines with bends"],
      incl: ["Nozzle of the selected series"],
    },
  }),
  ficha({
    slug: "boquillas-red-dawg-button",
    sku: "RD-323-12",
    category: "boquillas",
    fotos: 2,
    kpis: { flow: gpm("14–60"), format: { es: 'Manguera de 3/4"', en: '3/4" hose' } },
    es: {
      name: "Boquillas Red Dawg® serie Button",
      summary: "Boquillas pequeñas y económicas de acero al carbón, en cuatro patrones de chorro.",
      description:
        "Las Button son boquillas sencillas, económicas y muy pequeñas que no deben faltar en ningún jetter. Son de acero al carbón, que dura más que el acero inoxidable de otras marcas.\n\n" +
        "Hay cuatro patrones: Standard (6 traseros y 1 frontal), AXE (6 traseros y 3 frontales en línea), Super (12 traseros) e ICE (6 traseros y 3 frontales concentrados al frente).",
      specs: [
        "Serie 323-12 para manguera de 3/4\"",
        "Standard 323-12: 6 chorros traseros a 30° y 1 frontal",
        "AXE 323-12.AXE: 6 traseros y 3 frontales en línea",
        "Super 323-12.SUP: 12 chorros traseros",
        "ICE 323-12.ICE: 6 traseros y 3 frontales concentrados",
        'Acero al carbón; 1.8" × 1.8"; menos de 1 lb',
        "Caudal: de 14 a 60 GPM",
      ],
      apps: ["Limpieza general de colectores y laterales", "Boquilla de repuesto para cualquier jetter"],
      incl: ["Boquilla del patrón elegido"],
    },
    en: {
      name: "Red Dawg® Button Series Nozzles",
      summary: "Small, low-cost carbon steel nozzles in four jet patterns.",
      description:
        "Button nozzles are simple, low-cost and very small, a must for any jetter. They are carbon steel, which lasts longer than the stainless steel used by others.\n\n" +
        "There are four patterns: Standard (6 rear and 1 front), AXE (6 rear and 3 front in line), Super (12 rear) and ICE (6 rear and 3 front concentrated at the nose).",
      specs: [
        '323-12 series for 3/4" hose',
        "Standard 323-12: 6 rear jets at 30° and 1 front",
        "AXE 323-12.AXE: 6 rear and 3 front in line",
        "Super 323-12.SUP: 12 rear jets",
        "ICE 323-12.ICE: 6 rear and 3 front concentrated",
        'Carbon steel; 1.8" × 1.8"; under 1 lb',
        "Flow: 14 to 60 GPM",
      ],
      apps: ["General cleaning of mains and laterals", "Spare nozzle for any jetter"],
      incl: ["Nozzle in the selected pattern"],
    },
  }),
  ficha({
    slug: "boquilla-red-dawg-aluminum-sand",
    sku: "RD-3007-322",
    category: "boquillas",
    fotos: 2,
    kpis: { flow: gpm("30–85"), format: entrada('3/4" o 1"') },
    es: {
      name: "Boquilla Red Dawg® Aluminum Sand",
      summary: "Boquilla de aluminio con nariz inclinada para sacar arena, gravilla y grava acumuladas.",
      description:
        "La Aluminum Sand está hecha para limpieza de producción en líneas con arena, gravilla y grava. Su nariz inclinada se desliza sobre el material acumulado y sus ocho chorros traseros a 25° lo arrastran de regreso.\n\n" +
        "Es de aluminio 6061-T6 maquinado de una sola pieza, pesa solo 5 lb y se puede mejorar con insertos de mayor rendimiento.",
      specs: [
        "Serie 3007-322 para manguera de 1\" o 3/4\"",
        "Aluminio 6061-T6 maquinado",
        '8 chorros traseros de 1/8" a 25°; 1 chorro frontal de 1/8" a 0°',
        'Medidas: 4" de diámetro × 5" de largo; peso: 5 lb',
        "Caudal: de 30 a 85 GPM",
        "Insertos mejorados opcionales",
      ],
      apps: ["Arena, gravilla y grava", "Limpieza de producción", "Colectores pluviales"],
      incl: ["Boquilla Aluminum Sand"],
    },
    en: {
      name: "Red Dawg® Aluminum Sand Nozzle",
      summary: "Aluminum nozzle with a sloped nose for removing built-up sand, grit and gravel.",
      description:
        "The Aluminum Sand is built for production cleaning in lines with sand, grit and gravel. Its sloped nose rides over the buildup while its eight rear jets at 25° pull it back.\n\n" +
        "It is machined from billet 6061-T6 aluminum, weighs only 5 lb and can be upgraded with higher-performance inserts.",
      specs: [
        '3007-322 series for 1" or 3/4" hose',
        "Billet 6061-T6 aluminum",
        '8 rear 1/8" jets at 25°; 1 front 1/8" jet at 0°',
        'Size: 4" diameter × 5" long; weight: 5 lb',
        "Flow: 30 to 85 GPM",
        "Optional insert upgrades",
      ],
      apps: ["Sand, grit and gravel", "Production cleaning", "Storm mains"],
      incl: ["Aluminum Sand nozzle"],
    },
  }),
  ficha({
    slug: "cortador-de-raices-red-dawg-kraken",
    sku: "RD-311-16",
    category: "boquillas",
    fotos: 2,
    kpis: { flow: gpm("40–60"), format: { es: 'Manguera de 3/4" o 1"', en: '3/4" or 1" hose' } },
    es: {
      name: "Kit cortador de raíces Red Dawg® Kraken",
      summary: 'Cortador de raíces con eje reforzado y cuchillas reemplazables, para líneas de 6" a 12".',
      description:
        "El Kraken es una plataforma nueva para cortar raíces. Su eje principal está reforzado para que no se doble, y si las cuchillas se dañan se cambian fácilmente con tornillería de 1/4-20 (hay tres tamaños de cuchilla).\n\n" +
        'Quita la complicación de armar y mantener un cortador de raíces. Está diseñado para líneas de 6" a 12".',
      specs: [
        "Serie 311-16 para manguera de 1\" y 3/4\"",
        "Cuerpo de acero al carbón con eje reforzado",
        "Cuchillas para raíces reemplazables en 3 tamaños, con tornillería de 1/4-20",
        "Peso: 13 lb",
        "Caudal: de 40 a 60 GPM",
        'Líneas de 6" a 12"',
      ],
      apps: ["Corte de raíces en laterales y colectores", "Obstrucciones"],
      incl: ["Kit cortador Kraken con cuchillas"],
    },
    en: {
      name: "Red Dawg® Kraken Root Cutter Kit",
      summary: 'Root cutter with a reinforced spindle and replaceable knives, for 6" to 12" lines.',
      description:
        "The Kraken is a new root-cutting platform. Its main spindle is reinforced so it will not bend, and if the knives get torn up they swap out easily with 1/4-20 hardware (three knife sizes are available).\n\n" +
        'It takes the complexity out of root cutter setup and maintenance. It is designed for 6" to 12" lines.',
      specs: [
        '311-16 series for 1" and 3/4" hose',
        "Carbon steel body with reinforced spindle",
        "Replaceable root knives in 3 sizes, with 1/4-20 hardware",
        "Weight: 13 lb",
        "Flow: 40 to 60 GPM",
        '6" to 12" lines',
      ],
      apps: ["Root cutting in laterals and mains", "Stoppages"],
      incl: ["Kraken cutter kit with knives"],
    },
  }),
  ficha({
    slug: "boquilla-red-dawg-drilled",
    sku: "RD-3007-81",
    category: "boquillas",
    fotos: 1,
    kpis: { flow: gpm("18–80") },
    es: {
      name: "Boquillas taladradas Red Dawg® Drilled",
      summary: "Boquillas sencillas de acero 4140 con seis chorros traseros a 30°, en varios tamaños.",
      description:
        "Las Drilled son boquillas de una pieza en acero al carbón 4140 con acabado de óxido negro: seis chorros traseros a 30° y un chorro frontal opcional.\n\n" +
        "Son una opción práctica y económica para limpieza general con jetters de 18 a 80 GPM.",
      specs: [
        "Series 3007-81, 3007-82 y 3007-83",
        "Acero al carbón 4140 de una pieza, con óxido negro",
        "6 chorros traseros a 30°; chorro frontal opcional",
        "Planos para herramienta",
        "Caudal: de 18 a 80 GPM",
      ],
      apps: ["Limpieza general de colectores y laterales"],
      incl: ["Boquilla de la serie elegida"],
    },
    en: {
      name: "Red Dawg® Drilled Nozzles",
      summary: "Simple 4140 steel nozzles with six rear jets at 30°, in several sizes.",
      description:
        "Drilled nozzles are one-piece 4140 carbon steel with a black oxide finish: six rear jets at 30° and an optional front jet.\n\n" +
        "They are a practical, economical choice for general cleaning on 18 to 80 GPM jetters.",
      specs: [
        "3007-81, 3007-82 and 3007-83 series",
        "One-piece 4140 carbon steel, black oxide",
        "6 rear jets at 30°; optional front jet",
        "Tool flats",
        "Flow: 18 to 80 GPM",
      ],
      apps: ["General cleaning of mains and laterals"],
      incl: ["Nozzle of the selected series"],
    },
  }),
  ficha({
    slug: "boquilla-red-dawg-pusher",
    sku: "RD-3007-74",
    category: "boquillas",
    fotos: 1,
    kpis: { flow: gpm("12–25"), format: { es: 'Sistemas de 1/2"', en: '1/2" systems' } },
    es: {
      name: "Boquilla Red Dawg® Pusher",
      summary: 'Boquilla de chorros solo al frente que se empuja a mano hasta la obstrucción, para líneas de 3" y 4".',
      description:
        "La Pusher no tiene chorros de empuje: se empuja a mano con la manguera hasta llegar a la obstrucción y ahí se le da presión. Sus siete chorros al frente atacan el tapón directamente.\n\n" +
        'Es para líneas de 3" y 4" con sistemas de agua de 1/2" (hay kits de manguera para adaptarla desde 3/4").',
      specs: [
        "Serie 3007-74; una pieza con óxido negro",
        '7 chorros al frente y 1 chorro frontal reemplazable; sin chorros traseros',
        'Cuerpo de 1.6" de diámetro; conductos internos Tier II',
        "Caudal: de 12 a 25 GPM; solo sistemas de 1/2\"",
        'Líneas de 3" y 4"',
      ],
      apps: ["Obstrucciones en líneas de 3\" y 4\"", "Destapes desde el registro"],
      incl: ["Boquilla Pusher"],
    },
    en: {
      name: "Red Dawg® Pusher Nozzle",
      summary: 'Forward-only nozzle you push by hand to the blockage, for 3" and 4" lines.',
      description:
        "The Pusher has no rear thrust: you push it by hand on the hose until it reaches the blockage, then apply pressure. Its seven forward jets attack the plug directly.\n\n" +
        'It is for 3" and 4" lines on 1/2" water systems (hose kits adapt it from 3/4").',
      specs: [
        "3007-74 series; one piece, black oxide",
        "7 forward jets and 1 replaceable front jet; no rear jets",
        '1.6" diameter body; Tier II internal porting',
        'Flow: 12 to 25 GPM; 1/2" systems only',
        '3" and 4" lines',
      ],
      apps: ['Blockages in 3" and 4" lines', "Clearing from the cleanout"],
      incl: ["Pusher nozzle"],
    },
  }),
  ficha({
    slug: "boquilla-red-dawg-drain-fighter",
    sku: "RD-DRAIN-FIGHTER",
    category: "boquillas",
    fotos: 1,
    kpis: { pressure: { es: "Hasta 4,000 PSI", en: "Up to 4,000 PSI" }, flow: gpm("6–18"), format: { es: 'Sistemas de 3/8" y 1/2"', en: '3/8" and 1/2" systems' } },
    es: {
      name: "Boquilla Red Dawg® Drain Fighter",
      summary: 'Boquilla oscilante de acero inoxidable para destapar drenajes de 3" a 12", de hasta 4,000 PSI.',
      description:
        "La Drain Fighter tiene un chorro frontal giratorio oscilante que barre la obstrucción, y cuatro chorros traseros reemplazables que la empujan por la línea. Sirve para muchos tipos de tapones en drenajes de 3\" a 12\".\n\n" +
        "Su cuerpo es de acero inoxidable maquinado, está hecha para hasta 4,000 PSI y se reconstruye en campo.",
      specs: [
        "Cuerpo de acero inoxidable maquinado",
        'Chorro frontal giratorio oscilante a unos 30° (cuerpo de 1/2") o 24° (cuerpo de 3/8")',
        "4 chorros traseros reemplazables",
        'Sistemas de 1/2": 12, 15 o 18 GPM; sistemas de 3/8": 6 o 9 GPM',
        "Presión de hasta 4,000 PSI",
        'Drenajes de 3" a 12"; reconstruible en campo',
      ],
      apps: ["Drenajes tapados residenciales y comerciales", "Jetters chicos de 3/8\" y 1/2\""],
      incl: ["Boquilla Drain Fighter"],
    },
    en: {
      name: "Red Dawg® Drain Fighter Nozzle",
      summary: 'Oscillating stainless steel nozzle for clearing 3" to 12" drains, rated up to 4,000 PSI.',
      description:
        "The Drain Fighter has an oscillating rotating front jet that sweeps the blockage and four replaceable rear jets that drive it down the line. It handles many kinds of clogs in 3\" to 12\" drains.\n\n" +
        "Its body is machined stainless steel, it is rated up to 4,000 PSI and it is field-rebuildable.",
      specs: [
        "Machined stainless steel body",
        'Oscillating rotating front jet at about 30° (1/2" body) or 24° (3/8" body)',
        "4 replaceable rear jets",
        '1/2" systems: 12, 15 or 18 GPM; 3/8" systems: 6 or 9 GPM',
        "Rated up to 4,000 PSI",
        '3" to 12" drains; field-rebuildable',
      ],
      apps: ["Clogged residential and commercial drains", 'Small 3/8" and 1/2" jetters'],
      incl: ["Drain Fighter nozzle"],
    },
  }),
  ficha({
    slug: "boquilla-red-dawg-lateral-knife",
    sku: "RD-3007-198",
    category: "boquillas",
    fotos: 1,
    kpis: { format: entrada('1/2"') },
    es: {
      name: "Boquilla Red Dawg® Lateral Knife",
      summary: "Boquilla de acero inoxidable con tres chorros al frente para destapar laterales y juntas obstruidas.",
      description:
        "La Lateral Knife abre laterales y quita obstrucciones en las juntas. Sus tres chorros al frente usan insertos EST de flujo enderezado que dan un chorro muy concentrado.\n\n" +
        "Su cuerpo es de acero inoxidable con entrada de 1/2\" NPT. No se recomienda para tramos de más de 600 ft.",
      specs: [
        "Serie 3007-198 (también 3007-198TQ)",
        "Cuerpo de acero inoxidable",
        "3 chorros al frente con insertos EST",
        'Entrada de 1/2" NPT',
        "No recomendada para tramos de más de 600 ft",
      ],
      apps: ["Laterales", "Obstrucciones en juntas"],
      incl: ["Boquilla Lateral Knife"],
    },
    en: {
      name: "Red Dawg® Lateral Knife Nozzle",
      summary: "Stainless steel nozzle with three forward jets for clearing laterals and joint obstructions.",
      description:
        "The Lateral Knife opens laterals and removes obstructions at the joints. Its three forward jets use flow-straightened EST inserts for a very concentrated stream.\n\n" +
        "Its body is stainless steel with a 1/2\" NPT inlet. It is not recommended for runs over 600 ft.",
      specs: [
        "3007-198 series (also 3007-198TQ)",
        "Stainless steel body",
        "3 forward jets with EST inserts",
        '1/2" NPT inlet',
        "Not recommended for runs over 600 ft",
      ],
      apps: ["Laterals", "Joint obstructions"],
      incl: ["Lateral Knife nozzle"],
    },
  }),
  // ------------------------------------------------------------------ Cámaras para jetter
  ficha({
    slug: "camara-para-jetter-red-dawg-scout",
    sku: "RD-102.9KIT",
    category: "alcantarillado",
    fotos: 2,
    kpis: { flow: gpm("30–85"), format: entrada('1"') },
    es: {
      name: "Cámara para jetter Red Dawg® Scout",
      summary: "Boquilla con cámara de acción integrada que graba la línea mientras limpias, con anillo de LED de 8 horas.",
      description:
        "La Scout es una boquilla con cámara: lleva una cámara de acción protegida dentro de un cuerpo de aluminio anodizado tipo III, con un anillo de LED recargable de 150 lúmenes que dura unas 8 horas. Grabas la línea mientras limpias y revisas el video al terminar (no transmite en vivo).\n\n" +
        'Está diseñada para colectores de 6" y 8", con placas de aletas intercambiables para otros tamaños. Se vende como kit completo, con estuche, dos cámaras y dos juegos de aletas.',
      specs: [
        "Kit serie 102.9; cuerpo de aluminio anodizado tipo III",
        "Anillo de LED de 150 lúmenes con batería sellada recargable (unas 8 horas)",
        "Bolsa integrada que protege la cámara",
        "Placas de aletas intercambiables para distintos tamaños de tubería",
        '6 puertos traseros de 1/8" FNPT a 15°',
        'Entrada de 1" FNPT; medidas: 4" × 8"; peso: 7 lb',
        "Caudal: de 30 a 85 GPM",
        "Sin video en vivo: la grabación se revisa al terminar",
      ],
      apps: ["Evaluación e inspección de colectores", "Documentación de limpieza (CMOM)", "Limpieza general"],
      incl: ["Cuerpo Scout", "Estuche resistente al agua", "2 cámaras de acción y 2 memorias SD", "Cables de carga", "2 juegos de aletas", 'Llave Allen de 3/16"', "Manual"],
    },
    en: {
      name: "Red Dawg® Scout Jet Camera",
      summary: "Nozzle with a built-in action camera that records the line while you clean, with an 8-hour LED ring.",
      description:
        "The Scout is a camera nozzle: it carries a protected action camera inside a Type III anodized aluminum body, with a rechargeable 150-lumen LED ring that lasts about 8 hours. You record the line while you clean and review the footage afterward (no live video).\n\n" +
        'It is designed for 6" and 8" mains, with interchangeable fin plates for other sizes. It is sold as a complete kit with a case, two cameras and two sets of fins.',
      specs: [
        "102.9 series kit; Type III anodized aluminum body",
        "150-lumen LED ring with sealed rechargeable battery (about 8 hours)",
        "Integrated pocket that protects the camera",
        "Interchangeable fin plates for different pipe sizes",
        '6 rear 1/8" FNPT ports at 15°',
        '1" FNPT inlet; size: 4" × 8"; weight: 7 lb',
        "Flow: 30 to 85 GPM",
        "No live video: footage is reviewed afterward",
      ],
      apps: ["Main line evaluation and inspection", "Cleaning documentation (CMOM)", "General cleaning"],
      incl: ["Scout body", "Waterproof case", "2 action cameras and 2 SD cards", "Charging cables", "2 sets of fin skids", '3/16" Allen tool', "Manual"],
    },
  }),
  ficha({
    slug: "camara-para-jetter-red-dawg-scout-lite",
    sku: "RD-3007-102L",
    category: "alcantarillado",
    fotos: 2,
    kpis: { flow: { es: "Desde 18 GPM", en: "18+ GPM" }, format: { es: 'Líneas de 6"–15"', en: '6"–15" lines' } },
    es: {
      name: "Cámara para jetter Red Dawg® Scout Lite",
      summary: 'Versión sencilla y económica de la Scout para líneas de 6" a 15", para sistemas de 1/2" y 3/4".',
      description:
        "La Scout Lite da acceso sencillo y económico a la inspección con jetter en la mayoría de las líneas sanitarias y pluviales de 6\" a 15\". Una cámara de acción resistente al agua va protegida y centrada dentro del cuerpo de aluminio, iluminada por lámparas LED a prueba de agua que usan pilas AAA.\n\n" +
        "Funciona con cualquier jetter de 18 GPM o más, en sistemas de 1/2\" y 3/4\". Como la Scout, graba para revisar después; no transmite en vivo.",
      specs: [
        "Serie 3007-102L; cuerpo de aluminio anodizado",
        "Lámparas LED tipo pluma a prueba de agua (IP67) con pilas AAA",
        'Placas de aletas reemplazables; 6 insertos traseros de 1/16" NPT a 15° (mejora EST opcional)',
        'Para sistemas de 1/2" y 3/4"; desde 18 GPM',
        'Líneas de 6" a 15"',
        "Opcional: patín de aletas con ruedas 3007-102.9WK12",
        "Sin video en vivo",
      ],
      apps: ["Inspección económica de colectores", "Documentación de limpieza"],
      incl: ["Cuerpo Scout Lite con lámparas"],
    },
    en: {
      name: "Red Dawg® Scout Lite Jet Camera",
      summary: 'Simple, affordable version of the Scout for 6" to 15" lines, for 1/2" and 3/4" systems.',
      description:
        "The Scout Lite offers simple, affordable jet camera access to most sanitary and storm lines from 6\" to 15\". A waterproof action camera is protected and centered inside the aluminum body, lit by waterproof LED lights that run on AAA batteries.\n\n" +
        "It works with any jetter of 18 GPM or more, on 1/2\" and 3/4\" systems. Like the Scout, it records for later review; there is no live video.",
      specs: [
        "3007-102L series; anodized aluminum body",
        "Waterproof (IP67) LED pen lights running on AAA batteries",
        'Replaceable fin plates; 6 rear 1/16" NPT inserts at 15° (optional EST upgrade)',
        'For 1/2" and 3/4" systems; 18 GPM and up',
        '6" to 15" lines',
        "Optional: 3007-102.9WK12 wheeled fin skid",
        "No live video",
      ],
      apps: ["Affordable main line inspection", "Cleaning documentation"],
      incl: ["Scout Lite body with lights"],
    },
  }),
  // ------------------------------------------------------------------ Hidroexcavación
  ficha({
    slug: "puntas-red-dawg-hydro-x",
    sku: "RD-200",
    category: "succion-cono",
    fotos: 1,
    kpis: { pressure: { es: "Hasta 3,200 PSI", en: "Up to 3,200 PSI" }, flow: gpm("1–25"), format: entrada('1/2"') },
    es: {
      name: "Puntas para hidroexcavación Red Dawg® Hydro X",
      summary: "Puntas de acero inoxidable con insertos EST para hidroexcavación, de uno o tres chorros.",
      description:
        "Las puntas Hydro X están maquinadas en acero inoxidable y usan insertos EST muy eficientes, lo que les da mucha fuerza de corte para hidroexcavar con menos agua.\n\n" +
        "Hay versión de un chorro y de tres chorros, ambas con entrada de 1/2\" FNPT y planos para llave. La de tres chorros se puede reducir para lanzas de 3/8\".",
      specs: [
        "200-1 (un chorro): chorro frontal a 0°; de 1 a 10.5 GPM",
        "200-3 (tres chorros): 3 chorros frontales a 4°; de 1 a 25 GPM",
        "Acero inoxidable; insertos EST reemplazables",
        'Entrada de 1/2" FNPT; medidas: 1.5" × 4"',
        "Presión máxima: 3,200 PSI",
      ],
      apps: ["Hidroexcavación", "Limpieza de superficies", "Limpieza al terminar la obra"],
      incl: ["Punta del modelo elegido"],
    },
    en: {
      name: "Red Dawg® Hydro X Hydro-Excavation Tips",
      summary: "Stainless steel hydro-excavation tips with EST inserts, in single-jet or three-jet versions.",
      description:
        "Hydro X tips are machined from stainless steel and use very efficient EST inserts, giving them strong cutting power to dig with less water.\n\n" +
        "There are single-jet and three-jet versions, both with a 1/2\" FNPT inlet and wrench flats. The three-jet tip can be reduced to fit a 3/8\" lance.",
      specs: [
        "200-1 (single jet): 0° front jet; 1 to 10.5 GPM",
        "200-3 (triple jet): 3 front jets at 4°; 1 to 25 GPM",
        "Stainless steel; replaceable EST inserts",
        '1/2" FNPT inlet; size: 1.5" × 4"',
        "Maximum pressure: 3,200 PSI",
      ],
      apps: ["Hydro excavation", "Surface cleaning", "Job cleanup"],
      incl: ["Tip of the selected model"],
    },
  }),
  ficha({
    slug: "boquilla-rotativa-ripsaw-para-hidroexcavacion",
    sku: "RD-3007-5900",
    category: "succion-cono",
    fotos: 2,
    marca: DEL_CATALOGO,
    es: {
      name: "Boquilla rotativa RipSaw para hidroexcavación",
      summary: "Boquilla turbo rotativa con patrón de cono, para hacer sondeos (potholing) con menos agua.",
      description:
        "La RipSaw es una boquilla turbo rotativa hecha para el trabajo rudo de la hidroexcavación. Su chorro en forma de cono es ideal para hacer sondeos (potholing): ahorra agua y excava más rápido.\n\n" +
        "Se ofrece en dos tamaños de orificio.",
      specs: ["Tamaño 6.0: número de parte 3007-5903", "Tamaño 12.0: número de parte 3007-5900", "Patrón de chorro en cono, rotativo"],
      apps: ["Sondeos (potholing)", "Hidroexcavación"],
      incl: ["Boquilla del tamaño elegido"],
    },
    en: {
      name: "RipSaw Rotating Hydro-Excavation Nozzle",
      summary: "Rotating turbo nozzle with a cone pattern for potholing with less water.",
      description:
        "The RipSaw is a rotating turbo nozzle built for the rugged hydro-excavation industry. Its cone-shaped flow pattern is ideal for potholing: it saves water and digs faster.\n\n" +
        "It comes in two orifice sizes.",
      specs: ["Size 6.0: part number 3007-5903", "Size 12.0: part number 3007-5900", "Rotating cone flow pattern"],
      apps: ["Potholing", "Hydro excavation"],
      incl: ["Nozzle of the selected size"],
    },
  }),
  ficha({
    slug: "boquillas-switchblade-para-hidroexcavacion",
    sku: "RD-3007-1779",
    category: "succion-cono",
    fotos: 1,
    marca: DEL_CATALOGO,
    es: {
      name: "Boquillas Switchblade™ para hidroexcavación",
      summary: "Boquillas de alto impacto que cortan la tierra más rápido usando mucho menos agua, de 1, 2 o 4 chorros.",
      description:
        "Las Switchblade™ están hechas para el trabajo pesado de la hidroexcavación: boquillas de alto impacto que cortan la tierra más rápido usando mucho menos agua. Sus insertos de flujo enderezado mejoran la calidad del chorro.\n\n" +
        "Hay tres versiones: Quad (cuatro chorros), Dual (dos chorros) y Ace (un chorro).",
      specs: ["Switchblade Quad (4 chorros): 3007-1779", "Switchblade Dual (2 chorros): 3007-2035", "Switchblade Ace (1 chorro): 3007-2036", "Insertos de flujo enderezado"],
      apps: ["Hidroexcavación", "Sondeos (potholing)"],
      incl: ["Boquilla del modelo elegido"],
    },
    en: {
      name: "Switchblade™ Hydro-Excavation Nozzles",
      summary: "High-impact nozzles that cut dirt faster with far less water, in 1, 2 or 4-jet versions.",
      description:
        "Switchblade™ nozzles are built for heavy-duty hydro excavation: high-impact nozzles that cut through dirt faster while using dramatically less water. Their flow-straightened insert pills improve stream quality.\n\n" +
        "There are three versions: Quad (four jets), Dual (two jets) and Ace (one jet).",
      specs: ["Switchblade Quad (4 jets): 3007-1779", "Switchblade Dual (2 jets): 3007-2035", "Switchblade Ace (1 jet): 3007-2036", "Flow-straightened inserts"],
      apps: ["Hydro excavation", "Potholing"],
      incl: ["Nozzle of the selected model"],
    },
  }),
  // ------------------------------------------------------------------ Accesorios para hidrolavado
  ficha({
    slug: "banco-de-prueba-de-boquillas-red-dawg",
    sku: "RD-3007-301",
    category: "accesorios",
    fotos: 2,
    es: {
      name: "Banco de prueba de boquillas Red Dawg® Demo Tube",
      summary: "Banco para probar y mostrar cualquier boquilla de forma segura, en el piso o montado en el enganche.",
      description:
        "El Demo Tube permite probar, demostrar y revisar el patrón de chorro de cualquier boquilla de forma segura: una placa de Lexan transparente separa al operador de los chorros de alta presión.\n\n" +
        "Se usa en el piso o montado en el enganche del vehículo, y se le puede agregar medidor de flujo, medidor de empuje y manómetro.",
      specs: [
        "Serie 3007-301",
        "Estructura de aluminio cortado con láser y poste roscado de aluminio",
        "Tornillería de acero inoxidable; barrera de Lexan transparente",
        "Uso en el piso o montado en el enganche",
        "Opcional: medidor de flujo, medidor de empuje y manómetro",
      ],
      apps: ["Prueba y evaluación de boquillas", "Demostraciones a clientes", "Capacitación de operadores"],
      incl: ["Banco de prueba Demo Tube"],
    },
    en: {
      name: "Red Dawg® Demo Tube Nozzle Test Stand",
      summary: "Stand for safely testing and demonstrating any nozzle, on the ground or hitch-mounted.",
      description:
        "The Demo Tube lets you test, demonstrate and inspect any nozzle's jet pattern safely: a clear Lexan barrier separates the operator from the high-pressure jets.\n\n" +
        "It works on the ground or mounted on the vehicle hitch, and can be fitted with a flow meter, thrust gauge and pressure gauge.",
      specs: [
        "3007-301 series",
        "Laser-cut aluminum structure with threaded aluminum post",
        "Stainless steel hardware; clear Lexan barrier",
        "Ground or hitch mounted",
        "Optional: flow meter, thrust gauge and pressure gauge",
      ],
      apps: ["Nozzle testing and evaluation", "Customer demonstrations", "Operator training"],
      incl: ["Demo Tube test stand"],
    },
  }),
  ficha({
    slug: "rodillos-protectores-de-manguera-red-dawg",
    sku: "RD-RODILLOS",
    category: "accesorios",
    fotos: 3,
    es: {
      name: "Rodillos protectores de manguera Red Dawg®",
      summary: "Rodillos para la boca del pozo, esquinas y coladeras que protegen la manguera del jetter.",
      description:
        "Estos rodillos evitan que la manguera del jetter se roce contra la boca del pozo, las esquinas y los bordes al trabajar, alargando su vida.\n\n" +
        "Hay rodillo superior de aluminio para pozo, rodillo para servidumbres que protege la manguera en las esquinas, y rodillo con estaca para trabajar en coladeras pluviales.",
      specs: ["Rodillo superior para pozo, de aluminio: 8401-1401", "Rodillo para servidumbres (esquinas): LMER-1", "Rodillo con estaca para coladeras pluviales: SSR-5"],
      apps: ["Protección de la manguera en pozos y esquinas", "Trabajo en coladeras pluviales"],
      incl: ["Rodillo del modelo elegido"],
    },
    en: {
      name: "Red Dawg® Hose Protection Rollers",
      summary: "Rollers for manhole openings, corners and storm drains that protect the jetter hose.",
      description:
        "These rollers keep the jetter hose from rubbing against the manhole opening, corners and edges on the job, extending its life.\n\n" +
        "There is an aluminum upper manhole roller, an easement roller that protects the hose around corners, and a stake roller for working storm drains.",
      specs: ["Aluminum upper manhole roller: 8401-1401", "Easement roller (corners): LMER-1", "Easement stake roller for storm drains: SSR-5"],
      apps: ["Protecting the hose at manholes and corners", "Storm drain work"],
      incl: ["Roller of the selected model"],
    },
  }),
  ficha({
    slug: "protector-de-manguera-tiger-tail-red-dawg",
    sku: "RD-3007-7000",
    category: "accesorios",
    fotos: 1,
    es: {
      name: "Protector de manguera Tiger Tail Red Dawg®",
      summary: 'Funda que protege la manguera en las transiciones filosas arriba y abajo del nivel del suelo, de 2" o 3".',
      description:
        "El Tiger Tail se coloca en la manguera donde pasa por bordes filosos, como la boca del pozo o el cambio entre la superficie y la tubería, para que no se corte ni se desgaste.\n\n" +
        'Se ofrece en 2" y 3".',
      specs: ['2": número de parte 3007-7001', '3": número de parte 3007-7000'],
      apps: ["Protección de la manguera del jetter", "Trabajo en pozos de visita"],
      incl: ["Protector Tiger Tail del tamaño elegido"],
    },
    en: {
      name: "Red Dawg® Tiger Tail Hose Protector",
      summary: 'Sleeve that protects the hose at sharp transitions above and below ground, in 2" or 3".',
      description:
        "The Tiger Tail goes on the hose where it passes sharp edges, such as the manhole opening or the change from the surface to the pipe, so it does not cut or wear.\n\n" +
        'It comes in 2" and 3".',
      specs: ['2": part number 3007-7001', '3": part number 3007-7000'],
      apps: ["Jetter hose protection", "Manhole work"],
      incl: ["Tiger Tail protector in the selected size"],
    },
  }),
  ficha({
    slug: "martillos-rhino-red-dawg",
    sku: "RD-3029-2428",
    category: "accesorios",
    fotos: 1,
    es: {
      name: "Martillos Rhino Red Dawg®",
      summary: "Martillos amarillos de alta visibilidad con gancho y cabeza de 8 o 12 lb, para tapas de pozo.",
      description:
        "Los martillos Rhino combinan en una sola herramienta un gancho para levantar tapas y una cabeza pesada para aflojarlas. Su color amarillo los hace fáciles de ver en la obra.\n\n" +
        "Hay dos tamaños: Little Jake, con cabeza de 8 lb, y Mary A, con cabeza de 12 lb.",
      specs: ["Little Jake: gancho y cabeza de 8 lb; número de parte 3029-2429", "Mary A: gancho y cabeza de 12 lb; número de parte 3029-2428", "Color amarillo de alta visibilidad"],
      apps: ["Aflojar y levantar tapas de pozo", "Trabajo de mantenimiento de alcantarillado"],
      incl: ["Martillo del modelo elegido"],
    },
    en: {
      name: "Red Dawg® Rhino Hammers",
      summary: "High-visibility yellow hammers with a hook and an 8 or 12 lb head, for manhole lids.",
      description:
        "Rhino hammers combine a hook for lifting lids and a heavy head for breaking them loose in a single tool. Their yellow color makes them easy to spot on the job.\n\n" +
        "There are two sizes: Little Jake, with an 8 lb head, and Mary A, with a 12 lb head.",
      specs: ["Little Jake: hook and 8 lb head; part number 3029-2429", "Mary A: hook and 12 lb head; part number 3029-2428", "High-visibility yellow"],
      apps: ["Breaking loose and lifting manhole lids", "Sewer maintenance work"],
      incl: ["Hammer of the selected model"],
    },
  }),
  ficha({
    slug: "gancho-para-tapa-de-pozo-red-dawg",
    sku: "RD-3008-0511",
    category: "accesorios",
    fotos: 1,
    es: {
      name: 'Gancho para tapa de pozo Red Dawg® de 36"',
      summary: "Gancho de acero hexagonal forjado y tratado térmicamente para levantar tapas de pozo.",
      description:
        "Gancho de 36\" forjado en acero hexagonal y tratado térmicamente, hecho para durar y para levantar tapas de pozo de forma segura.",
      specs: ['Largo: 36"', "Acero hexagonal forjado y tratado térmicamente", "Número de parte 3008-0511"],
      apps: ["Levantar tapas de pozo de visita"],
      incl: ["Gancho para tapa de pozo"],
    },
    en: {
      name: 'Red Dawg® 36" Manhole Hook',
      summary: "Forged, heat-treated hex steel hook for lifting manhole lids.",
      description: '36" hook forged from hex steel stock and heat-treated, made to last and to lift manhole lids safely.',
      specs: ['Length: 36"', "Forged, heat-treated hex steel", "Part number 3008-0511"],
      apps: ["Lifting manhole lids"],
      incl: ["Manhole hook"],
    },
  }),
  ficha({
    slug: "llave-para-hidrante-red-dawg",
    sku: "RD-3007-8001",
    category: "accesorios",
    fotos: 1,
    es: {
      name: "Llave para hidrante Red Dawg®",
      summary: "Llave con recubrimiento de zinc para abrir hidrantes al llenar el tanque del jetter.",
      description: "Llave para hidrante con recubrimiento de zinc, resistente a la corrosión, para abrir y cerrar hidrantes al llenar el tanque de agua del jetter o del camión combinado.",
      specs: ["Recubrimiento de zinc", "Número de parte 3007-8001"],
      apps: ["Llenado del tanque de agua desde el hidrante"],
      incl: ["Llave para hidrante"],
    },
    en: {
      name: "Red Dawg® Hydrant Wrench",
      summary: "Zinc-plated wrench for opening hydrants when filling the jetter tank.",
      description: "Zinc-plated, corrosion-resistant hydrant wrench for opening and closing hydrants when filling the water tank on a jetter or combination truck.",
      specs: ["Zinc-plated", "Part number 3007-8001"],
      apps: ["Filling the water tank from a hydrant"],
      incl: ["Hydrant wrench"],
    },
  }),
  ficha({
    slug: "manguera-y-terminales-para-jetter-red-dawg",
    sku: "RD-MANGUERA",
    category: "accesorios",
    fotos: 3,
    es: {
      name: "Manguera para jetter, uniones y terminales Red Dawg®",
      summary: "Rollos de manguera de alta presión de varios fabricantes, uniones para reparar y terminales macho NPT.",
      description:
        "Armamos rollos de manguera de alta presión para jetter de varios fabricantes, de las marcas líderes y opciones más económicas. Pregúntanos por el largo y diámetro que necesitas.\n\n" +
        "También hay uniones para reparar tramos dañados sin cortar demasiada manguera, y terminales macho NPT para volver a armar la punta después de cortarla. Se deben instalar siguiendo las indicaciones del fabricante de la manguera.",
      specs: [
        "Rollos de manguera para jetter de varios fabricantes (a pedido)",
        "Uniones para reparar tramos dañados",
        "Terminales macho NPT",
        "Instalar según las indicaciones del fabricante de la manguera",
      ],
      apps: ["Reemplazo de manguera del jetter", "Reparación de manguera dañada"],
      incl: ["Manguera o pieza elegida"],
    },
    en: {
      name: "Red Dawg® Jetter Hose, Menders and Hose Ends",
      summary: "High-pressure jet hose assemblies from several manufacturers, hose menders and male NPT ends.",
      description:
        "We put together high-pressure jet hose assemblies from several manufacturers, including the leading brands and more economical options. Ask us for the length and diameter you need.\n\n" +
        "There are also hose menders to repair damaged sections without cutting off too much hose, and male NPT hose ends to re-terminate the hose after cutting it back. Install them following the hose manufacturer's guidelines.",
      specs: [
        "Jet hose assemblies from several manufacturers (to order)",
        "Hose menders for damaged sections",
        "Male NPT hose ends",
        "Install per the hose manufacturer's guidelines",
      ],
      apps: ["Replacing jetter hose", "Repairing damaged hose"],
      incl: ["Selected hose or part"],
    },
  }),
  ficha({
    slug: "conexiones-galvanizadas-para-jetter-red-dawg",
    sku: "RD-CONEXIONES",
    category: "accesorios",
    fotos: 3,
    es: {
      name: "Conexiones galvanizadas para jetter Red Dawg®",
      summary: "Conexiones giratorias, adaptadores, coples y reducciones de acero galvanizado de 3/8\" a 1\".",
      description:
        "Conexiones de acero galvanizado para conectar boquillas, mangueras y accesorios del jetter: conexión giratoria hembra × macho NPT, adaptador hexagonal, reducción, cople hexagonal y buje hexagonal.\n\n" +
        "Se ofrecen en medidas de 3/8\" a 1\".",
      specs: [
        'Conexión giratoria FMNPT × NPT, serie 5404: 1" a 3/4", 3/4" a 1/2" y 1/2" a 3/8"',
        'Adaptador hexagonal, serie 5406: 1" × 1", 1" × 3/4", 3/4" × 3/4", 3/4" × 1/2" y 1/2" × 1/2"',
        "Reducción: RB16-12 y RB12-8",
        'Cople hexagonal, serie 1405: 1" × 1", 1" × 3/4", 3/4" × 3/4", 3/4" × 1/2" y 1/2" × 1/2"',
        'Buje hexagonal, serie 5000: 1" a 3/4", 3/4" a 1/2" y 1/2" a 3/8"',
        "Acero galvanizado",
      ],
      apps: ["Conexión de boquillas y mangueras", "Adaptar boquillas a distintas mangueras"],
      incl: ["Conexión de la medida elegida"],
    },
    en: {
      name: "Red Dawg® Galvanized Jetter Fittings",
      summary: 'Galvanized steel swivels, adapters, couplers and bushings from 3/8" to 1".',
      description:
        "Galvanized steel fittings for connecting nozzles, hoses and jetter accessories: FMNPT × NPT swivel, hex adapter, reducer bushing, hex coupler and hex bushing.\n\n" +
        'They come in sizes from 3/8" to 1".',
      specs: [
        'FMNPT × NPT swivel, 5404 series: 1" to 3/4", 3/4" to 1/2" and 1/2" to 3/8"',
        'Hex adapter, 5406 series: 1" × 1", 1" × 3/4", 3/4" × 3/4", 3/4" × 1/2" and 1/2" × 1/2"',
        "Reducer bushing: RB16-12 and RB12-8",
        'Hex coupler, 1405 series: 1" × 1", 1" × 3/4", 3/4" × 3/4", 3/4" × 1/2" and 1/2" × 1/2"',
        'Hex bushing, 5000 series: 1" to 3/4", 3/4" to 1/2" and 1/2" to 3/8"',
        "Galvanized steel",
      ],
      apps: ["Connecting nozzles and hoses", "Adapting nozzles to different hoses"],
      incl: ["Fitting in the selected size"],
    },
  }),
  ficha({
    slug: "pistolas-de-lavado-red-dawg",
    sku: "RD-3023-5008",
    category: "accesorios",
    fotos: 3,
    kpis: { pressure: { es: "Hasta 3,000 PSI", en: "Up to 3,000 PSI" }, flow: gpm("10–25") },
    es: {
      name: "Pistolas de lavado de alto flujo Red Dawg®",
      summary: "Pistolas para lavar desde el jetter, de 10 a 25 GPM, y pistola de descarga de doble tubo hasta 3,000 PSI.",
      description:
        "Pistolas para lavar pozos, equipo y áreas de trabajo usando el agua del jetter. La High-Flow Washdown tiene patrón de chorro variable en el mango; la 43H tiene un diseño compacto que funciona con cualquier jetter.\n\n" +
        "La pistola de descarga (Dump Gun) tiene un múltiple de aluminio maquinado con doble tubo: al soltar el gatillo el agua se desvía al tubo sin presión.",
      specs: [
        "High-Flow Washdown: 10 GPM a 3,000 PSI (3023-5008) o 25 GPM a 850 PSI (3023-5006); patrón de chorro variable",
        "43H High-Flow Washdown: 20 GPM a 850 PSI (3023-5002)",
        'Dump Gun: múltiple de aluminio maquinado, doble tubo, entrada de 1/2" FNPT, hasta 3,000 PSI y 20 GPM',
      ],
      apps: ["Lavado de pozos y equipo", "Limpieza del área de trabajo"],
      incl: ["Pistola del modelo elegido"],
    },
    en: {
      name: "Red Dawg® High-Flow Washdown Guns",
      summary: "Washdown guns that run off the jetter, 10 to 25 GPM, plus a dual-tube dump gun up to 3,000 PSI.",
      description:
        "Guns for washing down manholes, equipment and work areas with the jetter's water. The High-Flow Washdown has a variable pattern handle; the 43H has a compact form factor that works on any jetter.\n\n" +
        "The Dump Gun has a machined aluminum manifold with an over/under dual tube: when you release the trigger, water diverts to the unpressured tube.",
      specs: [
        "High-Flow Washdown: 10 GPM at 3,000 PSI (3023-5008) or 25 GPM at 850 PSI (3023-5006); variable pattern",
        "43H High-Flow Washdown: 20 GPM at 850 PSI (3023-5002)",
        'Dump Gun: machined aluminum manifold, dual tube, 1/2" FNPT inlet, up to 3,000 PSI and 20 GPM',
      ],
      apps: ["Washing down manholes and equipment", "Job site cleanup"],
      incl: ["Gun of the selected model"],
    },
  }),
  ficha({
    slug: "manguera-guia-red-dawg",
    sku: "RD-3009-4522",
    category: "accesorios",
    fotos: 1,
    es: {
      name: "Manguera guía (leader hose) Red Dawg®",
      summary: 'Tramo de manguera de 10 ft para la punta, que protege la manguera principal del jetter; de 1/2" a 1".',
      description:
        "La manguera guía va en la punta, la parte que más se castiga, y evita que la manguera principal del jetter se desgaste de más. También sirve de aviso: cuando aparece, la manguera ya regresó al punto de entrada.\n\n" +
        "Se ofrece en 10 ft y en tramos más largos a pedido.",
      specs: ['1/2" × 10 ft: 3009-4537', '3/4" × 10 ft: 3009-4522', '1" × 10 ft: 3009-4528', "Largos mayores a pedido"],
      apps: ["Protección de la manguera principal", "Marca de llegada al punto de entrada"],
      incl: ["Manguera guía del diámetro elegido"],
    },
    en: {
      name: "Red Dawg® Leader Hose",
      summary: '10 ft hose section for the working end that protects the main jetter hose; 1/2" to 1".',
      description:
        "The leader hose goes on the end that takes the most abuse and saves the main jetter hose from unnecessary wear. It also works as a marker: when it shows up, the hose is back at the entry point.\n\n" +
        "It comes in 10 ft lengths, with longer lengths available.",
      specs: ['1/2" × 10 ft: 3009-4537', '3/4" × 10 ft: 3009-4522', '1" × 10 ft: 3009-4528', "Longer lengths available"],
      apps: ["Protecting the main hose", "Marking arrival at the entry point"],
      incl: ["Leader hose in the selected size"],
    },
  }),
  ficha({
    slug: "patines-para-boquilla-red-dawg",
    sku: "RD-PATINES",
    category: "accesorios",
    fotos: 3,
    es: {
      name: "Patines para boquilla Red Dawg®",
      summary: "Jaulas frontales, patines de rodillos y patines de tubo para alargar la vida de la boquilla y trabajar con seguridad.",
      description:
        "Los patines mantienen la boquilla centrada y la protegen del desgaste. La jaula frontal alarga la vida de la boquilla, los patines de rodillos son ideales para tramos largos y el patín de tubo ayuda a mantener seguros a los operadores.\n\n" +
        'Pregúntanos por el patín de rodillos para tu manguera y tamaño de línea (de 6" a 15").',
      specs: [
        'Jaula frontal: 3/4" (3009-FS75) y 1" (3009-FS100)',
        'Patines de rodillos para líneas de 6" a 15" (según manguera y línea)',
        'Patín de tubo: 1/2" (TSE-1/2), 3/4" (TSE-3/4) y 1" (TSE-1)',
      ],
      apps: ["Protección de la boquilla", "Tramos largos", "Seguridad del operador"],
      incl: ["Patín del modelo elegido"],
    },
    en: {
      name: "Red Dawg® Nozzle Skids",
      summary: "Forward cages, roller skids and tube skids that extend nozzle life and keep the job safe.",
      description:
        "Skids keep the nozzle centered and protect it from wear. The forward cage extends nozzle life, roller skids are best for long runs and the tube skid helps keep operators safe.\n\n" +
        'Ask us about the roller skid for your hose and line size (6" to 15").',
      specs: [
        'Forward cage: 3/4" (3009-FS75) and 1" (3009-FS100)',
        'Roller skids for 6" to 15" lines (by hose and line size)',
        'Tube skid: 1/2" (TSE-1/2), 3/4" (TSE-3/4) and 1" (TSE-1)',
      ],
      apps: ["Nozzle protection", "Long runs", "Operator safety"],
      incl: ["Skid of the selected model"],
    },
  }),
  ficha({
    slug: "uniones-giratorias-red-dawg",
    sku: "RD-3020-2000",
    category: "accesorios",
    fotos: 2,
    kpis: { pressure: { es: "3,000 PSI", en: "3,000 PSI" } },
    es: {
      name: "Uniones giratorias Red Dawg®",
      summary: "Uniones giratorias de acero inoxidable, rectas o de 90°, que evitan que la manguera se tuerza.",
      description:
        "Las uniones giratorias evitan que la manguera se tuerza cuando la boquilla gira o avanza por la línea. La Super Swivel recta es de acero inoxidable, hembra × macho NPT; la de 90° es de acero inoxidable para 3,000 PSI y se reconstruye cuando hace falta.",
      specs: [
        "Super Swivel recta de acero inoxidable, FNPT × MNPT: 3020-0119 y 3020-0054",
        "Unión giratoria de 90° de acero inoxidable, 3,000 PSI, reconstruible: 3020-2000",
      ],
      apps: ["Evitar que la manguera se tuerza", "Conexión de boquillas"],
      incl: ["Unión giratoria del modelo elegido"],
    },
    en: {
      name: "Red Dawg® Swivels",
      summary: "Stainless steel swivels, straight or 90°, that keep the hose from twisting.",
      description:
        "Swivels keep the hose from twisting as the nozzle turns or travels down the line. The straight Super Swivel is stainless steel, FNPT × MNPT; the 90° swivel is stainless steel rated for 3,000 PSI and can be rebuilt as needed.",
      specs: ["Straight stainless steel Super Swivel, FNPT × MNPT: 3020-0119 and 3020-0054", "90° stainless steel swivel, 3,000 PSI, rebuildable: 3020-2000"],
      apps: ["Keeping the hose from twisting", "Connecting nozzles"],
      incl: ["Swivel of the selected model"],
    },
  }),
  ficha({
    slug: "carro-para-laterales-red-dawg",
    sku: "RD-8000-0127",
    category: "accesorios",
    fotos: 1,
    kpis: { capacity: { es: 'Hasta 350 ft de 1/2"', en: 'Up to 350 ft of 1/2"' } },
    es: {
      name: "Carro de manguera para laterales Red Dawg®",
      summary: 'Carrete con ruedas para registros y laterales; normalmente viene con 150 ft de manguera de 1/2".',
      description:
        "El carro para laterales es indispensable para registros y líneas pequeñas: lleva la manguera hasta donde el camión o el remolque no llegan. Tiene capacidad para hasta 350 ft de manguera de 1/2\".\n\n" +
        "Normalmente se entrega con 150 ft de manguera de alta presión de 1/2\", y se puede adaptar o armar con manguera de 3/8\".",
      specs: ['Capacidad: hasta 350 ft de manguera de 1/2"', 'Se entrega con 150 ft de manguera de alta presión de 1/2" (8000-0127)', 'Se puede armar con manguera de 3/8"'],
      apps: ["Registros y laterales", "Lugares de difícil acceso"],
      incl: ['Carro con 150 ft de manguera de 1/2"'],
    },
    en: {
      name: "Red Dawg® Lateral Hose Cart",
      summary: 'Wheeled reel for cleanouts and laterals; normally supplied with 150 ft of 1/2" hose.',
      description:
        "The lateral cart is a must for cleanouts and small lines: it takes the hose where the truck or trailer cannot reach. It holds up to 350 ft of 1/2\" jet hose.\n\n" +
        "It normally comes with 150 ft of 1/2\" high-pressure jet hose, and can be adapted or built with 3/8\" hose.",
      specs: ['Capacity: up to 350 ft of 1/2" hose', 'Supplied with 150 ft of 1/2" high-pressure hose (8000-0127)', 'Can be built with 3/8" hose'],
      apps: ["Cleanouts and laterals", "Hard-to-reach locations"],
      incl: ['Cart with 150 ft of 1/2" hose'],
    },
  }),
];
