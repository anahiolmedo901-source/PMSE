import type { Locale } from "./config";

/*
 * Página de servicios (/es/servicios, /en/services): taller, refacciones e instalaciones.
 * Si PMSE agrega o deja de dar un servicio, se cambia aquí en los dos idiomas.
 */

export interface ServiceItem {
  id: string;
  name: string;
  desc: string;
  items: string[];
}

const es = {
  seoTitle: "Servicios: taller, refacciones e instalación de torretas y cámaras de reversa",
  metaDescription:
    "Taller en Gardena, CA: reparación y mantenimiento de equipo de drenaje, refacciones, instalación de luces de emergencia y de cámaras de reversa en camiones de trabajo.",
  kicker: "Taller y servicio · Gardena, CA",
  title: "Servicios",
  intro:
    "Además de vender equipo, en nuestro taller de Gardena le damos servicio: reparamos y mantenemos equipo de drenaje, surtimos refacciones e instalamos luces de emergencia y cámaras de reversa en camiones de trabajo.",
  services: [
    {
      id: "taller",
      name: "Reparación y mantenimiento de equipo",
      desc: "Diagnóstico, reparación y mantenimiento preventivo de equipo de desazolve, vacío e inspección para flotas municipales, contratistas y plomeros.",
      items: [
        "Jetters de remolque, de carrito y montados en camión",
        "Camiones combinados, de vacío e hidroexcavadoras",
        "Reconstrucción de bombas de alta presión",
        "Revisión de sopladores de vacío, sistema hidráulico, carretes y mangueras",
        "Cámaras de inspección y localizadores",
      ],
    },
    {
      id: "luces",
      name: "Instalación de luces de emergencia",
      desc: "Instalamos luces de emergencia y de advertencia para que tu camión se vea y trabaje con seguridad en la calle.",
      items: [
        "Torretas y barras de luces LED",
        "Luces estroboscópicas y de advertencia",
        "Flechas direccionales para tráfico",
        "Luces de trabajo",
        "Cableado, interruptores y montaje",
      ],
    },
    {
      id: "camaras",
      name: "Instalación de cámaras de reversa",
      desc: "Instalamos cámaras de reversa (retrovisoras) para maniobrar camiones y remolques con más visibilidad.",
      items: [
        "Cámara de reversa con monitor en cabina",
        "Cámaras laterales o para remolque",
        "Cableado y montaje",
        "Revisión y cambio de cámaras que ya no funcionan",
      ],
    },
    {
      id: "refacciones",
      name: "Refacciones y accesorios",
      desc: "Partes, boquillas, mangueras y accesorios para mantener tu equipo trabajando.",
      items: [
        "Boquillas para hidrolavado",
        "Mangueras y accesorios para jetter",
        "Partes de las marcas que distribuimos",
        "Pide la pieza por modelo o número de parte",
      ],
    },
  ] satisfies ServiceItem[],
  catalogLink: "Ver refacciones en el catálogo",
  work: {
    kicker: "Trabajos del taller",
    title: "Así equipamos una van de trabajo",
    desc: "Preparamos esta van en nuestro taller para subir y bajar equipo con menos esfuerzo.",
    items: [
      "Rampa con rodillos que se pliega dentro de la van",
      "Malacate eléctrico con cable y gancho",
      "Control colgado junto a la puerta",
      "Repisas para herramienta y refacciones",
    ],
    videoLabel: "Video sin sonido: van de trabajo equipada con rampa y malacate, y equipo en reparación en el taller de PMSE",
    videoNote: "Video de 26 segundos, sin sonido.",
    photoOpen: "Van de trabajo con la rampa de rodillos abierta hacia afuera y el gancho del malacate",
    photoFolded: "La misma van con la rampa plegada adentro, junto a las repisas",
    cta: "Cotizar un trabajo así",
  },
  stepsTitle: "Cómo pedir un servicio",
  steps: [
    { name: "Llámanos o escríbenos", desc: "Dinos qué equipo o vehículo es (marca, modelo y año) y qué necesitas." },
    { name: "Cita y cotización", desc: "Te damos fecha para el taller y el costo antes de empezar." },
    { name: "Servicio en Gardena", desc: "Hacemos el trabajo en nuestro taller y te avisamos cuando esté listo." },
  ],
  ctaTitle: "Agenda tu servicio",
  ctaDesc: "Atendemos de lunes a viernes. Llámanos o mándanos un mensaje y te contestamos pronto.",
  ctaCall: "Llamar a la oficina",
  ctaContact: "Enviar un mensaje",
  breadcrumbHome: "Inicio",
};

const en: typeof es = {
  seoTitle: "Services: Shop Repair, Parts, Emergency Light & Backup Camera Installation",
  metaDescription:
    "Shop in Gardena, CA: sewer equipment repair and maintenance, parts, and emergency light and backup camera installation on work trucks.",
  kicker: "Shop & Service · Gardena, CA",
  title: "Services",
  intro:
    "Besides selling equipment, our Gardena shop keeps it running: we repair and maintain sewer equipment, supply parts, and install emergency lights and backup cameras on work trucks.",
  services: [
    {
      id: "taller",
      name: "Equipment Repair & Maintenance",
      desc: "Diagnostics, repair and preventive maintenance for sewer cleaning, vacuum and inspection equipment for municipal fleets, contractors and plumbers.",
      items: [
        "Trailer, cart and truck-mounted jetters",
        "Combination trucks, vacuum units and hydro excavators",
        "High-pressure pump rebuilds",
        "Vacuum blower, hydraulic system, reel and hose service",
        "Inspection cameras and locators",
      ],
    },
    {
      id: "luces",
      name: "Emergency Light Installation",
      desc: "We install emergency and warning lights so your truck is seen and works safely on the street.",
      items: [
        "LED beacons and light bars",
        "Strobe and warning lights",
        "Traffic arrow boards",
        "Work lights",
        "Wiring, switches and mounting",
      ],
    },
    {
      id: "camaras",
      name: "Backup Camera Installation",
      desc: "We install backup cameras so you can maneuver trucks and trailers with better visibility.",
      items: [
        "Backup camera with in-cab monitor",
        "Side or trailer cameras",
        "Wiring and mounting",
        "Inspection and replacement of cameras that no longer work",
      ],
    },
    {
      id: "refacciones",
      name: "Parts & Accessories",
      desc: "Parts, nozzles, hoses and accessories to keep your equipment working.",
      items: [
        "Sewer jetter nozzles",
        "Jetter hoses and accessories",
        "Parts for the brands we distribute",
        "Order by model or part number",
      ],
    },
  ],
  catalogLink: "See parts in the catalog",
  work: {
    kicker: "From our shop",
    title: "How we outfit a work van",
    desc: "We set up this van in our shop to load and unload equipment with less effort.",
    items: [
      "Roller ramp that folds up inside the van",
      "Electric winch with cable and hook",
      "Control mounted next to the door",
      "Shelving for tools and parts",
    ],
    videoLabel: "Silent video: work van fitted with a ramp and winch, and equipment being repaired at the PMSE shop",
    videoNote: "26-second video, no sound.",
    photoOpen: "Work van with the roller ramp extended and the winch hook resting on it",
    photoFolded: "The same van with the ramp folded inside, next to the shelving",
    cta: "Get a quote for a job like this",
  },
  stepsTitle: "How to request service",
  steps: [
    { name: "Call or message us", desc: "Tell us the equipment or vehicle (make, model and year) and what you need." },
    { name: "Appointment & quote", desc: "We give you a shop date and the cost before we start." },
    { name: "Service in Gardena", desc: "We do the work in our shop and let you know when it's ready." },
  ],
  ctaTitle: "Schedule your service",
  ctaDesc: "We're open Monday through Friday. Call us or send a message and we'll get back to you soon.",
  ctaCall: "Call the office",
  ctaContact: "Send a message",
  breadcrumbHome: "Home",
};

const texts = { es, en } as const;

export function getServicesText(lang: Locale) {
  return texts[lang];
}
