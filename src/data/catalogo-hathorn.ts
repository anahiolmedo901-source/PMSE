import type { Product } from "./catalog";
import { crearFicha, igual } from "./ficha-marca.ts";

/*
 * Cámaras de inspección Hathorn® (Hathorn Corporation, Markham, Ontario; fabricadas en Norteamérica).
 * Datos del catálogo Hathorn 2024, sus hojas técnicas y hathorncorp.com, diciembre de 2026.
 * Milwaukee® se menciona solo para indicar la batería compatible.
 */

const ficha = crearFicha("hathorn", {
  es: "Marca: Hathorn® (Hathorn Corporation)",
  en: "Brand: Hathorn® (Hathorn Corporation)",
});

const GARANTIA_ES = "Garantía de 1 año contra defectos de fabricación";
const GARANTIA_EN = "1-year warranty against manufacturing defects";

export const hathornProducts: Product[] = [
  // ------------------------------------------------------------------ Módulos de control y sistemas completos
  ficha({
    slug: "modulo-de-control-hathorn-h12-plus",
    sku: "HT-H12PLUS",
    category: "alcantarillado",
    fotos: 2,
    kpis: { capacity: { es: "128–512 GB", en: "128–512 GB" }, format: { es: 'Monitor 12"', en: '12" monitor' } },
    es: {
      name: "Módulo de control Hathorn® H12+",
      summary: 'Monitor de 12" legible a pleno sol, con grabación en disco duro o USB, para todos los carretes de cámara Hathorn®.',
      description:
        'El H12+ es el módulo de control más completo de Hathorn®: una pantalla LCD de 12" resistente a impactos con 1,300 cd/m² de brillo, que se lee bien incluso a pleno sol, y zoom digital de hasta 8X para revisar detalles de la tubería. Funciona con todos los carretes Hathorn® actuales y anteriores.\n\n' +
        "Graba video MPEG4 y fotos JPEG en su disco duro de 128 GB (ampliable a 512 GB) o en una memoria USB. Tiene teclado completo con cubierta de silicón, barra de información y texto en pantalla para identificar cada trabajo, menús en español, inglés y francés, y control de sonda de 512 Hz y 640 Hz. Funciona con baterías de 18 V Milwaukee® o equivalentes, o con el adaptador de corriente incluido.",
      specs: [
        'Pantalla LCD de 12" (30.7 cm) resistente a impactos, XGA 1024 × 768, 1,300 cd/m²',
        "Zoom digital 1X, 2X, 4X y 8X",
        "Graba video MPEG4 (H.264 a 30 fps) y fotos JPEG en disco duro, USB o ambos",
        "Disco duro de 128 GB (ampliable a 512 GB); USB 2.0 de hasta 32 GB",
        "Teclado QWERTY completo con cubierta de silicón",
        "Barra de información de 74 caracteres en 2 líneas con fecha y hora; texto en pantalla",
        "Menús en español, inglés y francés; micrófono y bocina integrados",
        "Contador de distancia en pies o metros con reinicio",
        "Sonda de alta potencia de 512 Hz o 640 Hz",
        "Control de intensidad de los LED de la cámara en pasos de 5%",
        "Batería Milwaukee® M18 de 18 V o equivalente (no incluida): unas 4 horas con 3.0 Ah",
        "Adaptador de corriente de 12 V – 4.1 A incluido",
        'Peso: 9.5 lb (4.3 kg) sin batería; medidas: 15" × 12" × 5.5"',
        "Protección IP65; opera de -10 °C a 50 °C",
        "Opcional: Wi-Fi",
        GARANTIA_ES,
      ],
      apps: ["Inspección de drenajes residenciales, comerciales y municipales", "Documentación de trabajos para clientes y municipios", "Uso con cualquier carrete Hathorn® estándar"],
      incl: ["Módulo de control H12+ con disco duro de 128 GB", "Adaptador de corriente de 12 V"],
    },
    en: {
      name: "Hathorn® H12+ Control Module",
      summary: 'Daylight-readable 12" monitor that records to hard drive or USB, for every Hathorn® camera reel.',
      description:
        'The H12+ is Hathorn®\'s most complete control module: a 12" impact-resistant LCD with 1,300 cd/m² of brightness that stays readable in direct sunlight, plus up to 8X digital zoom to check pipe details. It works with every current and past Hathorn® reel.\n\n' +
        "It records MPEG4 video and JPEG photos to its 128 GB hard drive (upgradable to 512 GB) or to a USB stick. It has a full keyboard with a silicone cover, an info bar and on-screen text to label each job, menus in English, Spanish and French, and 512 Hz and 640 Hz sonde control. It runs on Milwaukee® 18V batteries or equivalent, or on the included AC/DC adapter.",
      specs: [
        '12" (30.7 cm) impact-resistant LCD, XGA 1024 × 768, 1,300 cd/m²',
        "Digital zoom 1X, 2X, 4X and 8X",
        "Records MPEG4 video (H.264 at 30 fps) and JPEG photos to hard drive, USB or both",
        "128 GB hard drive (upgradable to 512 GB); USB 2.0 up to 32 GB",
        "Full QWERTY keyboard with silicone cover",
        "74-character, 2-line info bar with time and date; on-screen text overlay",
        "Menus in English, Spanish and French; built-in microphone and speaker",
        "Footage counter in feet or meters with reset",
        "High-power 512 Hz or 640 Hz sonde",
        "Camera LED dimming in 5% steps",
        "Milwaukee® M18 18V battery or equivalent (not included): about 4 hours on 3.0 Ah",
        "12V – 4.1A AC/DC adapter included",
        'Weight: 9.5 lb (4.3 kg) without battery; size: 15" × 12" × 5.5"',
        "IP65 rated; operates from 14 °F to 122 °F",
        "Optional: Wi-Fi",
        GARANTIA_EN,
      ],
      apps: ["Residential, commercial and municipal drain inspection", "Job documentation for customers and cities", "Use with any standard Hathorn® reel"],
      incl: ["H12+ control module with 128 GB hard drive", "12V AC/DC adapter"],
    },
  }),
  ficha({
    slug: "sistema-de-camara-hathorn-h7",
    sku: "HT-H7",
    category: "alcantarillado",
    fotos: 2,
    kpis: { capacity: igual("200 ft"), format: { es: 'Monitor 7"', en: '7" monitor' } },
    es: {
      name: "Sistema de cámara Hathorn® H7",
      summary: 'Sistema completo con monitor de 7", grabación en disco duro y USB, y 200 ft de cable de empuje.',
      description:
        'El H7 es un sistema de inspección completo: monitor LCD de 7" resistente a impactos con 1,000 cd/m² de brillo, carrete con 200 ft de cable de empuje y el cabezal de cámara que elijas. Graba video MPEG4 y fotos JPEG en su disco duro de 64 GB (ampliable a 128 GB) o en USB.\n\n' +
        "Pesa unas 45 lb, tiene marco de acero soldado a tope, cabezales autonivelantes de serie y funciona más de 5 horas con una batería de 18 V Milwaukee® o equivalente. Se ofrece con tres rigideces de cable para distintos tamaños de tubería y codos.",
      specs: [
        'Monitor LCD de 7" (17.8 cm) legible a pleno sol, 1024 × 600, 1,000 cd/m²',
        "Graba video MPEG4 (H.264 a 30 fps) y fotos JPEG en disco duro, USB o ambos",
        "Disco duro de 64 GB (ampliable a 128 GB)",
        "200 ft de cable de empuje de HDPE con núcleo coaxial",
        'Cabezales: 1.68" (tubería de hasta 12"), 1.43" (hasta 10"), 1.23" (hasta 6") y 1" (hasta 4")',
        "Modelos: H7-2168-SL, H7-2143-SL, H7-2123-SL y H7-2100",
        "Contador de distancia en pies o metros; sonda de 512 Hz",
        "Menús en español, inglés y francés",
        "Batería Milwaukee® M18 de 18 V o equivalente (no incluida): unas 5 horas con 3.0 Ah",
        'Peso: 45 lb (20.4 kg); medidas: 19" × 15.5" × 29.5"',
        "Protección IP65",
        "Opcional: Wi-Fi",
        GARANTIA_ES,
      ],
      apps: ["Inspección de laterales y líneas de 2\" a 12\"", "Plomeros y contratistas", "Localización de fallas y obstrucciones"],
      incl: ["Monitor y carrete con 200 ft de cable", "Cabezal de cámara a elegir", "Adaptador de corriente de 12 V"],
    },
    en: {
      name: "Hathorn® H7 Camera System",
      summary: 'Complete system with a 7" monitor, hard drive and USB recording, and 200 ft of push rod.',
      description:
        'The H7 is a complete inspection system: a 7" impact-resistant LCD with 1,000 cd/m² of brightness, a reel with 200 ft of push rod and the camera head of your choice. It records MPEG4 video and JPEG photos to its 64 GB hard drive (upgradable to 128 GB) or to USB.\n\n' +
        "It weighs about 45 lb, has a butt-welded steel frame, comes standard with self-leveling heads and runs more than 5 hours on a Milwaukee® 18V battery or equivalent. Three push rod stiffnesses are available for different pipe sizes and bends.",
      specs: [
        '7" (17.8 cm) daylight-readable LCD, 1024 × 600, 1,000 cd/m²',
        "Records MPEG4 video (H.264 at 30 fps) and JPEG photos to hard drive, USB or both",
        "64 GB hard drive (upgradable to 128 GB)",
        "200 ft of HDPE push rod with coax core",
        'Heads: 1.68" (pipe up to 12"), 1.43" (up to 10"), 1.23" (up to 6") and 1" (up to 4")',
        "Models: H7-2168-SL, H7-2143-SL, H7-2123-SL and H7-2100",
        "Footage counter in feet or meters; 512 Hz sonde",
        "Menus in English, Spanish and French",
        "Milwaukee® M18 18V battery or equivalent (not included): about 5 hours on 3.0 Ah",
        'Weight: 45 lb (20.4 kg); size: 19" × 15.5" × 29.5"',
        "IP65 rated",
        "Optional: Wi-Fi",
        GARANTIA_EN,
      ],
      apps: ['Inspection of 2" to 12" laterals and lines', "Plumbers and contractors", "Finding defects and blockages"],
      incl: ["Monitor and reel with 200 ft of push rod", "Camera head of your choice", "12V AC/DC adapter"],
    },
  }),
  ficha({
    slug: "sistema-de-camara-hathorn-h5",
    sku: "HT-H5",
    category: "alcantarillado",
    fotos: 2,
    kpis: { capacity: igual("200 ft"), format: { es: 'Monitor 5.5"', en: '5.5" monitor' } },
    es: {
      name: "Sistema de cámara Hathorn® H5 para renta",
      summary: 'Sistema resistente y sencillo, pensado para tiendas de renta: monitor protegido de 5.5" y grabación en USB.',
      description:
        'El H5 se diseñó para la renta de herramienta: monitor LCD de 5.5" con guarda metálica y 1,000 cd/m² de brillo, controles simples y grabación de video MPEG4 y fotos JPEG en memoria USB. Viene con 200 ft de cable de empuje y el cabezal de cámara que elijas.\n\n' +
        "Pesa unas 45 lb, tiene marco de acero soldado a tope y conectores de grado militar, y funciona más de 5 horas con una batería de 18 V Milwaukee® o equivalente.",
      specs: [
        'Monitor LCD de 5.5" (14 cm) con guarda metálica, 1024 × 600, 1,000 cd/m²',
        "Graba video MPEG4 y fotos JPEG en USB (hasta 32 GB)",
        "200 ft de cable de empuje de HDPE con núcleo coaxial",
        "Modelos: H5-2168-SL, H5-2143-SL, H5-2123-SL y H5-2100",
        "Contador de distancia en pies o metros; sonda de 512 Hz",
        "Batería Milwaukee® M18 de 18 V o equivalente (no incluida): unas 5 horas con 3.0 Ah",
        'Peso: 45 lb (20.4 kg); medidas: 19" × 15.5" × 29.5"',
        "Protección IP65",
        GARANTIA_ES,
      ],
      apps: ["Tiendas de renta de herramienta", "Plomería residencial y comercial"],
      incl: ["Monitor y carrete con 200 ft de cable", "Cabezal de cámara a elegir", "Adaptador de corriente de 12 V"],
    },
    en: {
      name: "Hathorn® H5 Rental Camera System",
      summary: 'Rugged, simple system built for rental stores: guarded 5.5" monitor and USB recording.',
      description:
        'The H5 was designed for tool rental: a 5.5" LCD with a metal guard and 1,000 cd/m² of brightness, simple controls, and MPEG4 video and JPEG photo recording to a USB drive. It comes with 200 ft of push rod and the camera head of your choice.\n\n' +
        "It weighs about 45 lb, has a butt-welded steel frame and military-grade connectors, and runs more than 5 hours on a Milwaukee® 18V battery or equivalent.",
      specs: [
        '5.5" (14 cm) metal-guarded LCD, 1024 × 600, 1,000 cd/m²',
        "Records MPEG4 video and JPEG photos to USB (up to 32 GB)",
        "200 ft of HDPE push rod with coax core",
        "Models: H5-2168-SL, H5-2143-SL, H5-2123-SL and H5-2100",
        "Footage counter in feet or meters; 512 Hz sonde",
        "Milwaukee® M18 18V battery or equivalent (not included): about 5 hours on 3.0 Ah",
        'Weight: 45 lb (20.4 kg); size: 19" × 15.5" × 29.5"',
        "IP65 rated",
        GARANTIA_EN,
      ],
      apps: ["Tool rental stores", "Residential and commercial plumbing"],
      incl: ["Monitor and reel with 200 ft of push rod", "Camera head of your choice", "12V AC/DC adapter"],
    },
  }),
  ficha({
    slug: "sistema-de-camara-hathorn-h2",
    sku: "HT-H2",
    category: "alcantarillado",
    fotos: 2,
    kpis: { capacity: igual("200 ft"), format: { es: 'Monitor 7"', en: '7" monitor' } },
    es: {
      name: "Sistema de cámara Hathorn® H2",
      summary: 'Sistema de entrada con monitor de 7", 200 ft de cable y cabezal a elegir; sin grabación.',
      description:
        'El H2 es el sistema de entrada de Hathorn®: la misma construcción resistente de los modelos mayores, con monitor LCD de 7" de 1,000 cd/m², 200 ft de cable de empuje y cabezal de vista recta o autonivelante, pero sin opción de grabación.\n\n' +
        "Es ideal para quien solo necesita ver la línea: tiene contador de distancia en pies o metros, sonda de 512 Hz y funciona unas 6 horas con una batería de 18 V Milwaukee® o equivalente.",
      specs: [
        'Monitor LCD de 7" (17.8 cm), 1024 × 600, 1,000 cd/m²',
        "Sin grabación",
        "200 ft de cable de empuje de HDPE con núcleo coaxial",
        "Modelos: H2-2168-SL, H2-2143-SL, H2-2123-SL y H2-2100",
        "Contador de distancia en pies o metros; sonda de 512 Hz",
        "Batería Milwaukee® M18 de 18 V o equivalente (no incluida): unas 6 horas con 3.0 Ah",
        'Peso: 45 lb (20.4 kg); medidas: 19" × 15.5" × 29.5"',
        "Protección IP65 con la tapa cerrada",
        GARANTIA_ES,
      ],
      apps: ["Plomeros que necesitan ver la línea sin grabar", "Diagnóstico rápido de obstrucciones"],
      incl: ["Monitor y carrete con 200 ft de cable", "Cabezal de cámara a elegir", "Adaptador de corriente de 12 V"],
    },
    en: {
      name: "Hathorn® H2 Camera System",
      summary: 'Entry-level system with a 7" monitor, 200 ft of push rod and your choice of head; no recording.',
      description:
        'The H2 is Hathorn®\'s entry-level system: the same rugged build as the larger models, with a 7" 1,000 cd/m² LCD, 200 ft of push rod and a straight-view or self-leveling head, but no recording option.\n\n' +
        "It suits users who only need to see the line: it has a footage counter in feet or meters, a 512 Hz sonde and runs about 6 hours on a Milwaukee® 18V battery or equivalent.",
      specs: [
        '7" (17.8 cm) LCD, 1024 × 600, 1,000 cd/m²',
        "No recording",
        "200 ft of HDPE push rod with coax core",
        "Models: H2-2168-SL, H2-2143-SL, H2-2123-SL and H2-2100",
        "Footage counter in feet or meters; 512 Hz sonde",
        "Milwaukee® M18 18V battery or equivalent (not included): about 6 hours on 3.0 Ah",
        'Weight: 45 lb (20.4 kg); size: 19" × 15.5" × 29.5"',
        "IP65 rated with the lid closed",
        GARANTIA_EN,
      ],
      apps: ["Plumbers who need to see the line without recording", "Quick blockage diagnosis"],
      incl: ["Monitor and reel with 200 ft of push rod", "Camera head of your choice", "12V AC/DC adapter"],
    },
  }),
  // ------------------------------------------------------------------ Carretes con Wi-Fi
  ficha({
    slug: "carrete-wifi-hathorn-mini",
    sku: "HT-WMN",
    category: "alcantarillado",
    fotos: 2,
    kpis: { capacity: igual("200 ft"), format: { es: "Wi-Fi", en: "Wi-Fi" } },
    es: {
      name: "Carrete de cámara Hathorn® Mini con Wi-Fi",
      summary: 'Carrete compacto de 200 ft que transmite el video a tu celular o tableta, para tuberías de 1.5" a 6".',
      description:
        "El Mini con Wi-Fi no necesita monitor: transmite el video en vivo a teléfonos o tabletas Apple o Android con la app gratuita de Hathorn®, donde puedes tomar fotos, grabar video y agregar comentarios de voz para enviarlos a tu cliente.\n\n" +
        'Tiene 200 ft de cable de 3/8", pasa codos de 1.5" a 2" y se usa en tuberías de hasta 6". La batería de 18 V se coloca dentro del cubo del carrete, sin cables externos, y dura más de 12 horas.',
      specs: [
        "Transmite y graba en teléfonos o tabletas Apple o Android (app gratuita de Hathorn®)",
        'Cabezal autonivelante de 1.23" (WMN-2123-SL) o de vista recta de 1" (WMN-2100)',
        '200 ft de cable de empuje de 3/8"',
        'Codo mínimo de 90°: 2" (1.5" con cabezal de 1"); tubería máxima: 6"',
        "Contador de distancia; sonda de 512 Hz",
        "Batería Milwaukee® M18 de 18 V o equivalente (no incluida): más de 12 horas con 3.0 Ah",
        'Peso: 33 lb; medidas: 24" × 18" × 10"',
        "Wi-Fi IEEE 802.11 b/g/n",
        GARANTIA_ES,
      ],
      apps: ["Laterales y drenajes residenciales", "Inspecciones que el cliente ve en vivo en su propio teléfono"],
      incl: ["Carrete con 200 ft de cable y cabezal", "Adaptador de corriente de 12 V"],
    },
    en: {
      name: "Hathorn® Mini Wi-Fi Camera Reel",
      summary: 'Compact 200 ft reel that streams video to your phone or tablet, for 1.5" to 6" pipes.',
      description:
        "The Mini Wi-Fi needs no monitor: it streams live video to Apple or Android phones or tablets with the free Hathorn® app, where you can take photos, record video and add voice comments to send to your customer.\n\n" +
        'It has 200 ft of 3/8" push rod, handles 1.5" to 2" bends and works in pipes up to 6". The 18V battery fits inside the reel hub with no external wiring and lasts more than 12 hours.',
      specs: [
        "Streams and records to Apple or Android phones or tablets (free Hathorn® app)",
        '1.23" self-leveling head (WMN-2123-SL) or 1" straight-view head (WMN-2100)',
        '200 ft of 3/8" push rod',
        'Minimum 90° bend: 2" (1.5" with 1" head); maximum pipe: 6"',
        "Footage counter; 512 Hz sonde",
        "Milwaukee® M18 18V battery or equivalent (not included): over 12 hours on 3.0 Ah",
        'Weight: 33 lb; size: 24" × 18" × 10"',
        "Wi-Fi IEEE 802.11 b/g/n",
        GARANTIA_EN,
      ],
      apps: ["Residential laterals and drains", "Inspections the customer watches live on their own phone"],
      incl: ["Reel with 200 ft of push rod and camera head", "12V AC/DC adapter"],
    },
  }),
  ficha({
    slug: "carrete-wifi-hathorn-mediano",
    sku: "HT-WMR",
    category: "alcantarillado",
    fotos: 2,
    kpis: { capacity: igual("200 ft"), format: { es: "Wi-Fi", en: "Wi-Fi" } },
    es: {
      name: "Carrete de cámara Hathorn® mediano con Wi-Fi",
      summary: 'Carrete de 200 ft con Wi-Fi para tuberías de hasta 12", con cabezales de 1.23", 1.43" o 1.68".',
      description:
        "El carrete mediano con Wi-Fi transmite el video en vivo a teléfonos o tabletas Apple o Android con la app gratuita de Hathorn®, sin necesidad de monitor. Es el punto medio entre peso y alcance: 200 ft de cable y ruedas de 6\".\n\n" +
        'Se arma con cabezal de 1.23" (tubería de hasta 6"), 1.43" (hasta 10") o 1.68" (hasta 12"). También funciona con los módulos de control Hathorn®.',
      specs: [
        "Transmite y graba en teléfonos o tabletas Apple o Android (app gratuita de Hathorn®)",
        'Modelos: WMR-2168-SL (1.68", tubería de hasta 12"), WMR-2143-SL (1.43", hasta 10") y WMR-2123-SL (1.23", hasta 6")',
        '200 ft de cable de empuje de 1/2" o 0.400"',
        'Codo mínimo de 90°: 2" a 3"',
        'Ruedas de 6"; contador de distancia; sonda de 512 Hz',
        "Batería Milwaukee® M18 de 18 V o equivalente (no incluida): más de 12 horas con 3.0 Ah",
        'Peso: 42 lb; medidas: 29" × 18" × 15"',
        GARANTIA_ES,
      ],
      apps: ["Líneas residenciales y comerciales de hasta 12\"", "Contratistas que comparten la inspección en vivo"],
      incl: ["Carrete con 200 ft de cable y cabezal", "Adaptador de corriente de 12 V"],
    },
    en: {
      name: "Hathorn® Mid-Size Wi-Fi Camera Reel",
      summary: '200 ft Wi-Fi reel for pipes up to 12", with 1.23", 1.43" or 1.68" heads.',
      description:
        "The mid-size Wi-Fi reel streams live video to Apple or Android phones or tablets with the free Hathorn® app, with no monitor needed. It balances weight and reach: 200 ft of push rod and 6\" wheels.\n\n" +
        'It is built with a 1.23" head (pipe up to 6"), 1.43" (up to 10") or 1.68" (up to 12"). It also works with Hathorn® control modules.',
      specs: [
        "Streams and records to Apple or Android phones or tablets (free Hathorn® app)",
        'Models: WMR-2168-SL (1.68", pipe up to 12"), WMR-2143-SL (1.43", up to 10") and WMR-2123-SL (1.23", up to 6")',
        '200 ft of 1/2" or 0.400" push rod',
        'Minimum 90° bend: 2" to 3"',
        '6" wheels; footage counter; 512 Hz sonde',
        "Milwaukee® M18 18V battery or equivalent (not included): over 12 hours on 3.0 Ah",
        'Weight: 42 lb; size: 29" × 18" × 15"',
        GARANTIA_EN,
      ],
      apps: ['Residential and commercial lines up to 12"', "Contractors sharing the inspection live"],
      incl: ["Reel with 200 ft of push rod and camera head", "12V AC/DC adapter"],
    },
  }),
  ficha({
    slug: "carrete-wifi-hathorn-grande",
    sku: "HT-WLR",
    category: "alcantarillado",
    fotos: 2,
    kpis: { capacity: igual("200–400 ft"), format: { es: "Wi-Fi", en: "Wi-Fi" } },
    es: {
      name: "Carrete de cámara Hathorn® grande con Wi-Fi",
      summary: 'Carrete con Wi-Fi de 200, 300 o 400 ft para tuberías de hasta 12" y tramos largos.',
      description:
        "El carrete grande con Wi-Fi lleva hasta 400 ft de cable para recorrer tramos largos, y transmite el video en vivo a teléfonos o tabletas Apple o Android con la app gratuita de Hathorn®.\n\n" +
        'Tiene ruedas de 8" y se arma con cabezal de 1.43" (tubería de hasta 10") o 1.68" (hasta 12"). También funciona con los módulos de control Hathorn®.',
      specs: [
        "Transmite y graba en teléfonos o tabletas Apple o Android (app gratuita de Hathorn®)",
        '200, 300 o 400 ft de cable de empuje de 1/2"',
        'Cabezal de 1.43" (tubería de hasta 10") o 1.68" (hasta 12")',
        "Modelos: WLR-2143-SL, WLR-3143-SL, WLR-4143-SL, WLR-2168-SL, WLR-3168-SL y WLR-4168-SL",
        'Codo mínimo de 90°: 3"',
        'Ruedas de 8"; contador de distancia; sonda de 512 Hz',
        "Batería Milwaukee® M18 de 18 V o equivalente (no incluida): más de 12 horas con 3.0 Ah",
        'Peso: de 45 a 65 lb según el largo; medidas: 33" × 29" × 16"',
        GARANTIA_ES,
      ],
      apps: ["Tramos largos y líneas comerciales", "Municipios y contratistas"],
      incl: ["Carrete con cable y cabezal", "Adaptador de corriente de 12 V"],
    },
    en: {
      name: "Hathorn® Large Wi-Fi Camera Reel",
      summary: '200, 300 or 400 ft Wi-Fi reel for pipes up to 12" and long runs.',
      description:
        "The large Wi-Fi reel carries up to 400 ft of push rod for long runs and streams live video to Apple or Android phones or tablets with the free Hathorn® app.\n\n" +
        'It has 8" wheels and is built with a 1.43" head (pipe up to 10") or 1.68" (up to 12"). It also works with Hathorn® control modules.',
      specs: [
        "Streams and records to Apple or Android phones or tablets (free Hathorn® app)",
        '200, 300 or 400 ft of 1/2" push rod',
        '1.43" head (pipe up to 10") or 1.68" (up to 12")',
        "Models: WLR-2143-SL, WLR-3143-SL, WLR-4143-SL, WLR-2168-SL, WLR-3168-SL and WLR-4168-SL",
        'Minimum 90° bend: 3"',
        '8" wheels; footage counter; 512 Hz sonde',
        "Milwaukee® M18 18V battery or equivalent (not included): over 12 hours on 3.0 Ah",
        'Weight: 45 to 65 lb depending on length; size: 33" × 29" × 16"',
        GARANTIA_EN,
      ],
      apps: ["Long runs and commercial lines", "Cities and contractors"],
      incl: ["Reel with push rod and camera head", "12V AC/DC adapter"],
    },
  }),
  // ------------------------------------------------------------------ Carretes estándar (para módulo de control)
  ficha({
    slug: "carrete-de-camara-hathorn-mini",
    sku: "HT-MN",
    category: "alcantarillado",
    fotos: 1,
    kpis: { capacity: igual("200 ft"), format: { es: "Carrete", en: "Reel" } },
    es: {
      name: "Carrete de cámara Hathorn® Mini",
      summary: 'Carrete ligero de 200 ft para tuberías de hasta 6", para usarse con un módulo de control Hathorn®.',
      description:
        'El carrete Mini es la opción más ligera de los carretes estándar de Hathorn®: 33 lb, 200 ft de cable de 3/8" y cabezal autonivelante de 1.23" o de vista recta de 1". Pasa codos de 1.5" a 2" y trabaja en tuberías de hasta 6".\n\n' +
        "Se conecta a cualquier módulo de control Hathorn® (se recomienda el H12+) y lleva sonda de 512 Hz para localizar el cabezal desde la superficie.",
      specs: [
        'Modelos: MN-2123-SL (cabezal autonivelante de 1.23") y MN-2100 (vista recta de 1")',
        '200 ft de cable de empuje de 3/8" de HDPE con núcleo coaxial',
        'Codo mínimo de 90°: 2"; tubería máxima: 6" (4" con cabezal de 1")',
        "Sonda de 512 Hz (640 Hz con el H12+)",
        'Peso: 33 lb; medidas: 24" × 18" × 10"',
        "Cámara y cable IP67 a 60 psi",
        "Compatible con todos los módulos de control Hathorn®",
        GARANTIA_ES,
      ],
      apps: ["Drenajes residenciales y laterales pequeños"],
      incl: ["Carrete con 200 ft de cable y cabezal"],
    },
    en: {
      name: "Hathorn® Mini Camera Reel",
      summary: 'Light 200 ft reel for pipes up to 6", used with a Hathorn® control module.',
      description:
        'The Mini is the lightest of Hathorn®\'s standard reels: 33 lb, 200 ft of 3/8" push rod and a 1.23" self-leveling or 1" straight-view head. It handles 1.5" to 2" bends and works in pipes up to 6".\n\n' +
        "It connects to any Hathorn® control module (the H12+ is recommended) and has a 512 Hz sonde to locate the head from the surface.",
      specs: [
        'Models: MN-2123-SL (1.23" self-leveling head) and MN-2100 (1" straight view)',
        '200 ft of 3/8" HDPE push rod with coax core',
        'Minimum 90° bend: 2"; maximum pipe: 6" (4" with 1" head)',
        "512 Hz sonde (640 Hz with the H12+)",
        'Weight: 33 lb; size: 24" × 18" × 10"',
        "Camera and rod IP67 to 60 psi",
        "Works with every Hathorn® control module",
        GARANTIA_EN,
      ],
      apps: ["Residential drains and small laterals"],
      incl: ["Reel with 200 ft of push rod and camera head"],
    },
  }),
  ficha({
    slug: "carrete-de-camara-hathorn-mediano",
    sku: "HT-MR",
    category: "alcantarillado",
    fotos: 1,
    kpis: { capacity: igual("200 ft"), format: { es: "Carrete", en: "Reel" } },
    es: {
      name: "Carrete de cámara Hathorn® mediano",
      summary: 'Carrete de 200 ft para tuberías de hasta 12", con cabezal de 1.23", 1.43" o 1.68".',
      description:
        'El carrete mediano tiene 200 ft de cable, ruedas de 6" y se arma con cabezal de 1.23" (tubería de hasta 6"), 1.43" (hasta 10") o 1.68" (hasta 12"). Pasa codos de 2" a 3".\n\n' +
        "Se conecta a cualquier módulo de control Hathorn® y lleva sonda de 512 Hz para localizar el cabezal desde la superficie.",
      specs: [
        "Modelos: MR-2168-SL, MR-2143-SL y MR-2123-SL",
        '200 ft de cable de empuje de 1/2" o 0.400" de HDPE con núcleo coaxial',
        'Codo mínimo de 90°: 2" a 3"; tubería máxima: 6" a 12" según el cabezal',
        'Ruedas de 6"; sonda de 512 Hz (640 Hz con el H12+)',
        'Peso: 42 lb; medidas: 29" × 18" × 15"',
        "Compatible con todos los módulos de control Hathorn®",
        GARANTIA_ES,
      ],
      apps: ["Líneas residenciales y comerciales", "Plomeros y contratistas"],
      incl: ["Carrete con 200 ft de cable y cabezal"],
    },
    en: {
      name: "Hathorn® Mid-Size Camera Reel",
      summary: '200 ft reel for pipes up to 12", with a 1.23", 1.43" or 1.68" head.',
      description:
        'The mid-size reel has 200 ft of push rod and 6" wheels, and is built with a 1.23" head (pipe up to 6"), 1.43" (up to 10") or 1.68" (up to 12"). It handles 2" to 3" bends.\n\n' +
        "It connects to any Hathorn® control module and has a 512 Hz sonde to locate the head from the surface.",
      specs: [
        "Models: MR-2168-SL, MR-2143-SL and MR-2123-SL",
        '200 ft of 1/2" or 0.400" HDPE push rod with coax core',
        'Minimum 90° bend: 2" to 3"; maximum pipe: 6" to 12" depending on head',
        '6" wheels; 512 Hz sonde (640 Hz with the H12+)',
        'Weight: 42 lb; size: 29" × 18" × 15"',
        "Works with every Hathorn® control module",
        GARANTIA_EN,
      ],
      apps: ["Residential and commercial lines", "Plumbers and contractors"],
      incl: ["Reel with 200 ft of push rod and camera head"],
    },
  }),
  ficha({
    slug: "carrete-de-camara-hathorn-grande-xl",
    sku: "HT-LR",
    category: "alcantarillado",
    fotos: 2,
    kpis: { capacity: igual("200–500 ft"), format: { es: "Carrete", en: "Reel" } },
    es: {
      name: "Carrete de cámara Hathorn® grande y extragrande",
      summary: 'Carretes de 200 a 500 ft para tramos largos y tuberías de hasta 12".',
      description:
        'Los carretes grande (LR) y extragrande (XLR) son para tramos largos: llevan de 200 a 500 ft de cable de 1/2" o 5/8", ruedas de 8" y cabezal de 1.43" (tubería de hasta 10") o 1.68" (hasta 12").\n\n' +
        "Se conectan a cualquier módulo de control Hathorn® (se recomienda el H12+) y llevan sonda de 512 Hz o 640 Hz para localizar el cabezal.",
      specs: [
        'Grande (LR): 200, 300 o 400 ft de cable de 1/2"',
        'Extragrande (XLR): 500 ft de cable de 1/2" o 5/8"',
        'Cabezal de 1.43" (tubería de hasta 10") o 1.68" (hasta 12")',
        'Codo mínimo de 90°: 3"; ruedas de 8"',
        "Sonda de 512 Hz (640 Hz con el H12+)",
        'Peso: de 45 a 90 lb según el largo; medidas: 33" × 29" × 16"',
        "Compatible con todos los módulos de control Hathorn®",
        GARANTIA_ES,
      ],
      apps: ["Tramos largos, líneas comerciales y municipales", "Inspección antes y después de la limpieza"],
      incl: ["Carrete con cable y cabezal"],
    },
    en: {
      name: "Hathorn® Large and Extra-Large Camera Reels",
      summary: '200 to 500 ft reels for long runs and pipes up to 12".',
      description:
        'The large (LR) and extra-large (XLR) reels are made for long runs: they carry 200 to 500 ft of 1/2" or 5/8" push rod, 8" wheels and a 1.43" head (pipe up to 10") or 1.68" (up to 12").\n\n' +
        "They connect to any Hathorn® control module (the H12+ is recommended) and have a 512 Hz or 640 Hz sonde to locate the head.",
      specs: [
        'Large (LR): 200, 300 or 400 ft of 1/2" push rod',
        'Extra-large (XLR): 500 ft of 1/2" or 5/8" push rod',
        '1.43" head (pipe up to 10") or 1.68" (up to 12")',
        'Minimum 90° bend: 3"; 8" wheels',
        "512 Hz sonde (640 Hz with the H12+)",
        'Weight: 45 to 90 lb depending on length; size: 33" × 29" × 16"',
        "Works with every Hathorn® control module",
        GARANTIA_EN,
      ],
      apps: ["Long runs, commercial and municipal lines", "Inspection before and after cleaning"],
      incl: ["Reel with push rod and camera head"],
    },
  }),
  ficha({
    slug: "carrete-de-camara-hathorn-micron",
    sku: "HT-MC",
    category: "alcantarillado",
    fotos: 2,
    kpis: { capacity: igual("100 ft"), format: { es: 'Tubería 1.5"–3"', en: '1.5"–3" pipe' } },
    es: {
      name: "Carrete de cámara Hathorn® Micron",
      summary: 'Carrete de 100 ft con cabezal de 1" o 7/8" para tuberías pequeñas de 1.5" a 3", con o sin Wi-Fi.',
      description:
        'El Micron inspecciona tuberías pequeñas de 1.5" a 3": tiene 100 ft de cable de 1/4", cabezal de vista recta de 1" o 7/8" con LED muy brillantes, y pasa codos de 1.5". Pesa unas 15 lb.\n\n' +
        "Hay dos versiones: la estándar, que se conecta a un módulo de control Hathorn® (se recomienda el H12+), y la de Wi-Fi, que transmite el video a teléfonos o tabletas con la app gratuita de Hathorn® y funciona más de 12 horas con una batería de 18 V Milwaukee® o equivalente.",
      specs: [
        "Modelos estándar: MC-1100 (cabezal de 1\") y MC-1078 (7/8\")",
        "Modelos con Wi-Fi: WMC-1100 y WMC-1078",
        '100 ft de cable de empuje de 1/4" de HDPE',
        'Tubería de 1.5" a 3"; codo mínimo de 90°: 1.5"',
        "Sonda de 512 Hz (640 Hz con el H12+)",
        'Peso: 15 a 16 lb; medidas: 16" × 12" × 10"',
        "Cámara y cable IP67 a 60 psi",
        "Versión Wi-Fi: más de 12 horas con batería de 3.0 Ah (no incluida); adaptador de corriente incluido",
        GARANTIA_ES,
      ],
      apps: ["Tuberías pequeñas de baños, cocinas y lavanderías", "Inspectores de vivienda y plomeros"],
      incl: ["Carrete con 100 ft de cable y cabezal", "Patín para el cabezal"],
    },
    en: {
      name: "Hathorn® Micron Camera Reel",
      summary: '100 ft reel with a 1" or 7/8" head for small 1.5" to 3" pipes, with or without Wi-Fi.',
      description:
        'The Micron inspects small 1.5" to 3" pipes: it has 100 ft of 1/4" push rod, a 1" or 7/8" straight-view head with very bright LEDs, and handles 1.5" bends. It weighs about 15 lb.\n\n' +
        "There are two versions: the standard one, which connects to a Hathorn® control module (the H12+ is recommended), and the Wi-Fi one, which streams video to phones or tablets with the free Hathorn® app and runs over 12 hours on a Milwaukee® 18V battery or equivalent.",
      specs: [
        'Standard models: MC-1100 (1" head) and MC-1078 (7/8")',
        "Wi-Fi models: WMC-1100 and WMC-1078",
        '100 ft of 1/4" HDPE push rod',
        '1.5" to 3" pipe; minimum 90° bend: 1.5"',
        "512 Hz sonde (640 Hz with the H12+)",
        'Weight: 15 to 16 lb; size: 16" × 12" × 10"',
        "Camera and rod IP67 to 60 psi",
        "Wi-Fi version: over 12 hours on a 3.0 Ah battery (not included); AC/DC adapter included",
        GARANTIA_EN,
      ],
      apps: ["Small bathroom, kitchen and laundry pipes", "Home inspectors and plumbers"],
      incl: ["Reel with 100 ft of push rod and camera head", "Camera head skid"],
    },
  }),
  ficha({
    slug: "sistema-de-camara-hathorn-keyhole-para-gas",
    sku: "HT-KG",
    category: "alcantarillado",
    fotos: 1,
    kpis: { capacity: igual("200–400 ft"), format: { es: 'Tubería 2"–6"', en: '2"–6" pipe' } },
    es: {
      name: "Sistema de cámara Hathorn® Keyhole para gas",
      summary: 'Cámara para inspeccionar redes de gas de 2" a 6" a través de accesos tipo keyhole, con monitor de 12" y grabación.',
      description:
        "El sistema Keyhole se creó para inspeccionar redes de gas de 2\" a 6\" entrando por accesos de 90° tipo keyhole, con cajas de empaque y herramientas de inserción. Se desarrolló junto con el Gas Technology Institute de Chicago.\n\n" +
        'El controlador KGC-12 tiene monitor de 12" legible a pleno sol, zoom digital de 1X a 8X, micrófono y bocina, y graba en USB o disco duro de 1 TB. El carrete lleva 200 o 400 ft de cable naranja especial de 3/8" y cabezal de vista recta de 1.35". Importante: no está clasificado como intrínsecamente seguro ni a prueba de explosión.',
      specs: [
        'Carrete KGR-200: 200 ft de cable especial de 3/8", 45 lb',
        'Carrete KGR-400: 400 ft de cable especial de 3/8", 55 lb',
        'Cabezal de vista recta de 1.35"; codo mínimo de 2"; tubería máxima de 6"',
        'Controlador KGC-12: monitor de 12" de 1,000 cd/m², zoom 1X a 8X, 22 lb',
        "Graba video y fotos en USB o disco duro de 1 TB; micrófono y bocina integrados",
        "Sonda de alta potencia de 512 Hz y 640 Hz",
        "Energía: adaptador de 12 V incluido, batería interna de litio de 4 horas o batería de 18 V",
        "No es intrínsecamente seguro ni a prueba de explosión",
        GARANTIA_ES,
      ],
      apps: ["Inspección de redes de gas activas de 2\" a 6\"", "Compañías de gas y sus contratistas"],
      incl: ["Carrete KGR con cabezal", "Controlador KGC-12", "Cable de conexión"],
    },
    en: {
      name: "Hathorn® Keyhole Gas Camera System",
      summary: 'Camera for inspecting 2" to 6" gas mains through keyhole access, with a 12" monitor and recording.',
      description:
        'The Keyhole system was built to inspect 2" to 6" gas mains through 90° keyhole entries with stuffing boxes and insertion tools. It was developed with the Gas Technology Institute in Chicago.\n\n' +
        'The KGC-12 controller has a 12" daylight-readable monitor, 1X to 8X digital zoom, a microphone and speaker, and records to USB or a 1 TB hard drive. The reel carries 200 or 400 ft of special 3/8" orange push rod and a 1.35" straight-view head. Note: it is not rated intrinsically safe or explosion-proof.',
      specs: [
        'KGR-200 reel: 200 ft of special 3/8" push rod, 45 lb',
        'KGR-400 reel: 400 ft of special 3/8" push rod, 55 lb',
        '1.35" straight-view head; minimum 2" bend; maximum 6" pipe',
        'KGC-12 controller: 12" 1,000 cd/m² monitor, 1X to 8X zoom, 22 lb',
        "Records video and photos to USB or a 1 TB hard drive; built-in microphone and speaker",
        "High-power 512 Hz and 640 Hz sonde",
        "Power: 12V adapter included, 4-hour internal lithium battery or 18V battery",
        "Not intrinsically safe or explosion-proof",
        GARANTIA_EN,
      ],
      apps: ['Inspection of live 2" to 6" gas mains', "Gas utilities and their contractors"],
      incl: ["KGR reel with camera head", "KGC-12 controller", "Patch cable"],
    },
  }),
  // ------------------------------------------------------------------ Localizadores
  ficha({
    slug: "localizador-hathorn-utili-track",
    sku: "LOC-UT",
    category: "alcantarillado",
    fotos: 2,
    kpis: { capacity: { es: "Hasta 25 ft de profundidad", en: "Up to 25 ft deep" }, format: igual("512 Hz") },
    es: {
      name: "Localizador de sonda y líneas Hathorn® Utili-Track",
      summary: "Localizador multifrecuencia que encuentra la sonda de la cámara y líneas de servicios, con lectura de profundidad de hasta 25 ft.",
      description:
        "El Utili-Track localiza la sonda de 512 Hz de las cámaras y traza líneas de servicios. Indica la dirección y la profundidad de la sonda (hasta 25 ft) y mide la corriente para distinguir la línea correcta en zonas con muchas instalaciones.\n\n" +
        "Su pantalla LCD de alto contraste se lee bajo el sol y tiene luz para lugares oscuros. Además de las frecuencias activas, detecta frecuencias pasivas (50 Hz, 60 Hz, radiofrecuencia, protección catódica y CATV) para encontrar líneas con corriente sin usar transmisor.",
      specs: [
        "Sonda de 512 Hz y localización de líneas con varias frecuencias activas",
        "Frecuencias pasivas: 50 Hz, 60 Hz, radiofrecuencia, protección catódica y CATV",
        "Profundidad automática de hasta 25 ft y medición de corriente",
        "Flechas de dirección; pantalla LCD de alto contraste con luz",
        "Peso: 4.2 lb (1.9 kg)",
        "Funciona con 6 pilas tipo C (incluidas)",
        "Hecho en EE. UU.",
      ],
      apps: ["Localizar el cabezal de la cámara bajo tierra", "Trazar líneas de servicios antes de excavar"],
      incl: ["Localizador Utili-Track", "6 pilas tipo C"],
    },
    en: {
      name: "Hathorn® Utili-Track Sonde and Line Locator",
      summary: "Multi-frequency locator that finds the camera sonde and utility lines, with depth readings up to 25 ft.",
      description:
        "The Utili-Track locates the 512 Hz sonde in inspection cameras and traces utility lines. It shows the direction and depth of the sonde (up to 25 ft) and measures current to pick out the right line in crowded areas.\n\n" +
        "Its high-contrast LCD reads in direct sunlight and is backlit for dark spaces. Besides active frequencies, it detects passive frequencies (50 Hz, 60 Hz, radio frequency, cathodic protection and CATV) to find live lines without a transmitter.",
      specs: [
        "512 Hz sonde and multi-frequency active line locating",
        "Passive frequencies: 50 Hz, 60 Hz, radio frequency, cathodic protection and CATV",
        "Automatic depth up to 25 ft and current measurement",
        "Directional arrows; backlit high-contrast LCD",
        "Weight: 4.2 lb (1.9 kg)",
        "Runs on 6 C-cell batteries (included)",
        "Made in the USA",
      ],
      apps: ["Locating the camera head underground", "Tracing utility lines before digging"],
      incl: ["Utili-Track locator", "6 C-cell batteries"],
    },
  }),
  ficha({
    slug: "transmisor-hathorn-utili-trace-3w",
    sku: "LOC-TR3W",
    category: "alcantarillado",
    fotos: 2,
    kpis: { capacity: igual("3 W"), format: igual("8–118 kHz") },
    es: {
      name: "Transmisor Hathorn® Utili-Trace de 3 W",
      summary: "Transmisor multifrecuencia de 3 W para trazar líneas de servicios por inducción o conexión directa.",
      description:
        "El Utili-Trace aplica una señal a la línea de servicio para que el localizador la siga. Trabaja por inducción con frecuencias de 8 kHz a 118 kHz, además de la tradicional de 512 Hz, y ajusta la impedancia de forma automática cuando se conecta directo.\n\n" +
        "Puede aplicar dos frecuencias al mismo tiempo, así que desde una sola posición se localiza la línea principal y los demás servicios del predio sin estar moviendo el transmisor. Sus botones son a prueba de intemperie y confirma cada ajuste con sonido.",
      specs: [
        "Potencia de 3 W; frecuencias de 8 kHz a 118 kHz y 512 Hz",
        "Inducción y conexión directa con ajuste automático de impedancia",
        "Aplica dos frecuencias al mismo tiempo",
        "Rangos de frecuencia baja, media y alta",
        "Botones de membrana a prueba de intemperie con confirmación sonora",
        "Peso: 2.2 lb (1 kg)",
        "Funciona con 8 pilas tipo C (incluidas)",
        "Hecho en EE. UU.",
      ],
      apps: ["Trazado de líneas de agua, gas, eléctricas y telecomunicaciones", "Uso junto con el localizador Utili-Track"],
      incl: ["Transmisor Utili-Trace", "8 pilas tipo C"],
    },
    en: {
      name: "Hathorn® Utili-Trace 3 W Transmitter",
      summary: "3 W multi-frequency transmitter for tracing utility lines by induction or direct connection.",
      description:
        "The Utili-Trace puts a signal on a utility line so the locator can follow it. It induces frequencies from 8 kHz to 118 kHz plus the traditional 512 Hz, and matches impedance automatically on direct connections.\n\n" +
        "It can apply two frequencies at once, so from one position you can locate the main line and the other services on the site without moving the transmitter. Its weatherproof buttons confirm every setting with a tone.",
      specs: [
        "3 W output; 8 kHz to 118 kHz and 512 Hz",
        "Induction and direct connection with automatic impedance matching",
        "Applies two frequencies at once",
        "Low, medium and high frequency ranges",
        "Weatherproof membrane buttons with audible feedback",
        "Weight: 2.2 lb (1 kg)",
        "Runs on 8 C-cell batteries (included)",
        "Made in the USA",
      ],
      apps: ["Tracing water, gas, power and telecom lines", "Use with the Utili-Track locator"],
      incl: ["Utili-Trace transmitter", "8 C-cell batteries"],
    },
  }),
  // ------------------------------------------------------------------ Refacciones y accesorios
  ficha({
    slug: "cabezales-de-camara-hathorn",
    sku: "HT-CH",
    category: "alcantarillado",
    fotos: 2,
    kpis: { format: igual('1"–1.68"') },
    es: {
      name: "Cabezales de cámara Hathorn®",
      summary: 'Cabezales de reemplazo de 1" a 1.68", autonivelantes o de vista recta, en acero inoxidable.',
      description:
        'Hathorn® fabrica cabezales de reemplazo en acero inoxidable para todos sus carretes: autonivelantes (la imagen siempre queda derecha) o de vista recta, de 1", 1.23", 1.43" y 1.68", con LED de luz fría muy brillantes.\n\n' +
        "Los dueños de una cámara Hathorn® participan en su programa de cambio de cabezal: si el tuyo se daña, puedes comprar uno nuevo con descuento entregando el usado en condición reconstruible.",
      specs: [
        'Autonivelantes: CH-168SL (1.68"), CH-143SL (1.43") y CH-123SL (1.23")',
        'Vista recta: CH-168SV (1.68"), CH-143SV (1.43"), CH-123SV (1.23") y CH-1SV (1")',
        'CH-168SL(AL): cabezal de 1.68" en aluminio',
        "Cuerpo de acero inoxidable con LED de luz fría",
        "Indicar si el cabezal es para un carrete con Wi-Fi",
        "Programa de cambio de cabezal con descuento",
      ],
      apps: ["Reemplazo de cabezales dañados", "Cambio de tamaño de cabezal según la tubería"],
      incl: ["Cabezal de cámara del modelo elegido"],
    },
    en: {
      name: "Hathorn® Camera Heads",
      summary: 'Replacement 1" to 1.68" heads, self-leveling or straight view, in stainless steel.',
      description:
        'Hathorn® makes stainless steel replacement heads for all its reels: self-leveling (the picture always stays upright) or straight view, in 1", 1.23", 1.43" and 1.68" sizes, with very bright, cool-running LEDs.\n\n' +
        "Hathorn® camera owners are enrolled in its camera head exchange program: if yours is damaged, you can buy a new one at a discount by returning the old head in rebuildable condition.",
      specs: [
        'Self-leveling: CH-168SL (1.68"), CH-143SL (1.43") and CH-123SL (1.23")',
        'Straight view: CH-168SV (1.68"), CH-143SV (1.43"), CH-123SV (1.23") and CH-1SV (1")',
        'CH-168SL(AL): 1.68" aluminum head',
        "Stainless steel body with cool-running LEDs",
        "Specify if the head is for a Wi-Fi reel",
        "Discounted camera head exchange program",
      ],
      apps: ["Replacing damaged heads", "Changing head size to suit the pipe"],
      incl: ["Camera head of the selected model"],
    },
  }),
  ficha({
    slug: "patines-para-cabezal-hathorn",
    sku: "HT-SK",
    category: "alcantarillado",
    fotos: 3,
    es: {
      name: "Patines para cabezal de cámara Hathorn®",
      summary: "Patines que protegen el cabezal, lo levantan del agua estancada y lo centran en la tubería.",
      description:
        "Los patines protegen el cabezal de golpes, lo levantan del agua estancada y lo mantienen centrado en la tubería para una mejor imagen. Hathorn® recomienda usar siempre un patín para cuidar la inversión.\n\n" +
        'Hay patines para trampas (P-trap), patines ranurados de 3", patines de arrastre y patines con ruedas para tuberías de 4" a 14", para cada tamaño de cabezal.',
      specs: [
        'Para trampas (P-trap): SK-168SLSV (1.68"), SK-143SL y SK-143SV (1.43"), SK-123SL y SK-123SV (1.23")',
        'Ranurados de 3": SK-168GR (1.68") y SK-143GR (1.43"); SK-1GR para el cabezal Micron de 1"',
        'Patín de arrastre SK-123TOW (1.23")',
        'Patín con ruedas universal SK-RSL (1.68" o 1.43", tubería de 6" a 14")',
        'Patín con ruedas mini SK-RSMN (1.23", tubería de 4" a 6")',
      ],
      apps: ["Protección del cabezal", "Mejor imagen en tuberías con agua o de diámetro grande"],
      incl: ["Patín del modelo elegido"],
    },
    en: {
      name: "Hathorn® Camera Head Skids",
      summary: "Skids that protect the camera head, lift it out of standing water and center it in the pipe.",
      description:
        "Skids protect the camera head from impacts, lift it out of standing water and keep it centered in the pipe for a better picture. Hathorn® recommends always using a skid to protect your investment.\n\n" +
        'There are P-trap skids, 3" grooved skids, tow skids and roller skids for 4" to 14" pipe, for each head size.',
      specs: [
        'P-trap: SK-168SLSV (1.68"), SK-143SL and SK-143SV (1.43"), SK-123SL and SK-123SV (1.23")',
        '3" grooved: SK-168GR (1.68") and SK-143GR (1.43"); SK-1GR for the 1" Micron head',
        'SK-123TOW tow skid (1.23")',
        'SK-RSL universal roller skid (1.68" or 1.43", 6" to 14" pipe)',
        'SK-RSMN mini roller skid (1.23", 4" to 6" pipe)',
      ],
      apps: ["Protecting the camera head", "Better picture in wet or large-diameter pipe"],
      incl: ["Skid of the selected model"],
    },
  }),
  ficha({
    slug: "cables-de-conexion-hathorn",
    sku: "HT-PC",
    category: "alcantarillado",
    fotos: 2,
    es: {
      name: "Cables de conexión Hathorn®",
      summary: "Cables que conectan el carrete con el módulo de control, para modelos de 10 y 12 pines.",
      description:
        "Hathorn® fabrica sus propios cables de conexión para asegurar una señal confiable entre el carrete y el monitor durante toda la vida del equipo.\n\n" +
        "Hay cables para los modelos actuales de 12 pines, para combinar equipos nuevos con anteriores de 10 pines, y uno especial para el sistema Keyhole para gas.",
      specs: [
        "PC-CR12: carrete de 12 pines a controlador de 12 pines (modelos actuales)",
        "PC-C12R10: controlador nuevo de 12 pines a carrete anterior de 10 pines",
        "PC-C10R12: controlador anterior de 10 pines a carrete nuevo de 12 pines",
        "PC-CR10: carrete de 10 pines a controlador de 10 pines",
        "PC-CR12G: cable para el sistema Keyhole para gas",
      ],
      apps: ["Reemplazo de cables dañados", "Usar carretes y monitores de distintas generaciones"],
      incl: ["Cable del modelo elegido"],
    },
    en: {
      name: "Hathorn® Patch Cables",
      summary: "Cables that connect the reel to the control module, for 10-pin and 12-pin models.",
      description:
        "Hathorn® makes its own patch cables to keep a reliable signal between the reel and the monitor for the life of the equipment.\n\n" +
        "There are cables for current 12-pin models, for pairing new equipment with older 10-pin units, and a dedicated cable for the Keyhole gas system.",
      specs: [
        "PC-CR12: 12-pin reel to 12-pin controller (current models)",
        "PC-C12R10: new 12-pin controller to older 10-pin reel",
        "PC-C10R12: older 10-pin controller to new 12-pin reel",
        "PC-CR10: 10-pin reel to 10-pin controller",
        "PC-CR12G: cable for the Keyhole gas system",
      ],
      apps: ["Replacing damaged cables", "Pairing reels and monitors from different generations"],
      incl: ["Cable of the selected model"],
    },
  }),
  ficha({
    slug: "kits-de-reterminacion-hathorn",
    sku: "HT-RT",
    category: "alcantarillado",
    fotos: 2,
    es: {
      name: "Kits de reterminación Hathorn®",
      summary: "Kits para rehacer la punta del cable de empuje; cada kit incluye una sonda nueva.",
      description:
        "Cuando la punta del cable de empuje se daña, se corta y se vuelve a terminar con un kit de reterminación. Puedes hacerlo en un centro de servicio Hathorn® o comprar las piezas para hacerlo en tu taller.\n\n" +
        "A diferencia de otros fabricantes, Hathorn® incluye una sonda nueva en cada kit, para que la localización funcione cuando la necesitas.",
      specs: [
        'RT-LR: kit estándar para cable de 1/2"; RT-LR (5/8): para cable de 5/8"',
        'RT-LG (0.400): para cable de 0.400" del carrete mediano',
        'RT-MN: para cable de 3/8" del carrete Mini; RT-MN (0.400): para cable de 0.400"',
        'RT-MC: para cable de 1/4" del Micron; RT-MC (3/8): para cable de 3/8"',
        "Cada kit incluye una sonda nueva",
      ],
      apps: ["Reparación de la punta del cable de empuje"],
      incl: ["Piezas de reterminación", "Sonda nueva"],
    },
    en: {
      name: "Hathorn® Reterm Kits",
      summary: "Kits to re-terminate the push rod end; every kit includes a new sonde.",
      description:
        "When the end of the push rod is damaged, it is cut back and re-terminated with a reterm kit. You can have it done at a Hathorn® service center or buy the parts to do it in your shop.\n\n" +
        "Unlike many manufacturers, Hathorn® includes a new sonde in every kit, so locating works when you need it.",
      specs: [
        'RT-LR: standard kit for 1/2" rod; RT-LR (5/8): for 5/8" rod',
        'RT-LG (0.400): for 0.400" mid-size reel rod',
        'RT-MN: for 3/8" Mini reel rod; RT-MN (0.400): for 0.400" rod',
        'RT-MC: for 1/4" Micron rod; RT-MC (3/8): for 3/8" rod',
        "Every kit includes a new sonde",
      ],
      apps: ["Repairing the push rod end"],
      incl: ["Reterm parts", "New sonde"],
    },
  }),
  ficha({
    slug: "accesorios-de-montaje-hathorn",
    sku: "HT-ACC",
    category: "alcantarillado",
    fotos: 3,
    es: {
      name: "Accesorios y refacciones Hathorn®",
      summary: "Fuente de poder, soportes para el monitor, ruedas, manijas de freno y patas para carretes Hathorn®.",
      description:
        "Refacciones originales para mantener y mejorar tu sistema Hathorn®: fuente de poder de 12 V, soportes para montar el módulo de control en el carrete, ruedas de reemplazo, manijas de freno y patas de hule.\n\n" +
        "Dinos el modelo de tu carrete y te confirmamos la pieza correcta.",
      specs: [
        "PS-12V: fuente de poder de 12 V",
        "10105-H12: soporte de montaje con perno y eje para carretes grandes y extragrandes",
        "90204: perno para el soporte; 10128-H12: eje para el soporte del controlador",
        'WHEEL6: rueda de 6" × 1 1/2" para H2 y H7; WHEEL7: rueda de 7" negra; WHEEL8: rueda de 8" × 1 3/4"',
        "10119: manija de freno chica para carretes Mini y mediano; 10120: manija de freno grande",
        "10121: pata de hule para carrete",
      ],
      apps: ["Mantenimiento de carretes y monitores Hathorn®"],
      incl: ["Pieza del modelo elegido"],
    },
    en: {
      name: "Hathorn® Accessories and Parts",
      summary: "Power supply, monitor mounts, wheels, brake handles and feet for Hathorn® reels.",
      description:
        "Genuine parts to maintain and upgrade your Hathorn® system: 12V power supply, brackets to mount the control module on the reel, replacement wheels, brake handles and rubber feet.\n\n" +
        "Tell us your reel model and we will confirm the right part.",
      specs: [
        "PS-12V: 12V power supply",
        "10105-H12: mounting bracket with pin and shaft for large and extra-large reels",
        "90204: bracket pin; 10128-H12: controller bracket shaft",
        'WHEEL6: 6" × 1 1/2" wheel for H2 and H7; WHEEL7: 7" black wheel; WHEEL8: 8" × 1 3/4" wheel',
        "10119: small brake handle for Mini and mid-size reels; 10120: large brake handle",
        "10121: rubber reel foot",
      ],
      apps: ["Maintenance of Hathorn® reels and monitors"],
      incl: ["Part of the selected model"],
    },
  }),
];
