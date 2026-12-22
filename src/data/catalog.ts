import type { Localized } from "@/i18n/config";
import { maxLifeCategories, maxLifeProducts } from "./catalogo-max-life.ts";

/*
 * Catálogo inicial de PMSE, tomado de los prototipos.
 * En la fase de base de datos estos datos pasan a Supabase como datos semilla;
 * el resto del sitio solo los lee a través de src/lib/catalog.ts.
 *
 * Imágenes: rutas del bucket "catalogo" de Supabase (la primera de cada producto es la principal).
 */

export type CategoryId =
  | "desasolve"
  | "alcantarillado"
  | "vactor"
  | "succion-cono"
  | "casas"
  | "partes"
  | "herramientas"
  | "varillado";

export type Condition = "new" | "refurbished" | "used";

export interface Category {
  id: CategoryId;
  order: number;
  tag: Localized;
  name: Localized;
  image: string | null;
}

export interface ProductText {
  name: string;
  summary: string;
  specs: string[];
  apps: string[];
  incl: string[];
}

export interface Product {
  slug: string;
  sku: string;
  category: CategoryId;
  condition: Condition;
  featured: boolean;
  /** Datos clave que se muestran en la tarjeta y en la ficha. */
  kpis: {
    pressure: Localized;
    flow: Localized;
    capacity: Localized;
    format: Localized;
  };
  images: string[];
  es: ProductText;
  en: ProductText;
}

export interface HeroSlide {
  id: string;
  image: string | null;
  title: Localized;
  desc: Localized;
}

/** Mismo texto en los dos idiomas (medidas, modelos, etc.). */
const both = (value: string): Localized => ({ es: value, en: value });

export const categories: Category[] = [
  {
    id: "desasolve",
    order: 1,
    tag: { es: "Categoría 01 · Hasta 4,000 PSI", en: "Category 01 · Up to 4,000 PSI" },
    name: { es: "Maquinaria para desasolvar drenajes", en: "Drain Jetting Machinery" },
    image: "sitio/categoria-desasolve.webp",
  },
  {
    id: "alcantarillado",
    order: 2,
    tag: { es: "Categoría 02 · Inspección CCTV", en: "Category 02 · CCTV Inspection" },
    name: { es: "Limpieza de drenajes y alcantarillado", en: "Sewer Cleaning & Inspection" },
    image: "sitio/categoria-alcantarillado.webp",
  },
  {
    id: "vactor",
    order: 3,
    tag: { es: "Categoría 03 · Combinados", en: "Category 03 · Combination" },
    name: { es: "Camiones combinados (succión e hidrolavado)", en: "Combination Sewer Trucks" },
    image: "sitio/categoria-vactor.webp",
  },
  {
    id: "succion-cono",
    order: 4,
    tag: { es: "Categoría 04 · Vacío cónico", en: "Category 04 · Cone Vacuum" },
    name: { es: "Sistemas de succión bajo cono", en: "Under-Cone Suction Systems" },
    image: "sitio/categoria-succion-cono.webp",
  },
  {
    id: "casas",
    order: 5,
    tag: { es: "Categoría 05 · Residencial", en: "Category 05 · Residential" },
    name: { es: "Desasolve de drenajes en casas", en: "Residential Drain Cleaning" },
    image: "sitio/categoria-casas.webp",
  },
  {
    id: "partes",
    order: 6,
    tag: { es: "Categoría 06 · Refacciones", en: "Category 06 · OEM Parts" },
    name: { es: "Partes y accesorios", en: "Parts & Accessories" },
    image: "productos/referencia/kit-boquillas-rotativas-manguera-1.webp",
  },
  ...maxLifeCategories,
];

export const products: Product[] = [
  {
    slug: "camion-combinado-v311hna",
    sku: "PMSE-V311",
    category: "vactor",
    condition: "refurbished",
    featured: true,
    kpis: {
      pressure: both("3,000 PSI"),
      flow: both("80 GPM"),
      capacity: both("11 YD³"),
      format: both("Freightliner® 114SD"),
    },
    // Imagen de referencia (Wikimedia Commons, libre de derechos) hasta tener fotos del equipo real.
    images: ["productos/referencia/vac-con-v311hna-1.webp"],
    es: {
      name: "Camión combinado V311HNA",
      summary:
        "Camión combinado municipal con bomba triplex certificada y pluma telescópica de succión.",
      specs: [
        "Presión de trabajo: 3,000 PSI @ 80 GPM",
        "Tanque de lodos: 11 yardas cúbicas",
        "Agua limpia: 1,300 galones en polietileno",
      ],
      apps: [
        "Desazolve de colectores municipales",
        "Limpieza de bocas de tormenta",
        "Excavación hidro-neumática",
      ],
      incl: [
        'Manguera de 1" x 600 ft nueva',
        "Juego de 3 boquillas de acero",
        "Garantía de taller PMSE 90 días",
      ],
    },
    en: {
      name: "V311HNA Combination Sewer Truck",
      summary:
        "Municipal combination truck with certified triplex pump and telescoping vacuum boom.",
      specs: [
        "Working pressure: 3,000 PSI @ 80 GPM",
        "Debris tank: 11 cubic yards",
        "Fresh water: 1,300 gal poly tanks",
      ],
      apps: [
        "Municipal main sewer jetting",
        "Storm drain catch basin cleaning",
        "Hydro-excavation",
      ],
      incl: [
        'New 1" x 600 ft jetter hose',
        "3-piece hardened steel nozzle kit",
        "90-day PMSE shop warranty",
      ],
    },
  },
  {
    slug: "hydro-jetter-remolque-4000-psi",
    sku: "PMSE-H4018",
    category: "desasolve",
    condition: "new",
    featured: true,
    kpis: {
      pressure: both("4,000 PSI"),
      flow: both("18 GPM"),
      capacity: both("300 GAL"),
      format: { es: "Remolque tándem", en: "Tandem trailer" },
    },
    images: [
      // Imagen de referencia del catálogo Max-Life hasta tener fotos del equipo real.
      "productos/referencia/hydro-jetter-remolque-4000-psi-1.webp",
      "productos/referencia/hydro-jetter-remolque-4000-psi-2.webp",
    ],
    es: {
      name: "Hydro-Jetter Remolque 4000 PSI",
      summary:
        "Unidad compacta sobre remolque tándem ideal para contratistas y líneas comerciales.",
      specs: [
        "Bomba radial de 4,000 PSI @ 18 GPM",
        "Motor diésel Tier 4 Final 68 HP",
        "Carrete hidráulico de velocidad variable",
      ],
      apps: [
        "Líneas comerciales de restaurantes",
        'Desazolve de tubería de 4" a 18"',
        "Remoción de grasa y raíces",
      ],
      incl: [
        'Manguera termoplástica 1/2" x 500 ft',
        "Boquilla penetradora y rotativa",
        "Control remoto inalámbrico",
      ],
    },
    en: {
      name: "Trailer Hydro-Jetter 4000 PSI",
      summary:
        "Compact tandem-axle trailer jetter built for commercial contractors and municipal crews.",
      specs: [
        "Radial pump 4,000 PSI @ 18 GPM",
        "Tier 4 Final 68 HP diesel engine",
        "Variable-speed hydraulic hose reel",
      ],
      apps: [
        "Commercial restaurant grease lines",
        '4" to 18" sewer main clearing',
        "Root and scale removal",
      ],
      incl: [
        '1/2" x 500 ft thermoplastic hose',
        "Penetrator & rotary nozzle set",
        "Wireless remote control",
      ],
    },
  },
  {
    slug: "camara-cctv-autonivelante-200-ft",
    sku: "PMSE-CCTV9",
    category: "alcantarillado",
    condition: "new",
    featured: true,
    kpis: {
      pressure: both("IP68"),
      flow: both("200 FT"),
      capacity: both("HD 1080p"),
      format: { es: "Portátil", en: "Portable" },
    },
    // Imagen de referencia (Wikimedia Commons, libre de derechos) hasta tener fotos del equipo real.
    images: ["productos/referencia/camara-cctv-autonivelante-200-ft-1.webp"],
    es: {
      name: "Cámara CCTV Autonivelante 200 ft",
      summary:
        "Sistema portátil de inspección con sonda de 512 Hz integrada y grabación en USB.",
      specs: [
        "Cable de empuje de 200 ft con contador",
        "Cabezal zafiro autonivelante LED",
        "Transmisor sonda 512 Hz integrado",
      ],
      apps: [
        "Inspección previa y posterior a limpieza",
        "Localización exacta de fracturas",
        "Reportes para clientes y municipios",
      ],
      incl: ['Monitor HD 10" antirreflejo', 'Centradores de 3" y 6"', "Maleta rígida de transporte"],
    },
    en: {
      name: "Self-Leveling CCTV Camera 200 ft",
      summary:
        "Portable sewer inspection reel with built-in 512 Hz sonde and USB video recording.",
      specs: [
        "200 ft push-rod with footage counter",
        "Sapphire self-leveling LED head",
        "Integrated 512 Hz sonde transmitter",
      ],
      apps: [
        "Pre- and post-jetting inspection",
        "Pinpoint pipe break locating",
        "Client & municipal video reports",
      ],
      incl: ['10" sunlight-readable HD monitor', '3" and 6" pipe skids', "Heavy-duty transport case"],
    },
  },
  {
    slug: "sistema-succion-bajo-cono-3200-cfm",
    sku: "PMSE-SC04",
    category: "succion-cono",
    condition: "refurbished",
    featured: false,
    kpis: {
      pressure: both('27" Hg'),
      flow: both("3,200 CFM"),
      capacity: both("8 YD³"),
      format: both("Isuzu NPR-HD"),
    },
    // Imagen de referencia (Wikimedia Commons, libre de derechos) hasta tener fotos del equipo real.
    images: ["productos/referencia/sistema-succion-bajo-cono-3200-cfm-1.webp"],
    es: {
      name: "Sistema Succión Bajo Cono 3200 CFM",
      summary: "Unidad ágil de vacío cónico para pozos de visita estrechos y zonas urbanas.",
      specs: ["Soplador de lóbulos 3,200 CFM", 'Vacío máximo 27" Hg', "Descarga hidráulica trasera"],
      apps: [
        "Limpieza de pozos bajo cono",
        "Trampas de grasa industriales",
        "Zonas urbanas de acceso reducido",
      ],
      incl: ['Tubo de succión de aluminio 6"', "Codo y adaptador rápido", "Servicio completo de aceite"],
    },
    en: {
      name: "Under-Cone Vacuum System 3200 CFM",
      summary: "Agile cone-vacuum unit engineered for narrow manholes and tight urban access.",
      specs: ["3,200 CFM rotary lobe blower", '27" Hg maximum vacuum', "Hydraulic rear dump door"],
      apps: ["Under-cone manhole cleaning", "Industrial grease traps", "Tight urban alleyways"],
      incl: ['6" aluminum suction tubes', "Quick-lock elbow & coupler", "Full blower oil service"],
    },
  },
  {
    slug: "destapadora-electrica-residencial",
    sku: "PMSE-RES1",
    category: "casas",
    condition: "new",
    featured: false,
    kpis: {
      pressure: both("1/2 HP"),
      flow: both("100 FT"),
      capacity: both('3/4"'),
      format: { es: "Carro de acero", en: "Steel cart" },
    },
    // Imagen de referencia (Wikimedia Commons, libre de derechos) hasta tener fotos del equipo real.
    images: ["productos/referencia/destapadora-electrica-residencial-1.webp"],
    es: {
      name: "Destapadora Eléctrica Residencial",
      summary: "Tambor cerrado con cable de núcleo sólido ideal para plomeros residenciales.",
      specs: ["Motor de 1/2 HP con reversa", 'Cable de 3/4" x 100 ft', "Avance automático neumático"],
      apps: [
        'Drenajes domiciliarios de 2" a 6"',
        "Raíces ligeras y obstrucciones",
        "Edificios multifamiliares",
      ],
      incl: ["Juego de 5 cuchillas intercambiables", "Guantes reforzados de cuero", "Pedal neumático"],
    },
    en: {
      name: "Residential Electric Drain Machine",
      summary: "Enclosed drum machine with solid-core cable built for residential plumbers.",
      specs: ["1/2 HP reversible motor", '3/4" x 100 ft inner-core cable', "Air-actuated auto feed"],
      apps: ['2" to 6" residential drain lines', "Light root & blockage clearing", "Multi-family buildings"],
      incl: ["5-piece cutter blade kit", "Reinforced leather mitts", "Pneumatic foot pedal"],
    },
  },
  {
    slug: "kit-boquillas-rotativas-manguera",
    sku: "PMSE-NZ08",
    category: "partes",
    condition: "new",
    featured: false,
    kpis: {
      pressure: both("5,000 PSI"),
      flow: both('1" NPT'),
      capacity: { es: "Acero", en: "Steel" },
      format: { es: "En stock", en: "In stock" },
    },
    images: [
      // Imagen de referencia del catálogo Max-Life hasta tener fotos del equipo real.
      "productos/referencia/kit-boquillas-rotativas-manguera-1.webp",
      "productos/referencia/kit-boquillas-rotativas-manguera-2.webp",
    ],
    es: {
      name: "Kit Boquillas Rotativas y Manguera",
      summary:
        "Boquillas fresadoras de acero endurecido y acoplamientos rápidos de alta presión.",
      specs: [
        "Presión nominal hasta 5,000 PSI",
        'Rosca 1" NPT estándar municipal',
        "Insertos cerámicos reemplazables",
      ],
      apps: [
        "Mantenimiento preventivo de redes",
        "Corte de raíces y sedimento",
        "Repuesto inmediato en campo",
      ],
      incl: ["Boquilla rotativa turbo", "Boquilla penetradora frontal", "Destorcedor giratorio"],
    },
    en: {
      name: "Rotary Nozzle & Hose Kit",
      summary: "Hardened steel milling nozzles and high-pressure quick-connect couplings.",
      specs: [
        "Rated up to 5,000 PSI",
        'Standard 1" NPT municipal thread',
        "Replaceable ceramic inserts",
      ],
      apps: ["Preventive sewer maintenance", "Root & sediment cutting", "Field replacement kit"],
      incl: ["Turbo rotary nozzle", "Front penetrator nozzle", "High-pressure swivel"],
    },
  },
  ...maxLifeProducts,
];

export const heroSlides: HeroSlide[] = [
  {
    id: "drenaje",
    image: "sitio/hero-planta.webp",
    title: {
      es: "Equipos de drenaje, limpieza e inspección",
      en: "Drainage, Sewer Cleaning & Inspection",
    },
    desc: {
      es: "Venta de maquinaria pesada, refacciones y servicio técnico certificado para municipios, contratistas y plomeros.",
      en: "Heavy-duty machinery sales, OEM parts, and certified service for municipalities, contractors, and plumbers.",
    },
  },
  {
    id: "cctv",
    image: "sitio/hero-cctv.webp",
    title: {
      es: "Cámaras CCTV y diagnóstico de líneas",
      en: "CCTV Inspection & Line Diagnostics",
    },
    desc: {
      es: 'Localizadores de precisión, cabezales autonivelantes y sistemas portátiles para tuberías de 2" a 36".',
      en: 'Precision locators, self-leveling camera heads, and portable reels for 2" to 36" pipelines.',
    },
  },
  {
    id: "taller",
    image: "sitio/hero-taller.webp",
    title: {
      es: "Taller certificado y refacciones en patio",
      en: "Certified Service Shop & In-Stock Parts",
    },
    desc: {
      es: "Reconstrucción de bombas triplex, mangueras de alta presión y boquillas rotativas listas para envío.",
      en: "Triplex pump rebuilds, high-pressure jetting hoses, and rotary nozzles ready for immediate dispatch.",
    },
  },
];
