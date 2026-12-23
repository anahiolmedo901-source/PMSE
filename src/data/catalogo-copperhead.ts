import type { Product } from "./catalog";
import { crearFicha, igual } from "./ficha-marca.ts";

/*
 * Boquillas Copperhead™ (Texas Underground, Inc., Pearland, TX).
 * Datos del folleto «Copperhead 2016.12 Series» y de copperheadsewer.com, diciembre de 2026.
 */

const ficha = crearFicha("copperhead", {
  es: "Marca: Copperhead™ (Texas Underground, Inc.)",
  en: "Brand: Copperhead™ (Texas Underground, Inc.)",
});

export const copperheadProducts: Product[] = [
  ficha({
    slug: "boquilla-de-rotacion-controlada-copperhead",
    sku: "CH-2016.12",
    category: "boquillas",
    fotos: 4,
    kpis: {
      pressure: { es: "Hasta 3,000 PSI", en: "Up to 3,000 PSI" },
      flow: igual("30–85 GPM"),
      format: { es: 'Líneas de 4"–36"', en: '4"–36" lines' },
    },
    es: {
      name: "Boquilla de rotación controlada Copperhead™ serie 2016.12",
      summary: 'Boquilla de giro lento y controlado (60–80 RPM) que limpia los 360° de la tubería, para líneas de 4" a 36".',
      description:
        "La Copperhead gira despacio y de forma controlada, entre 60 y 80 RPM. A esa velocidad los chorros tienen más tiempo sobre cada defecto de la tubería, así que rompen mejor la grasa, los depósitos y las raíces en los 360° de la pared. Sus chorros de corte a dos ángulos con insertos EST (Enhanced Stream Technology) dan un chorro enderezado y enfocado que aprovecha mejor la potencia del jetter.\n\n" +
        'Se configura para sistemas de agua de 3/4" y 1" (de 30 a 85 GPM), así que una sola herramienta limpia líneas de 4" a 36". Tiene cuerpo tipo cápsula de aluminio anodizado que evita atorones, seis chorros traseros reemplazables para empujar en tramos largos, sellos principales de tungsteno y piezas maquinadas de material resistente a la corrosión. El cliente la puede reconstruir en su taller.',
      specs: [
        "Rotación controlada de 60 a 80 RPM para limpiar los 360° de la tubería",
        "Chorros de corte a dos ángulos con insertos EST de carburo de tungsteno (hacia adelante y atrás)",
        "6 insertos traseros reemplazables para empuje en tramos largos",
        "Cuerpo tipo cápsula de aluminio anodizado; piezas maquinadas de material resistente a la corrosión",
        "Sellos principales de tungsteno para alta presión",
        "Varias configuraciones de cabeza y de patín",
        'Medidas: 8.1" de largo × 4.3" de diámetro (con patín de aletas)',
        'Para sistemas de agua de 3/4" y 1": de 30 a 85 GPM',
        "Presión máxima: 3,000 PSI; temperatura máxima del agua: 180 °F",
        "No es compatible con agua reciclada",
        "Diseño que el cliente puede reconstruir",
      ],
      apps: ['Colectores de 4" a 36"', "Corte de raíces", "Grasa y acumulaciones en la pared", "Limpieza antes de la inspección con cámara"],
      incl: ["Boquilla Copperhead con patín de aletas"],
    },
    en: {
      name: "Copperhead™ 2016.12 Series Controlled-Rotation Nozzle",
      summary: 'Slow, controlled-rotation nozzle (60–80 RPM) that cleans all 360° of the pipe, for 4" to 36" lines.',
      description:
        "The Copperhead turns slowly and under control, at 60 to 80 RPM. At that speed the jets dwell longer on each pipe defect, so they break up grease, deposits and roots better around all 360° of the wall. Its dual-angle cutting jets with EST (Enhanced Stream Technology) inserts deliver a flow-straightened, focused stream that makes better use of the jetter's horsepower.\n\n" +
        'It can be set up for 3/4" and 1" water systems (30 to 85 GPM), so a single tool cleans lines from 4" to 36". It has an anodized aluminum pill-shaped body that prevents hang-ups, six replaceable rear inserts for thrust on long lines, tungsten main seals and parts machined from corrosion-resistant billet. It is customer-rebuildable.',
      specs: [
        "Controlled rotation of 60 to 80 RPM to clean all 360° of the pipe",
        "Dual-angle cutting jets with tungsten carbide EST inserts (forward and reverse)",
        "6 replaceable rear inserts for thrust on long lines",
        "Anodized aluminum pill body; parts machined from corrosion-resistant billet",
        "Tungsten high-pressure main seals",
        "Multiple head and skid configurations",
        'Size: 8.1" long × 4.3" diameter (with fin skid)',
        'For 3/4" and 1" water systems: 30 to 85 GPM',
        "Maximum pressure: 3,000 PSI; maximum inlet temperature: 180 °F",
        "Not compatible with recycled water",
        "Customer-rebuildable design",
      ],
      apps: ['4" to 36" mains', "Root cutting", "Grease and wall buildup", "Cleaning ahead of camera inspection"],
      incl: ["Copperhead nozzle with fin skid"],
    },
  }),
];
