import type { Localized } from "@/i18n/config";
import type { Product, ProductText } from "./catalog";

/*
 * Equipos PipeHunter™ (Texas Underground, Inc., Pearland, TX).
 * Datos tomados de las fichas técnicas (cut sheets) y páginas de pipehunter.com, diciembre de 2026.
 * Cada equipo se arma a pedido: las capacidades y opciones van en las especificaciones para que
 * el cliente indique en su solicitud la configuración que necesita.
 *
 * Fotos: de pipehunter.com (PMSE es distribuidor), en uploads/productos/pipehunter/<slug>-<n>.webp.
 */

/** Cuántas fotos tiene cada equipo en uploads/productos/pipehunter/. */
const FOTOS: Record<string, number> = {
  "camion-combinado-pipehunter-7-15-yardas": 1,
  "mini-combinado-pipehunter-3-yardas-sin-cdl": 2,
  "mini-combinado-pipehunter-tanques-de-aluminio": 1,
  "remolque-combinado-vachunter": 1,
  "jetter-pipehunter-en-camion-servicio-mediano": 1,
  "jetter-pipehunter-en-camion-servicio-pesado": 1,
  "jetter-pipehunter-remolque-un-eje": 2,
  "jetter-pipehunter-remolque-doble-eje": 1,
  "jetter-pipehunter-skid-225-galones": 1,
  "jetter-electrico-pipehunter-e-drive": 1,
  "equipo-para-servidumbres-pipehunter-sidekick": 2,
  "hidroexcavadora-pipehunter-en-camion": 1,
  "hidroexcavadora-pipehunter-sin-cdl": 1,
  "camion-de-vacio-vachunter": 2,
  "camara-pipehunter-jet-eye": 2,
};

const MARCA = { es: "Marca: PipeHunter™ (Texas Underground, Inc.)", en: "Brand: PipeHunter™ (Texas Underground, Inc.)" };

type Texto = Omit<ProductText, "specs"> & { specs: string[] };

interface Equipo {
  slug: string;
  sku: string;
  category: "vactor" | "desasolve" | "succion-cono" | "alcantarillado";
  kpis: { pressure?: Localized; flow?: Localized; capacity?: Localized; format?: Localized };
  es: Texto;
  en: Texto;
}

const vacio: Localized = { es: "", en: "" };

function equipo({ slug, sku, category, kpis, es, en }: Equipo): Product {
  return {
    slug,
    sku,
    category,
    condition: "new",
    featured: false,
    kpis: {
      pressure: kpis.pressure ?? vacio,
      flow: kpis.flow ?? vacio,
      capacity: kpis.capacity ?? vacio,
      format: kpis.format ?? vacio,
    },
    images: Array.from({ length: FOTOS[slug] ?? 0 }, (_, i) => `productos/pipehunter/${slug}-${i + 1}.webp`),
    es: { ...es, specs: [...es.specs, MARCA.es] },
    en: { ...en, specs: [...en.specs, MARCA.en] },
  };
}

const INCL_ES = ["Unidad armada según la configuración elegida", "Recubrimiento de poliuretano PipeHunter™ con colores a elegir"];
const INCL_EN = ["Unit built to the selected configuration", "PipeHunter™ urethane polymer coating in your choice of color"];

export const pipeHunterProducts: Product[] = [
  equipo({
    slug: "camion-combinado-pipehunter-7-15-yardas",
    sku: "PH-COMBO-FS",
    category: "vactor",
    kpis: {
      flow: { es: "25–80 GPM", en: "25–80 GPM" },
      capacity: { es: "7–15 yd³", en: "7–15 yd³" },
      format: { es: "Camión", en: "Truck" },
    },
    es: {
      name: "Camión combinado PipeHunter™ de 7 a 15 yardas",
      summary: "Camión de succión e hidrolavado con tanque de escombro de 7 a 15 yardas, agua de hasta 2,000 galones y soplador de hasta 5,400 CFM.",
      description:
        "El camión combinado PipeHunter™ de tamaño completo junta en una sola unidad el hidrolavado a alta presión y la succión por vacío, para limpiar colectores, laterales y coladeras sin cambiar de equipo. Se fabrica con tanques de escombro de 7 a 15 yardas y de agua de hasta 2,000 galones, ambos de acero inoxidable, sobre chasis de eje sencillo o tándem de varios fabricantes.\n\n" +
        "Está pensado para municipios y contratistas que necesitan un equipo sencillo de operar y de reparar: el sistema hidráulico está siempre activo, los controles no dependen de computadoras y los componentes principales llevan protección para reducir paros. En PMSE te ayudamos a elegir la capacidad, el sistema de agua y las opciones que mejor se ajustan a tu trabajo.",
      specs: [
        "Tanque de escombro de 7 a 15 yardas, de acero inoxidable",
        "Tanque de agua de hasta 2,000 galones, de acero inoxidable",
        "Bomba de agua triplex de transmisión directa: de 25 a 80 GPM",
        "Soplador de desplazamiento positivo de hasta 5,400 CFM, accionado por toma de fuerza (PTO)",
        'Brazo extensible de 8" (o 6") con articulación de 180°',
        "Doble separador ciclónico y malla final de acero inoxidable",
        "Carrete frontal con articulación hidráulica de 180°",
        "Compuerta trasera y levante de caja hidráulicos, con seguros de sobrecentro",
        "Sistema de lavado a baja presión",
        "Chasis de varios fabricantes, eje sencillo o tándem",
        "Opcional: paquete de hidroexcavación, luces de nivel de agua, enrollado automático y sistema de descarga (pump-off)",
      ],
      apps: [
        "Limpieza de colectores y laterales",
        "Desazolve de coladeras pluviales",
        "Resolución de taponamientos, raíces y grasa",
        "Mantenimiento de drenaje sanitario y pluvial",
        "Hidroexcavación (con el paquete opcional)",
      ],
      incl: INCL_ES,
    },
    en: {
      name: "PipeHunter™ 7–15 Yard Combination Sewer Truck",
      summary: "Jet/vac truck with a 7 to 15 yard debris body, up to 2,000 gallons of water and a blower of up to 5,400 CFM.",
      description:
        "The full-size PipeHunter™ combination truck puts high-pressure jetting and vacuum recovery in one unit, so crews can clean mainlines, laterals and catch basins without switching equipment. It is built with 7 to 15 yard debris bodies and water tanks of up to 2,000 gallons, both in stainless steel, on single or tandem axle chassis from several manufacturers.\n\n" +
        "It is designed for municipalities and contractors who want a unit that is simple to run and simple to repair: hydraulics are live full time, controls do not depend on computers, and major components are protected to reduce downtime. PMSE helps you choose the capacity, water system and options that fit your work.",
      specs: [
        "7 to 15 yard stainless steel debris body",
        "Stainless steel water tank, up to 2,000 gallons",
        "Direct-drive triplex water pump: 25 to 80 GPM",
        "PTO-driven positive displacement blower, up to 5,400 CFM",
        '8" (or 6") extendable boom with 180° articulation',
        "Dual cyclone separators and stainless steel final filter screen",
        "Front reel with 180° hydraulic articulation",
        "Hydraulic rear door and body lift with over-center locks",
        "Low-pressure washdown system",
        "Chassis from several manufacturers, single or tandem axle",
        "Optional: hydro-excavation package, water level lights, automatic level wind and pump-off system",
      ],
      apps: [
        "Mainline and lateral cleaning",
        "Storm catch basin cleaning",
        "Stoppages, roots and grease",
        "Wastewater and stormwater maintenance",
        "Hydro-excavation (with the optional package)",
      ],
      incl: INCL_EN,
    },
  }),
  equipo({
    slug: "mini-combinado-pipehunter-3-yardas-sin-cdl",
    sku: "PH-MINI-3",
    category: "vactor",
    kpis: {
      pressure: { es: "Hasta 4,000 PSI", en: "Up to 4,000 PSI" },
      flow: { es: "30–50 GPM", en: "30–50 GPM" },
      capacity: { es: "3 yd³ · 600 gal", en: "3 yd³ · 600 gal" },
      format: { es: "Camión sin CDL", en: "Non-CDL truck" },
    },
    es: {
      name: "Mini combinado PipeHunter™ de 3 yardas sin CDL",
      summary: "Camión combinado de 3 yardas que se maneja sin licencia CDL, con tanque de agua de 600 galones y soplador de 3,300 CFM.",
      description:
        "El mini combinado PipeHunter™ de 3 yardas lleva el hidrolavado y la succión a un camión de 26,000 lb de peso bruto que se maneja sin licencia comercial (CDL). Así tu cuadrilla sale a trabajar sin esperar a un operador con licencia, y la distancia corta entre ejes le permite moverse en callejones y calles estrechas.\n\n" +
        "Su tanque integrado de acero inoxidable separa 600 galones de agua y 3 yardas de escombro. La bomba triplex de transmisión directa da 30 GPM a 4,000 PSI con manguera de 1/2\", o 40 a 50 GPM a 3,000 PSI con manguera de 3/4\": suficiente para limpiar colectores, no solo laterales. Es una opción práctica para ciudades de cualquier tamaño y para contratistas.",
      specs: [
        "Chasis sin CDL de 26,000 lb (GVWR)",
        "Tanque integrado de acero inoxidable: 600 galones de agua y 3 yardas de escombro",
        'Sistemas de agua: 30 GPM a 4,000 PSI (1/2"), 40 GPM a 3,000 PSI (3/4") o 50 GPM a 3,000 PSI (3/4")',
        "Bomba de agua triplex de transmisión directa",
        "Soplador de desplazamiento positivo de 3,300 CFM, transmisión por bandas",
        'Brazo extensible de 6" con rotación de 180°',
        "Carrete hidráulico frontal con articulación y rotación de 180°",
        "Doble separador ciclónico",
        "Compuerta trasera y levante de caja hidráulicos, con seguros de sobrecentro",
        "Hidráulica siempre activa y bandejas de herramientas a los lados",
        "Opcional: paquete de hidroexcavación con 50 ft de manguera en carrete retráctil, control inalámbrico, luces de nivel de agua y cámaras de reversa",
      ],
      apps: [
        "Limpieza de colectores y laterales",
        "Coladeras pluviales",
        "Raíces, grasa y taponamientos",
        "Limpieza de obras",
        "Hidroexcavación (con el paquete opcional)",
      ],
      incl: INCL_ES,
    },
    en: {
      name: "PipeHunter™ 3-Yard Non-CDL Mini Combo",
      summary: "3-yard combination truck that runs without a CDL, with a 600-gallon water tank and a 3,300 CFM blower.",
      description:
        "The PipeHunter™ 3-yard mini combo brings jetting and vacuum to a 26,000 lb GVWR truck that does not require a commercial driver's license (CDL). Crews get to work without waiting for a licensed driver, and the short wheelbase makes it easy to turn in alleys and crowded streets.\n\n" +
        "Its integrated stainless steel tank holds 600 gallons of water and 3 yards of debris. The direct-drive triplex pump delivers 30 GPM at 4,000 PSI on 1/2\" hose, or 40 to 50 GPM at 3,000 PSI on 3/4\" hose: enough to clean mainlines, not just laterals. It is a practical choice for cities of any size and for contractors.",
      specs: [
        "Non-CDL chassis, 26,000 lb GVWR",
        "Integrated stainless steel tank: 600 gallons of water and 3 yards of debris",
        'Water systems: 30 GPM at 4,000 PSI (1/2"), 40 GPM at 3,000 PSI (3/4") or 50 GPM at 3,000 PSI (3/4")',
        "Direct-drive triplex water pump",
        "3,300 CFM positive displacement blower, V-belt drive",
        '6" extendable boom with 180° rotation',
        "Hydraulic front reel with 180° articulation and rotation",
        "Dual cyclone separator",
        "Hydraulic rear door and body lift with over-center locks",
        "Full-time live hydraulics and side tool trays",
        "Optional: hydro-excavation package with 50 ft of hose on a retractable reel, wireless remote, water level lights and backup cameras",
      ],
      apps: [
        "Mainline and lateral cleaning",
        "Storm catch basins",
        "Roots, grease and stoppages",
        "Jobsite cleanup",
        "Hydro-excavation (with the optional package)",
      ],
      incl: INCL_EN,
    },
  }),
  equipo({
    slug: "mini-combinado-pipehunter-tanques-de-aluminio",
    sku: "PH-MINI-3S",
    category: "vactor",
    kpis: {
      capacity: { es: "3 yd³", en: "3 yd³" },
      format: { es: "Camión sin CDL", en: "Non-CDL truck" },
    },
    es: {
      name: "Mini combinado PipeHunter™ de 3 yardas con tanques de aluminio",
      summary: "Versión del mini combinado sin CDL con tanques redondos de agua de aluminio y opción de uno o dos motores.",
      description:
        "Esta versión del mini combinado PipeHunter™ de 3 yardas lleva el agua en tanques redondos de aluminio a los lados de la caja de escombro. Igual que el modelo de un solo tanque, se maneja sin licencia CDL y sirve para limpiar coladeras, colectores y laterales con un camión compacto.\n\n" +
        "Se puede pedir con uno o dos motores auxiliares, a diésel o gasolina, y con el carrete hidráulico al frente o atrás. El brazo telescópico tiene 250° de giro y el doble separador ciclónico protege el soplador. Pregúntanos por la configuración de agua y vacío que necesitas.",
      specs: [
        "Caja de escombro de 3 yardas",
        "Tanques redondos de agua de aluminio",
        "Sistema de agua a alta presión con varias opciones de caudal",
        "Uno o dos motores auxiliares industriales, a diésel o gasolina",
        "Brazo telescópico hidráulico con 250° de giro",
        "Carrete hidráulico al frente o atrás, con guía de enrollado",
        "Doble separador ciclónico y rompedor de vacío",
        "Compuerta trasera abatible con seguros hidráulicos",
        "Controles en el carrete, con control alámbrico o inalámbrico opcional",
        "Opcional: sopladores más grandes, cámaras de reversa, cajas de herramientas de aluminio y descarga hidráulica (pump-off)",
      ],
      apps: ["Coladeras pluviales", "Limpieza de colectores y laterales", "Trabajo en calles estrechas"],
      incl: INCL_ES,
    },
    en: {
      name: "PipeHunter™ 3-Yard Mini Combo with Aluminum Tanks",
      summary: "Non-CDL mini combo version with round aluminum water tanks and a choice of one or two engines.",
      description:
        "This version of the PipeHunter™ 3-yard mini combo carries its water in round aluminum tanks alongside the debris body. Like the single-barrel model, it runs without a CDL and handles catch basins, mainlines and laterals from a compact truck.\n\n" +
        "It can be ordered with one or two auxiliary engines, diesel or gas, and with the hydraulic reel in front or in back. The telescoping boom has 250° of range and the dual cyclone separator protects the blower. Ask us about the water and vacuum setup you need.",
      specs: [
        "3-yard debris body",
        "Round aluminum water tanks",
        "High-pressure water system with several flow options",
        "Single or dual industrial auxiliary engines, diesel or gas",
        "Hydraulic telescoping boom with 250° of range",
        "Front or rear hydraulic reel with hose rewind guide",
        "Dual cyclone separator and vacuum breaker",
        "Hinged rear debris door with hydraulic locks",
        "Reel-mounted controls with optional wired or wireless remote",
        "Optional: larger blowers, backup cameras, aluminum tool boxes and hydraulic pump-off",
      ],
      apps: ["Storm catch basins", "Mainline and lateral cleaning", "Work on narrow streets"],
      incl: INCL_EN,
    },
  }),
  equipo({
    slug: "remolque-combinado-vachunter",
    sku: "PH-VACH-TR",
    category: "vactor",
    kpis: { format: { es: "Remolque", en: "Trailer" } },
    es: {
      name: "Remolque combinado VacHunter™",
      summary: "Remolque de succión e hidrolavado con soplador y bomba a diésel, tanques de aluminio y brazo hidráulico articulado.",
      description:
        "El remolque combinado VacHunter™ de PipeHunter™ ofrece succión e hidrolavado sin dedicar un camión completo: se engancha a tu vehículo de trabajo y llega a obras, coladeras y estaciones donde no conviene meter un combinado grande.\n\n" +
        "El soplador de desplazamiento positivo y la bomba de agua funcionan con motor a diésel. Los tanques de agua son de aluminio rolado y el bastidor y los tanques llevan recubrimiento de polímero. El brazo hidráulico articulado y extensible, junto con la filtración ciclónica, facilita trabajar con orden y proteger el soplador.",
      specs: [
        "Soplador de desplazamiento positivo y bomba de agua con motor a diésel",
        "Tanques de agua de aluminio rolado",
        "Bastidor y tanques con recubrimiento de polímero",
        "Brazo hidráulico articulado y extensible",
        "Filtración ciclónica",
        "Banco de válvulas hidráulicas",
        "Opcional: más largo de brazo, más capacidad de agua, sistema de agua mayor, carrete trasero, segundo tanque de escombro, control inalámbrico o alámbrico, carretes retráctiles, ejes reforzados, frenos hidráulicos y descarga por la compuerta (pump-off)",
      ],
      apps: ["Limpieza de coladeras y cárcamos", "Limpieza de obras", "Apoyo a cuadrillas de hidrolavado"],
      incl: INCL_ES,
    },
    en: {
      name: "VacHunter™ Combination Trailer",
      summary: "Jet/vac trailer with a diesel blower and water pump, aluminum tanks and a hydraulic articulating boom.",
      description:
        "The PipeHunter™ VacHunter™ combination trailer delivers vacuum and jetting without tying up a full truck: it hitches to your work vehicle and reaches jobsites, catch basins and stations where a large combo does not make sense.\n\n" +
        "The positive displacement blower and water pump are diesel-powered. Water tanks are rolled aluminum, and the frame and tanks carry a polymer coating. The hydraulic articulating, extendable boom and the cyclone filtration keep the work tidy and protect the blower.",
      specs: [
        "Diesel-powered positive displacement blower and water pump",
        "Rolled aluminum water tanks",
        "Polymer-coated frame and tank assemblies",
        "Hydraulic articulating and extendable boom",
        "Cyclone filtration package",
        "Hydraulic valve control bank",
        "Optional: longer boom, more water capacity, larger water system, rear reel, second debris tank, wireless or pendant remote, retractable reels, heavy-duty axles, hydraulic brakes and rear-door pump-off",
      ],
      apps: ["Catch basin and wet well cleaning", "Jobsite cleanup", "Support for jetting crews"],
      incl: INCL_EN,
    },
  }),
  equipo({
    slug: "jetter-pipehunter-en-camion-servicio-mediano",
    sku: "PH-TJ-MD",
    category: "desasolve",
    kpis: {
      pressure: { es: "Hasta 4,000 PSI", en: "Up to 4,000 PSI" },
      flow: { es: "25–50 GPM", en: "25–50 GPM" },
      capacity: { es: "500–700 gal", en: "500–700 gal" },
      format: { es: "Camión clase 5–6", en: "Class 5–6 truck" },
    },
    es: {
      name: "Jetter PipeHunter™ en camión de servicio mediano",
      summary: "Hidrolavadora montada en camión clase 5 a 6, con tanque de 500 a 700 galones y carrete de hasta 1,200 ft.",
      description:
        "El jetter PipeHunter™ de servicio mediano se monta en camiones clase 5 a 6 y convierte tu vehículo en una unidad de hidrolavado lista para colectores y laterales. El tanque de agua de una sola pieza, rotomoldado, va de 500 a 700 galones, y la bomba triplex se mueve con la toma de fuerza del camión o con un motor auxiliar.\n\n" +
        "Puedes elegir el sistema de agua según tu trabajo: desde 25 GPM a 4,000 PSI con manguera de 1/2\" hasta 50 GPM a 3,000 PSI con manguera de 3/4\". El carrete hidráulico admite hasta 1,200 ft, gira sobre un rodamiento de 10\" y se pide sencillo o doble.",
      specs: [
        "Tanque de agua rotomoldado de una pieza: de 500 a 700 galones",
        "Chasis clase 5 a 6",
        "Bomba triplex accionada por toma de fuerza (PTO) o por motor auxiliar",
        'Sistemas de agua: 25 GPM a 4,000 PSI (1/2"), 30 GPM a 3,000 PSI, 40 GPM a 2,500 PSI o 50 GPM a 3,000 PSI (3/4")',
        "Carrete hidráulico de hasta 1,200 ft, sencillo o doble",
        'Rodamiento de giro de 10" con engrane sin fin para articular el carrete',
        "Unión giratoria de 90° PipeHunter™ con lubricación automática opcional",
        'Bastidor de acero estructural de 6" soldado, con base integrada para la bomba',
        "Línea de succión con malla y válvula de alivio reconstruible",
        "Opcional: luces LED de trabajo y seguridad, y kit de carro para laterales",
      ],
      apps: ["Limpieza de colectores y laterales", "Raíces y grasa", "Mantenimiento preventivo municipal"],
      incl: INCL_ES,
    },
    en: {
      name: "PipeHunter™ Medium Duty Truck Jetter",
      summary: "Jetter for class 5 to 6 trucks with a 500 to 700 gallon tank and a reel of up to 1,200 ft.",
      description:
        "The PipeHunter™ medium duty jetter mounts on class 5 to 6 trucks and turns your vehicle into a jetting unit ready for mainlines and laterals. The one-piece roto-molded water tank holds 500 to 700 gallons, and the triplex pump is driven by the truck's PTO or by an auxiliary engine.\n\n" +
        "Choose the water system for your work: from 25 GPM at 4,000 PSI on 1/2\" hose up to 50 GPM at 3,000 PSI on 3/4\" hose. The hydraulic reel holds up to 1,200 ft, turns on a 10\" bearing, and comes single or dual.",
      specs: [
        "One-piece roto-molded water tank: 500 to 700 gallons",
        "Class 5 to 6 chassis",
        "Triplex pump driven by PTO or auxiliary engine",
        'Water systems: 25 GPM at 4,000 PSI (1/2"), 30 GPM at 3,000 PSI, 40 GPM at 2,500 PSI or 50 GPM at 3,000 PSI (3/4")',
        "Hydraulic reel up to 1,200 ft, single or dual",
        '10" worm-gear articulating drive bearing',
        "PipeHunter™ 90° swivel union with optional auto lube",
        '6" welded structural steel frame with integrated pump pad',
        "Screened suction line and rebuildable relief valve",
        "Optional: LED work and safety lighting, and lateral cart kit",
      ],
      apps: ["Mainline and lateral cleaning", "Roots and grease", "Municipal preventive maintenance"],
      incl: INCL_EN,
    },
  }),
  equipo({
    slug: "jetter-pipehunter-en-camion-servicio-pesado",
    sku: "PH-TJ-HD",
    category: "desasolve",
    kpis: {
      pressure: { es: "Hasta 3,000 PSI", en: "Up to 3,000 PSI" },
      flow: { es: "40–80 GPM", en: "40–80 GPM" },
      capacity: { es: "1,000–4,000 gal", en: "1,000–4,000 gal" },
      format: { es: "Camión clase 6–8", en: "Class 6–8 truck" },
    },
    es: {
      name: "Jetter PipeHunter™ en camión de servicio pesado",
      summary: "Hidrolavadora para camión clase 6 a 8, con tanque de 1,000 a 4,000 galones y caudales de hasta 80 GPM.",
      description:
        "El jetter PipeHunter™ de servicio pesado está hecho para colectores grandes y jornadas largas. Se monta en camiones clase 6 a 8 con un tanque rotomoldado de 1,000 a 4,000 galones, para trabajar más tiempo sin ir a cargar agua.\n\n" +
        "Los sistemas de agua van de 40 a 80 GPM, con manguera de 3/4\" o de 1\", y la bomba triplex se acciona con la toma de fuerza o con motor auxiliar. El carrete admite hasta 1,200 ft y se pide sencillo, doble o al frente, con opción de carrete bajo para cargar la manguera con menos esfuerzo.",
      specs: [
        "Tanque de agua rotomoldado de una pieza: de 1,000 a 4,000 galones",
        "Chasis clase 6 a 8",
        "Bomba triplex accionada por toma de fuerza (PTO) o por motor auxiliar",
        'Sistemas de agua: 40 o 50 GPM a 3,000 PSI (3/4"); 60 GPM a 2,000–3,000 PSI o 80 GPM a 2,000–2,500 PSI (1")',
        "Carrete hidráulico de hasta 1,200 ft: sencillo, doble o montado al frente",
        'Opcional: rodamiento de giro de 10" y carrete bajo (de 8" a 12" bajo los largueros del chasis)',
        "Unión giratoria de 90° PipeHunter™ con lubricación automática opcional",
        'Bastidor de acero estructural de 6" soldado, con base integrada para la bomba',
        "Opcional: embrague eléctrico para la toma de fuerza y luces LED",
      ],
      apps: ["Colectores de gran diámetro", "Jornadas largas de limpieza municipal", "Raíces, grasa y sedimento pesado"],
      incl: INCL_ES,
    },
    en: {
      name: "PipeHunter™ Heavy Duty Truck Jetter",
      summary: "Jetter for class 6 to 8 trucks with a 1,000 to 4,000 gallon tank and flows of up to 80 GPM.",
      description:
        "The PipeHunter™ heavy duty jetter is built for large mains and long shifts. It mounts on class 6 to 8 trucks with a roto-molded tank of 1,000 to 4,000 gallons, so crews work longer between water fills.\n\n" +
        "Water systems range from 40 to 80 GPM on 3/4\" or 1\" hose, and the triplex pump is driven by PTO or by an auxiliary engine. The reel holds up to 1,200 ft and comes single, dual or front-mounted, with an optional drop reel that makes loading hose easier.",
      specs: [
        "One-piece roto-molded water tank: 1,000 to 4,000 gallons",
        "Class 6 to 8 chassis",
        "Triplex pump driven by PTO or auxiliary engine",
        'Water systems: 40 or 50 GPM at 3,000 PSI (3/4"); 60 GPM at 2,000–3,000 PSI or 80 GPM at 2,000–2,500 PSI (1")',
        "Hydraulic reel up to 1,200 ft: single, dual or front mount",
        'Optional: 10" articulating bearing and drop reel (8" to 12" below the chassis rails)',
        "PipeHunter™ 90° swivel union with optional auto lube",
        '6" welded structural steel frame with integrated pump pad',
        "Optional: PTO electric clutch and LED lighting",
      ],
      apps: ["Large-diameter mains", "Long municipal cleaning shifts", "Roots, grease and heavy sediment"],
      incl: INCL_EN,
    },
  }),
  equipo({
    slug: "jetter-pipehunter-remolque-un-eje",
    sku: "PH-TRJ-1",
    category: "desasolve",
    kpis: {
      pressure: { es: "Hasta 4,000 PSI", en: "Up to 4,000 PSI" },
      flow: { es: "18–40 GPM", en: "18–40 GPM" },
      capacity: { es: "300 o 400 gal", en: "300 or 400 gal" },
      format: { es: "Remolque de un eje", en: "Single-axle trailer" },
    },
    es: {
      name: "Jetter PipeHunter™ en remolque de un eje",
      summary: "Hidrolavadora en remolque de un eje con tanque de 300 o 400 galones, motor a diésel y carrete de hasta 1,200 ft.",
      description:
        "El jetter PipeHunter™ en remolque de un eje es una unidad compacta para contratistas y municipios que necesitan hidrolavar laterales y colectores sin dedicar un camión. Lleva un tanque rotomoldado de 300 o 400 galones, motor auxiliar a diésel y tanques de combustible e hidráulico de aluminio.\n\n" +
        "Puedes elegir entre cuatro sistemas de agua, desde 18 GPM a 4,000 PSI con manguera de 1/2\" hasta 40 GPM a 2,500 PSI con manguera de 3/4\". La bomba triplex trae émbolos de cerámica (de acero inoxidable como opción) y el carrete hidráulico admite hasta 1,200 ft de manguera.",
      specs: [
        "Tanque de agua rotomoldado de una pieza: 300 o 400 galones",
        "Motor auxiliar a diésel; tanques de combustible e hidráulico de aluminio",
        "Bomba triplex con émbolos de cerámica (opcional: acero inoxidable)",
        'Sistemas de agua: 18 o 25 GPM a 4,000 PSI (1/2"); 35 GPM a 2,000 PSI o 40 GPM a 2,500 PSI (3/4")',
        "Carrete hidráulico de hasta 1,200 ft; rodamiento de giro de 10\" opcional",
        "Unión giratoria de 90° PipeHunter™ con lubricación automática opcional",
        'Bastidor de acero estructural de 6" soldado, con bandeja de almacenamiento',
        "Caja de herramientas con llave en la lanza y luces DOT empotradas",
        "Eje de torsión con frenos eléctricos",
        "Opcional: embrague eléctrico y luces LED de trabajo y seguridad",
      ],
      apps: ["Laterales residenciales y comerciales", "Colectores municipales de diámetro chico y mediano", "Contratistas de drenaje"],
      incl: INCL_ES,
    },
    en: {
      name: "PipeHunter™ Single Axle Trailer Jetter",
      summary: "Single-axle trailer jetter with a 300 or 400 gallon tank, diesel engine and a reel of up to 1,200 ft.",
      description:
        "The PipeHunter™ single axle trailer jetter is a compact unit for contractors and municipalities that need to jet laterals and mainlines without tying up a truck. It carries a 300 or 400 gallon roto-molded tank, a diesel auxiliary engine, and aluminum fuel and hydraulic tanks.\n\n" +
        "Choose from four water systems, from 18 GPM at 4,000 PSI on 1/2\" hose up to 40 GPM at 2,500 PSI on 3/4\" hose. The triplex pump comes with ceramic plungers (stainless steel optional) and the hydraulic reel holds up to 1,200 ft of hose.",
      specs: [
        "One-piece roto-molded water tank: 300 or 400 gallons",
        "Diesel auxiliary engine; aluminum fuel and hydraulic tanks",
        "Triplex pump with ceramic plungers (optional stainless steel)",
        'Water systems: 18 or 25 GPM at 4,000 PSI (1/2"); 35 GPM at 2,000 PSI or 40 GPM at 2,500 PSI (3/4")',
        'Hydraulic reel up to 1,200 ft; optional 10" articulating bearing',
        "PipeHunter™ 90° swivel union with optional auto lube",
        '6" welded structural steel frame with storage tray',
        "Locking drawbar tool box and recessed DOT lighting",
        "Torsion axle with electric brakes",
        "Optional: electric clutch and LED work and safety lighting",
      ],
      apps: ["Residential and commercial laterals", "Small and mid-size municipal mains", "Drain cleaning contractors"],
      incl: INCL_EN,
    },
  }),
  equipo({
    slug: "jetter-pipehunter-remolque-doble-eje",
    sku: "PH-TRJ-2",
    category: "desasolve",
    kpis: {
      pressure: { es: "Hasta 4,000 PSI", en: "Up to 4,000 PSI" },
      flow: { es: "18–80 GPM", en: "18–80 GPM" },
      capacity: { es: "500 o 700 gal", en: "500 or 700 gal" },
      format: { es: "Remolque doble eje", en: "Tandem-axle trailer" },
    },
    es: {
      name: "Jetter PipeHunter™ en remolque de doble eje",
      summary: "Hidrolavadora en remolque tándem con tanque de 500 o 700 galones y sistemas de agua de 18 a 80 GPM.",
      description:
        "El jetter PipeHunter™ en remolque de doble eje da la capacidad de una unidad grande sin necesidad de un camión dedicado. Su tanque rotomoldado de 500 o 700 galones y sus ejes de torsión tándem con frenos eléctricos lo hacen estable en carretera y en obra.\n\n" +
        "Es el remolque con más opciones de agua: desde 18 GPM a 4,000 PSI con manguera de 1/2\" hasta 60 u 80 GPM a 2,000 PSI con manguera de 1\", para colectores de mayor diámetro. Se puede pedir con uno o dos carretes de hasta 1,000 ft y con el kit de carro para laterales.",
      specs: [
        "Tanque de agua rotomoldado de una pieza: 500 o 700 galones",
        "Motor auxiliar a diésel; tanques de combustible e hidráulico de aluminio",
        "Bomba de agua triplex",
        'Sistemas de agua: 18 GPM a 4,000 PSI (1/2"); 25 GPM a 4,000 PSI, 30 GPM a 3,000 PSI, 40 GPM a 2,500 PSI o 50 GPM a 3,000 PSI (3/4"); 60/80 GPM a 2,000 PSI (1")',
        "Carrete hidráulico de hasta 1,000 ft, sencillo o doble; rodamiento de giro de 10\" opcional",
        "Unión giratoria de 90° PipeHunter™ con lubricación automática opcional",
        'Bastidor de acero estructural de 6" soldado, con bandeja de almacenamiento',
        "Caja de herramientas con llave en la lanza y luces DOT empotradas",
        "Ejes de torsión tándem con frenos eléctricos",
        "Opcional: embrague eléctrico, luces LED y kit de carro para laterales",
      ],
      apps: ["Colectores municipales", "Laterales con el carro opcional", "Contratistas que necesitan más agua y caudal"],
      incl: INCL_ES,
    },
    en: {
      name: "PipeHunter™ Tandem Axle Trailer Jetter",
      summary: "Tandem trailer jetter with a 500 or 700 gallon tank and water systems from 18 to 80 GPM.",
      description:
        "The PipeHunter™ tandem axle trailer jetter gives you the capacity of a large unit without a dedicated truck. Its 500 or 700 gallon roto-molded tank and tandem torsion axles with electric brakes keep it stable on the road and on the job.\n\n" +
        "It has the widest choice of water systems in the trailer line: from 18 GPM at 4,000 PSI on 1/2\" hose up to 60 or 80 GPM at 2,000 PSI on 1\" hose for larger mains. It can be ordered with one or two reels of up to 1,000 ft and with the lateral cart kit.",
      specs: [
        "One-piece roto-molded water tank: 500 or 700 gallons",
        "Diesel auxiliary engine; aluminum fuel and hydraulic tanks",
        "Triplex water pump",
        'Water systems: 18 GPM at 4,000 PSI (1/2"); 25 GPM at 4,000 PSI, 30 GPM at 3,000 PSI, 40 GPM at 2,500 PSI or 50 GPM at 3,000 PSI (3/4"); 60/80 GPM at 2,000 PSI (1")',
        'Hydraulic reel up to 1,000 ft, single or dual; optional 10" articulating bearing',
        "PipeHunter™ 90° swivel union with optional auto lube",
        '6" welded structural steel frame with storage tray',
        "Locking drawbar tool box and recessed DOT lighting",
        "Tandem torsion axles with electric brakes",
        "Optional: electric clutch, LED lighting and lateral cart kit",
      ],
      apps: ["Municipal mains", "Laterals with the optional cart", "Contractors who need more water and flow"],
      incl: INCL_EN,
    },
  }),
  equipo({
    slug: "jetter-pipehunter-skid-225-galones",
    sku: "PH-SKID",
    category: "desasolve",
    kpis: {
      pressure: { es: "3,000 PSI", en: "3,000 PSI" },
      flow: { es: "15 GPM", en: "15 GPM" },
      capacity: { es: "225 gal", en: "225 gal" },
      format: { es: "Skid", en: "Skid" },
    },
    es: {
      name: "Jetter PipeHunter™ tipo skid de 225 galones",
      summary: "Hidrolavadora sobre base (skid) de 15 GPM a 3,000 PSI, con motor Honda® de 24.1 HP y tanque de 225 galones.",
      description:
        "El jetter PipeHunter™ tipo skid es una unidad completa sobre una base de acero que se monta en la plataforma de un camión o en un remolque, y se mueve con montacargas. Es la forma más sencilla de sumar hidrolavado a un vehículo que ya tienes.\n\n" +
        "Su motor Honda® de 24.1 HP mueve una bomba triplex de 15 GPM a 3,000 PSI. El carrete eléctrico guarda 400 ft de manguera de 1/2\" y un segundo carrete lleva 100 ft de manguera de jardín para cargar el tanque de 225 galones. Con su válvula de varios flujos también sirve como hidrolavadora a presión.",
      specs: [
        "Sistema de agua de 15 GPM a 3,000 PSI",
        "Motor Honda® de 24.1 HP",
        "Bomba de agua triplex",
        'Carrete con enrollado eléctrico para 400 ft de manguera de 1/2"',
        "Carrete de llenado con 100 ft de manguera de jardín",
        "Tanque de agua de polietileno de 225 galones",
        'Base (skid) de 3" con entradas para montacargas',
        "Válvula de varios flujos y caja de herramientas de acero con llave",
        "Se monta en la plataforma de un camión o en un remolque",
      ],
      apps: ["Laterales residenciales y comerciales", "Limpieza a presión", "Flotillas que quieren aprovechar un vehículo existente"],
      incl: ["Unidad sobre base (skid) lista para montar", "Carrete de manguera y carrete de llenado"],
    },
    en: {
      name: "PipeHunter™ 225 Gallon Skid Jetter",
      summary: "15 GPM at 3,000 PSI skid jetter with a 24.1 HP Honda® engine and a 225-gallon tank.",
      description:
        "The PipeHunter™ skid jetter is a complete unit on a steel base that mounts on a flatbed truck or a trailer and moves with a forklift. It is the simplest way to add jetting to a vehicle you already own.\n\n" +
        "Its 24.1 HP Honda® engine drives a triplex pump rated at 15 GPM at 3,000 PSI. The electric rewind reel holds 400 ft of 1/2\" hose, and a second reel carries 100 ft of garden hose to fill the 225-gallon tank. With its multi-flow valve it also works as a pressure washer.",
      specs: [
        "15 GPM at 3,000 PSI water system",
        "24.1 HP Honda® engine",
        "Triplex water pump",
        'Electric rewind reel for 400 ft of 1/2" hose',
        "Fill reel with 100 ft of garden hose",
        "225-gallon polyethylene water tank",
        '3" skid frame with forklift pockets',
        "Multi-flow valve and locking steel tool box",
        "Mounts on a flatbed truck or a trailer",
      ],
      apps: ["Residential and commercial laterals", "Pressure washing", "Fleets that want to use an existing vehicle"],
      incl: ["Skid-mounted unit ready to install", "Hose reel and fill reel"],
    },
  }),
  equipo({
    slug: "jetter-electrico-pipehunter-e-drive",
    sku: "PH-EDRIVE",
    category: "desasolve",
    kpis: {
      pressure: { es: "Hasta 4,000 PSI", en: "Up to 4,000 PSI" },
      flow: { es: "12–35 GPM", en: "12–35 GPM" },
      format: { es: "Eléctrico", en: "Electric" },
    },
    es: {
      name: "Jetter eléctrico PipeHunter™ E-Drive",
      summary: "Hidrolavadora 100% eléctrica en camión o remolque, de 12 a 35 GPM y hasta 4,000 PSI, con baterías recargables.",
      description:
        "El jetter PipeHunter™ E-Drive funciona con baterías en lugar de motor de combustión: sin humo, con poco ruido y sin cargar combustible para la unidad de hidrolavado. Se ofrece montado en camión o en remolque y entrega de 12 a 35 GPM, con presiones de hasta 4,000 PSI.\n\n" +
        "La bomba triplex se mueve directamente con un motor eléctrico con control de velocidad. Una pantalla digital muestra la carga de las baterías y el tiempo de trabajo estimado, y las baterías se recargan de noche con cargador nivel 1, 2 o 3, o mientras el vehículo circula. Conserva el mismo carrete hidráulico de los demás jetters PipeHunter™.",
      specs: [
        "De 12 a 35 GPM, con presiones de hasta 4,000 PSI",
        "Montaje en camión o en remolque",
        "Bomba triplex movida directamente por motor eléctrico, con control de velocidad",
        "Paquetes de baterías con detección de bajo voltaje; varias configuraciones",
        "Pantalla digital con la carga y el tiempo de trabajo estimado",
        "Carga nivel 1, 2 o 3, o regeneración mientras el vehículo circula",
        "Carrete de manguera hidráulico",
        "Opcional: varios paquetes de luces, generador portátil con contactos de 110 VAC y unidad hidráulica para herramientas",
      ],
      apps: ["Trabajo nocturno o en zonas residenciales", "Espacios cerrados o con restricciones de emisiones", "Limpieza de colectores y laterales"],
      incl: INCL_ES,
    },
    en: {
      name: "PipeHunter™ E-Drive Electric Jetter",
      summary: "100% electric truck or trailer jetter, 12 to 35 GPM at up to 4,000 PSI, with rechargeable battery packs.",
      description:
        "The PipeHunter™ E-Drive jetter runs on batteries instead of a combustion engine: no exhaust, low noise and no fuel to haul for the jetting unit. It is offered truck-mounted or trailer-mounted and delivers 12 to 35 GPM at pressures of up to 4,000 PSI.\n\n" +
        "The triplex pump is driven directly by an electric motor with speed control. A digital display shows battery status and estimated runtime, and the packs recharge overnight on Level 1, 2 or 3 charging, or while the vehicle drives. It keeps the same hydraulic reel as other PipeHunter™ jetters.",
      specs: [
        "12 to 35 GPM at pressures up to 4,000 PSI",
        "Truck-mounted or trailer-mounted",
        "Triplex pump driven directly by an electric motor with speed control",
        "Managed battery packs with low-voltage detection; several configurations",
        "Digital display for battery status and estimated runtime",
        "Level 1, 2 or 3 charging, or regeneration while driving",
        "Hydraulic hose reel",
        "Optional: lighting packages, portable generator with 110 VAC outlets and hydraulic power pack for tools",
      ],
      apps: ["Night work and residential areas", "Enclosed spaces or emission-restricted sites", "Mainline and lateral cleaning"],
      incl: INCL_EN,
    },
  }),
  equipo({
    slug: "equipo-para-servidumbres-pipehunter-sidekick",
    sku: "PH-SIDEKICK",
    category: "desasolve",
    kpis: {
      capacity: { es: "600–1,000 ft", en: "600–1,000 ft" },
      format: { es: "Para servidumbres", en: "Easement unit" },
    },
    es: {
      name: "Equipo para servidumbres PipeHunter™ SideKick",
      summary: "Unidad con tracción hidráulica en todas las ruedas para llevar el carrete de hidrolavado a servidumbres y patios.",
      description:
        "El SideKick de PipeHunter™ resuelve uno de los trabajos más difíciles: limpiar líneas que pasan por servidumbres, patios traseros y terrenos donde no entra un camión. Es una unidad autopropulsada con tracción hidráulica en todas las ruedas, sin cadenas, que lleva el carrete hasta el pozo.\n\n" +
        "Admite carretes de 600 a 1,000 ft con manguera de 3/4\" o de 1\", con los controles montados en el carrete. Se pide con motor a diésel o gasolina y puede sumar tracción de seis ruedas, más luces LED y un remolque de plataforma inclinable para transportarlo.",
      specs: [
        "Tracción hidráulica en todas las ruedas, sin cadenas",
        'Carretes de 600 a 1,000 ft, para manguera de 3/4" o de 1"',
        "Controles montados en el carrete",
        "Carrete con transmisión hidráulica y reducción por cadena",
        "Motor a diésel o gasolina",
        "Bastidor con recubrimiento de poliuretano y puntos de amarre para transporte",
        "Opcional: tracción de seis ruedas atornillable, luces LED adicionales y remolque de plataforma inclinable",
      ],
      apps: ["Servidumbres y patios traseros", "Pozos fuera del alcance del camión", "Terrenos blandos o con pendiente"],
      incl: INCL_ES,
    },
    en: {
      name: "PipeHunter™ SideKick Easement Unit",
      summary: "All-wheel hydraulic drive unit that takes the jetting reel into easements and backyards.",
      description:
        "The PipeHunter™ SideKick takes on one of the hardest jobs: cleaning lines that run through easements, backyards and ground a truck cannot reach. It is a self-propelled unit with chainless all-wheel hydraulic drive that carries the reel right to the manhole.\n\n" +
        "It takes 600 to 1,000 ft reels for 3/4\" or 1\" hose, with reel-mounted controls. It comes with a diesel or gas engine and can add six-wheel drive, extra LED lighting and a tilt-deck trailer for transport.",
      specs: [
        "Chainless all-wheel hydraulic drive",
        '600 to 1,000 ft reels for 3/4" or 1" hose',
        "Reel-mounted controls",
        "Hydraulic reel drive with chain reduction",
        "Diesel or gas engine",
        "Urethane-coated frame with tie-down points for transport",
        "Optional: bolt-on six-wheel drive, extra LED lighting and tilt-deck transport trailer",
      ],
      apps: ["Easements and backyards", "Manholes out of the truck's reach", "Soft or sloped ground"],
      incl: INCL_EN,
    },
  }),
  equipo({
    slug: "hidroexcavadora-pipehunter-en-camion",
    sku: "PH-HX",
    category: "succion-cono",
    kpis: {
      pressure: { es: "3,000–4,000 PSI", en: "3,000–4,000 PSI" },
      flow: { es: "15–25 GPM", en: "15–25 GPM" },
      format: { es: "Camión", en: "Truck" },
    },
    es: {
      name: "Hidroexcavadora PipeHunter™ en camión",
      summary: "Camión de hidroexcavación con tanque de acero inoxidable, soplador de 18\" o 27\" y sistemas eléctrico e hidráulico sencillos.",
      description:
        "La hidroexcavadora PipeHunter™ excava con agua a presión y succión, sin dañar tuberías ni cables enterrados. Sirve para descubrir servicios, abrir zanjas angostas, perforar para pilotes y buscar fugas de agua, incluso en clima frío.\n\n" +
        "Está diseñada para que la cuadrilla no dependa de una computadora: el sistema eléctrico de la caja es de 12 V sin controladores programables y la hidráulica usa un banco de válvulas sencillo. La bomba triplex se acciona directo de la toma de fuerza; el sistema estándar da 15 GPM a 3,000 PSI y hay una opción de hasta 25 GPM a 4,000 PSI. El tanque inclinable de acero inoxidable tiene barra de rociado para limpiarlo y compuerta trasera hidráulica de apertura total.",
      specs: [
        "Tanque de agua y escombro de acero inoxidable, inclinable, con barra de rociado para limpieza",
        'Soplador de desplazamiento positivo de 18" o 27", accionado por la caja de transferencia',
        'Brazo telescópico de 6" u 8" con rotación de 180°',
        'Bomba triplex accionada directo por toma de fuerza (PTO): 15 GPM a 3,000 PSI (1/2"); opción de hasta 25 GPM a 4,000 PSI',
        "Sistema eléctrico de 12 V sin PLC ni CAN-bus; banco de válvulas hidráulicas sencillo",
        "Doble separador ciclónico",
        "Compuerta trasera y levante de caja hidráulicos, con seguros de sobrecentro",
        "Uno o dos portatubos verticales",
        "Varias opciones de chasis, incluido modelo CDL de 46,000 lb o más",
        "Opcional: control inalámbrico y luces de nivel de agua y escombro",
      ],
      apps: ["Descubrir servicios enterrados (potholing)", "Zanjas angostas", "Perforación para pilotes", "Búsqueda de fugas de agua", "Excavación en espacios reducidos y en clima frío"],
      incl: INCL_ES,
    },
    en: {
      name: "PipeHunter™ Hydro Excavation Truck",
      summary: "Hydro excavation truck with a stainless steel tank, 18\" or 27\" blower and simple electrical and hydraulic systems.",
      description:
        "The PipeHunter™ hydro excavation truck digs with pressurized water and vacuum, without damaging buried pipes or cables. It handles daylighting, slot trenching, piling holes and water leak exploration, including cold-weather digging.\n\n" +
        "It is designed so crews do not depend on a laptop: the body runs a 12 V electrical system with no programmable controllers, and the hydraulics use a simple valve stack. The triplex pump is driven directly by PTO; the standard system delivers 15 GPM at 3,000 PSI, with an option of up to 25 GPM at 4,000 PSI. The tilting stainless steel tank has a spray bar cleanout and a full-opening hydraulic rear door.",
      specs: [
        "Tilting stainless steel water/debris tank with spray bar cleanout",
        '18" or 27" positive displacement blower driven through the transfer case',
        '6" or 8" telescoping boom with 180° rotation',
        'PTO direct-drive triplex pump: 15 GPM at 3,000 PSI (1/2"); option of up to 25 GPM at 4,000 PSI',
        "12 V body electrical with no PLC or CAN-bus; simple hydraulic valve stack",
        "Dual cyclone separator",
        "Hydraulic rear door and body lift with over-center locks",
        "Single or dual vertical tube racks",
        "Several chassis options, including a 46,000 lb and up CDL model",
        "Optional: wireless remote and water/debris level lights",
      ],
      apps: ["Daylighting and potholing", "Slot trenching", "Piling holes", "Water leak exploration", "Digging in tight spaces and cold weather"],
      incl: INCL_EN,
    },
  }),
  equipo({
    slug: "hidroexcavadora-pipehunter-sin-cdl",
    sku: "PH-HX-NC",
    category: "succion-cono",
    kpis: {
      pressure: { es: "3,000 PSI", en: "3,000 PSI" },
      flow: { es: "15 GPM", en: "15 GPM" },
      capacity: { es: "3, 4 o 5 yd³", en: "3, 4 or 5 yd³" },
      format: { es: "Camión sin CDL", en: "Non-CDL truck" },
    },
    es: {
      name: "Hidroexcavadora PipeHunter™ sin CDL de 3, 4 o 5 yardas",
      summary: "Camión de hidroexcavación de 26,000 lb que se maneja sin CDL, con caja de 3, 4 o 5 yardas y soplador de 3,300 CFM.",
      description:
        "La hidroexcavadora PipeHunter™ sin CDL comparte el diseño del mini combinado de 3 yardas: un camión de 26,000 lb de peso bruto que cualquier operador puede manejar sin licencia comercial y que da vuelta con facilidad en calles estrechas.\n\n" +
        "Se pide con caja de escombro de 3, 4 o 5 yardas y tanque de agua de acero inoxidable de 200 a 600 galones. Su bomba triplex trabaja a 3,000 PSI y 15 GPM para romper el suelo compactado, y el soplador de 3,300 CFM recoge el material. Además de hidroexcavar, sirve para limpiar coladeras y dar mantenimiento en plantas de tratamiento.",
      specs: [
        "Chasis sin CDL de 26,000 lb (GVWR)",
        "Caja de escombro de 3, 4 o 5 yardas",
        "Tanque de agua de acero inoxidable de 200 a 600 galones, integrado con la caja",
        'Bomba triplex de transmisión directa: 15 GPM a 3,000 PSI (1/2"), con carrete retráctil',
        "Soplador de desplazamiento positivo de 3,300 CFM",
        'Brazo telescópico y articulado de 6" con rotación de 180°',
        "Doble separador ciclónico y luces de nivel de agua",
        "Compuerta trasera y levante de caja hidráulicos, con seguros de sobrecentro",
        "Opcional: control inalámbrico y descarga hidráulica por la compuerta (pump-off)",
      ],
      apps: ["Hidroexcavación", "Limpieza de coladeras", "Mantenimiento de plantas de tratamiento", "Limpieza de obras"],
      incl: INCL_ES,
    },
    en: {
      name: "PipeHunter™ Non-CDL 3, 4 or 5 Yard Hydro-X Truck",
      summary: "26,000 lb hydro excavation truck that runs without a CDL, with a 3, 4 or 5 yard body and a 3,300 CFM blower.",
      description:
        "The PipeHunter™ non-CDL hydro-X truck shares the design of the 3-yard mini combo: a 26,000 lb GVWR truck that any operator can drive without a commercial license and that turns easily on narrow streets.\n\n" +
        "It comes with a 3, 4 or 5 yard debris body and a stainless steel water tank of 200 to 600 gallons. Its triplex pump works at 3,000 PSI and 15 GPM to break up compacted soil, and the 3,300 CFM blower picks up the spoils. Beyond hydro-excavation, it also cleans catch basins and handles treatment plant maintenance.",
      specs: [
        "Non-CDL chassis, 26,000 lb GVWR",
        "3, 4 or 5 yard debris body",
        "Integrated stainless steel water tank, 200 to 600 gallons",
        'Direct-drive triplex pump: 15 GPM at 3,000 PSI (1/2"), with retractable reel',
        "3,300 CFM positive displacement blower",
        '6" telescoping and articulating boom with 180° rotation',
        "Dual cyclone separator and water level lights",
        "Hydraulic rear door and body lift with over-center locks",
        "Optional: wireless remote and hydraulic rear-door pump-off",
      ],
      apps: ["Hydro-excavation", "Catch basin cleaning", "Treatment plant maintenance", "Jobsite cleanup"],
      incl: INCL_EN,
    },
  }),
  equipo({
    slug: "camion-de-vacio-vachunter",
    sku: "PH-VACH",
    category: "succion-cono",
    kpis: { format: { es: "Camión o remolque", en: "Truck or trailer" } },
    es: {
      name: "Unidad de vacío VacHunter™ en camión o remolque",
      summary: "Unidad de succión con soplador de desplazamiento positivo y brazo extensible, en camión o en remolque.",
      description:
        "La línea VacHunter™ de PipeHunter™ está pensada para trabajos donde lo principal es succionar: coladeras, cárcamos, fosas, derrames y limpieza de obras. Se arma sobre camión o en remolque, según cuánto material necesitas mover y cómo trabaja tu cuadrilla.\n\n" +
        "Usa un soplador de desplazamiento positivo y un brazo extensible para alcanzar el punto de trabajo. Los componentes principales llevan recubrimiento de poliuretano y la compuerta trasera cierra con seguro de sobrecentro. La capacidad de escombro y de agua se elige a pedido, igual que el control inalámbrico o alámbrico.",
      specs: [
        "Montaje en camión o en remolque",
        "Sistema de vacío con soplador de desplazamiento positivo",
        "Brazo extensible",
        "Varias opciones de sistema de agua",
        "Componentes con recubrimiento de poliuretano",
        "Seguro de sobrecentro en la compuerta trasera",
        "Opcional: varias capacidades de escombro y agua, control inalámbrico y alámbrico",
      ],
      apps: ["Limpieza de coladeras y cárcamos", "Derrames y limpieza de obras", "Mantenimiento de drenaje pluvial"],
      incl: INCL_ES,
    },
    en: {
      name: "VacHunter™ Vacuum Unit, Truck or Trailer",
      summary: "Vacuum unit with a positive displacement blower and extendable boom, truck- or trailer-mounted.",
      description:
        "The PipeHunter™ VacHunter™ line is built for jobs where vacuum comes first: catch basins, wet wells, pits, spills and jobsite cleanup. It is built on a truck or a trailer, depending on how much material you need to move and how your crew works.\n\n" +
        "It uses a positive displacement blower and an extendable boom to reach the work point. Major components carry a urethane polymer coating, and the rear door closes with an over-center lock. Debris and water capacities are chosen to order, as is a wireless or pendant remote.",
      specs: [
        "Truck-mounted or trailer-mounted",
        "Positive displacement blower vacuum system",
        "Extendable boom",
        "Several water system options",
        "Urethane polymer coated components",
        "Over-center rear door lock",
        "Optional: several debris and water capacities, wireless and pendant remote",
      ],
      apps: ["Catch basin and wet well cleaning", "Spills and jobsite cleanup", "Stormwater maintenance"],
      incl: INCL_EN,
    },
  }),
  equipo({
    slug: "camara-pipehunter-jet-eye",
    sku: "PH-JETEYE",
    category: "alcantarillado",
    kpis: {
      capacity: { es: 'Tubería hasta 48"', en: 'Pipe up to 48"' },
      format: { es: "Cámara en manguera", en: "Jet hose camera" },
    },
    es: {
      name: "Sistema de cámara PipeHunter™ Jet Eye",
      summary: "Cámara montada en la manguera de hidrolavado para inspeccionar mientras limpias, con video transmitido por WiFi.",
      description:
        "El Jet Eye de PipeHunter™ une la inspección y la limpieza: la cámara va en un patín al final de la manguera de hidrolavado y las boquillas en la parte trasera del patín la impulsan por la tubería. Así ves el estado de la línea en el mismo recorrido de limpieza, sin cambiar de equipo.\n\n" +
        "El cable de video viaja dentro de la manguera de hidrolavado y llega al panel de control. Desde ahí la imagen se transmite por WiFi y se puede ver en hasta 10 iPad® al mismo tiempo, aunque el operador se aleje del panel. El anillo de luz ilumina tuberías de hasta 15\" y hay iluminación adicional opcional para tuberías de hasta 48\". Un teclado en pantalla con plantillas facilita registrar las inspecciones.",
      specs: [
        "Cámara en patín al final de la manguera de hidrolavado; boquillas en la parte trasera del patín",
        "Cable de video de un conductor integrado dentro de la manguera",
        "Video cableado hasta el panel de control",
        "Transmisión por WiFi para ver en hasta 10 iPad® al mismo tiempo",
        'Anillo de luz para tuberías de hasta 15"; iluminación adicional opcional hasta 48"',
        "Teclado en pantalla con plantillas para registrar inspecciones",
      ],
      apps: ["Inspección durante el hidrolavado", "Verificación de limpieza", "Diagnóstico de colectores y laterales"],
      incl: ["Cámara en patín", "Panel de control con transmisión WiFi"],
    },
    en: {
      name: "PipeHunter™ Jet Eye Camera System",
      summary: "Camera mounted on the jet hose to inspect while you clean, with video broadcast over WiFi.",
      description:
        "The PipeHunter™ Jet Eye brings inspection and cleaning together: the camera rides on a skid at the end of the jet hose, and jets on the back of the skid pull it through the pipe. You see the condition of the line on the same cleaning pass, without switching equipment.\n\n" +
        "The video cable runs inside the jet hose to the control panel. From there the picture is broadcast over WiFi and can be viewed on up to 10 iPad® devices at once, even if the operator walks away from the panel. The light ring covers lines up to 15\", and optional extra lighting covers lines up to 48\". An onscreen keyboard with templates makes logging inspections easy.",
      specs: [
        "Skid-mounted camera on the end of the jet hose; jets on the back of the skid",
        "Single-conductor video cable embedded inside the jet hose",
        "Video hard-wired to the control panel",
        "WiFi broadcast for viewing on up to 10 iPad® devices at once",
        'Light ring for lines up to 15"; optional extra lighting up to 48"',
        "Onscreen keyboard with templates for logging inspections",
      ],
      apps: ["Inspection while jetting", "Cleaning verification", "Mainline and lateral diagnostics"],
      incl: ["Skid-mounted camera", "Control panel with WiFi broadcast"],
    },
  }),
];
