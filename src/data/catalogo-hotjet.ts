import type { Product } from "./catalog";
import { crearFicha, igual } from "./ficha-marca.ts";

/*
 * Equipos HotJet USA® (Power Line Industries, Riverton, UT).
 * Datos de las fichas técnicas y folletos en PDF de hotjetusa.com, diciembre de 2026.
 * HotJet® = agua caliente o fría (quemador a diésel); XtremeFlow = agua fría (se puede pedir con calentador).
 * Cada equipo se arma a pedido: motor, tanque, eje y carretes van en las especificaciones para que el
 * cliente indique la configuración en su solicitud.
 *
 * Fotos: de hotjetusa.com y de los PDF (PMSE es distribuidor), en uploads/productos/hotjet/<slug>-<n>.webp.
 */

const ficha = crearFicha("hotjet", {
  es: "Marca: HotJet USA® (Power Line Industries, Riverton, UT)",
  en: "Brand: HotJet USA® (Power Line Industries, Riverton, UT)",
});

const REMOLQUE_ES = "Remolque de caja de acero con cubierta de placa antiderrapante, ejes de hojas de resorte con frenos eléctricos y pintura en polvo";
const REMOLQUE_EN = "Box-tube steel trailer with diamond-plate deck, leaf-spring axles with electric brakes and powder-coat finish";
const COLORES_ES = "Remolque en rojo, negro o azul; otros colores a pedido";
const COLORES_EN = "Trailer in red, black or blue; other colors on request";
const INCL_ES = ["Unidad armada según la configuración elegida", "Juego de boquillas para drenaje", "Manguera guía de seguridad y protector Tiger Tail"];
const INCL_EN = ["Unit built to the selected configuration", "Sewer nozzle set", "Safety leader hose and Tiger Tail protector"];

export const hotJetProducts: Product[] = [
  // ——— Agua caliente o fría: serie HotJet® ———
  ficha({
    slug: "jetter-agua-caliente-hotjet-ii-35hp",
    sku: "HJ21040",
    category: "desasolve",
    fotos: 4,
    kpis: {
      pressure: { es: "4,000 PSI", en: "4,000 PSI" },
      flow: igual("10 GPM"),
      capacity: { es: "200 o 330 gal", en: "200 or 330 gal" },
      format: { es: "Remolque de uno o dos ejes", en: "Single or tandem axle trailer" },
    },
    es: {
      name: "Jetter de agua caliente HotJet II® en remolque (35 HP)",
      summary: 'El jetter de remolque más popular de HotJet: agua caliente o fría a 10 GPM y 4,000 PSI para líneas de 2" a 12".',
      description:
        "El HotJet II® es un jetter en remolque para plomeros, empresas de destape, universidades, hospitales y plantas. Trabaja con agua fría o caliente: el quemador a diésel calienta el agua y así desengrasa y descongela las líneas mejor y más rápido que el agua fría. También sirve como hidrolavadora de agua caliente para limpiar patios y fachadas.\n\n" +
        'Lleva un motor Vanguard de 35 HP y bomba triplex General serie Emperor de 10 GPM a 4,000 PSI, movida por tres bandas en V para que trabaje con menos vibración. Se pide en remolque de un eje con tanque de 200 galones o de dos ejes con 330 galones, con carrete eléctrico o hidráulico de velocidad variable y control remoto inalámbrico de hasta 300 ft.',
      specs: [
        "Motor Vanguard de 35 HP (opcional: Kohler Magnum de 38 HP con inyección)",
        "Bomba triplex General serie Emperor: 10 GPM a 4,000 PSI (±5 %), movida por tres bandas en V",
        "Quemador a diésel con serpentín horizontal cédula 80 para calentar el agua",
        "Tanque de agua de polietileno de 200 gal (un eje) o 330 gal (dos ejes)",
        "300 ft de manguera de jetter de 3/8\" y carrete con brazo guía de 120°",
        "Segundo carrete con 100 ft de manguera para lavado y kit para laterales chicos",
        "Control remoto inalámbrico de hasta 300 ft (motor y quemador encendido/apagado)",
        "Sistema protector de bomba, doble filtro de succión, inyección de químico y sistema anticongelante",
        "Gabinete de acero inoxidable y cajas de herramientas con llave",
        REMOLQUE_ES,
        COLORES_ES,
      ],
      apps: ['Líneas de 2" a 12"', "Grasa y hielo en drenajes", "Destape de raíces con boquilla Warthog", "Hidrolavado con agua caliente"],
      incl: INCL_ES,
    },
    en: {
      name: "HotJet II® Hot Water Trailer Jetter (35 HP)",
      summary: 'HotJet’s most popular trailer jetter: hot or cold water at 10 GPM and 4,000 PSI for 2" to 12" lines.',
      description:
        "The HotJet II® is a trailer jetter for plumbers, rooter companies, universities, hospitals and plants. It runs cold or hot water: the diesel burner heats the water, so it degreases and de-ices lines better and faster than cold water. It also works as a hot water pressure washer to clean up properties.\n\n" +
        "It has a 35 HP Vanguard engine and a General Emperor Series triplex pump rated 10 GPM at 4,000 PSI, triple V-belt driven for smoother, lower-vibration running. Order it on a single axle trailer with a 200 gallon tank or a tandem axle with 330 gallons, with an electric or variable-speed hydraulic reel and a wireless remote good up to 300 ft.",
      specs: [
        "35 HP Vanguard engine (optional 38 HP fuel-injected Kohler Magnum)",
        "General Emperor Series triplex pump: 10 GPM at 4,000 PSI (±5%), triple V-belt driven",
        "Diesel burner with horizontal schedule 80 coil to heat the water",
        "Polyethylene water tank: 200 gal (single axle) or 330 gal (tandem axle)",
        '300 ft of 3/8" jetter hose and reel with 120° guide arm',
        "Second reel with 100 ft of wash-down hose and small-lateral kit",
        "Wireless remote up to 300 ft (engine and burner on/off)",
        "Pump saver system, dual intake filter, chemical injection and antifreeze system",
        "Stainless steel enclosure and lockable tool boxes",
        REMOLQUE_EN,
        COLORES_EN,
      ],
      apps: ['2" to 12" lines', "Grease and ice in drain lines", "Root cutting with a Warthog nozzle", "Hot water pressure washing"],
      incl: INCL_EN,
    },
  }),
  ficha({
    slug: "jetter-agua-caliente-hotjet-ii-40hp-inyeccion",
    sku: "HJ2-40-1240",
    category: "desasolve",
    fotos: 3,
    kpis: {
      pressure: { es: "4,000 PSI", en: "4,000 PSI" },
      flow: igual("12 GPM"),
      capacity: { es: "200 o 330 gal", en: "200 or 330 gal" },
      format: { es: "Remolque de uno o dos ejes", en: "Single or tandem axle trailer" },
    },
    es: {
      name: "Jetter de agua caliente HotJet II® de alto rendimiento (40 HP con inyección)",
      summary: "Versión de mayor caudal del HotJet II®: motor Vanguard de 40 HP con inyección electrónica, 12 GPM a 4,000 PSI y carrete hidráulico.",
      description:
        "Es el HotJet II® con más caudal. El motor Vanguard de 40 HP con inyección electrónica y control electrónico del acelerador mantiene la potencia estable y gasta menos combustible, y la bomba híbrida da 12 GPM a 4,000 PSI. Con agua caliente desengrasa y descongela las líneas, y también funciona como hidrolavadora.\n\n" +
        "Trae carrete hidráulico de velocidad variable con 300 ft de manguera de 3/8\" (o 300 ft de 1/2\" como opción), tablero de control trasero, quemador de 498,000 BTU con serpentín helicoidal para calentar rápido, sistema anticongelante e inyección de jabón. Se arma en un eje con tanque de 200 o 330 galones, o en dos ejes con 330 galones; hay opción de tanque de 600 galones con remolque de 14,000 lb.",
      specs: [
        "Motor Vanguard de 40 HP con inyección electrónica (EFI) y acelerador electrónico",
        "Bomba híbrida: 12 GPM a 4,000 PSI (±5 %), movida por tres bandas en V",
        "Quemador a diésel de 498,000 BTU con serpentín helicoidal",
        "Carrete hidráulico de velocidad variable con 300 ft de manguera de 3/8\" (opcional: 1/2\")",
        "Carrete sanitario de 100 ft para lavado y JumperJet portátil de 1/4\" para líneas de menos de 2\"",
        "Tanque de 200 o 330 gal; opción de 600 gal con remolque de 14,000 lb",
        "Dos controles remotos inalámbricos de hasta 300 ft",
        "Tablero de control y luces LED traseros; luz estroboscópica",
        "Anticongelante, inyección de jabón y sistema protector de bomba",
        "Modelos: HJ2-40-1240-SA-200GL, HJ2-40-1240-SA-330GL y HJ2-40-1240-TA-330GL",
        REMOLQUE_ES,
      ],
      apps: ['Líneas de 2" a 12"', "Restaurantes, hospitales y plantas", "Grasa y hielo en drenajes", "Hidrolavado con agua caliente"],
      incl: [...INCL_ES, "Boquilla Warthog WT-3/8 perforada a la medida"],
    },
    en: {
      name: "HotJet II® High Output Hot Water Jetter (40 HP Fuel Injected)",
      summary: "Higher-flow HotJet II®: 40 HP fuel-injected Vanguard engine, 12 GPM at 4,000 PSI and a hydraulic reel.",
      description:
        "This is the highest-flow HotJet II®. The 40 HP Vanguard engine with electronic fuel injection and electronic throttle control keeps power steady and uses less fuel, and the hybrid pump delivers 12 GPM at 4,000 PSI. Hot water degreases and de-ices lines, and the unit doubles as a pressure washer.\n\n" +
        'It comes with a variable-speed hydraulic reel holding 300 ft of 3/8" hose (300 ft of 1/2" optional), a rear control panel, a 498,000 BTU burner with a helical coil for fast heat rise, an antifreeze system and soap injection. Build it on a single axle with a 200 or 330 gallon tank, or on a tandem axle with 330 gallons; a 600 gallon tank with a 14,000 lb trailer is optional.',
      specs: [
        "40 HP Vanguard engine with electronic fuel injection (EFI) and electronic throttle",
        "Hybrid pump: 12 GPM at 4,000 PSI (±5%), triple V-belt driven",
        "498,000 BTU diesel burner with helical coil",
        'Variable-speed hydraulic reel with 300 ft of 3/8" hose (1/2" optional)',
        '100 ft sanitary wash-down reel and portable 1/4" JumperJet for lines under 2"',
        "200 or 330 gal tank; 600 gal option with 14,000 lb trailer",
        "Two wireless remotes up to 300 ft",
        "Rear control panel and LED lighting; strobe light",
        "Antifreeze, soap injection and pump saver system",
        "Models: HJ2-40-1240-SA-200GL, HJ2-40-1240-SA-330GL and HJ2-40-1240-TA-330GL",
        REMOLQUE_EN,
      ],
      apps: ['2" to 12" lines', "Restaurants, hospitals and plants", "Grease and ice in drain lines", "Hot water pressure washing"],
      incl: [...INCL_EN, "Custom-drilled Warthog WT-3/8 nozzle"],
    },
  }),
  ficha({
    slug: "jetter-agua-caliente-hotjet-iii-doble-motor",
    sku: "HJ3TA1838HW",
    category: "desasolve",
    fotos: 4,
    kpis: {
      pressure: { es: "4,000 PSI", en: "4,000 PSI" },
      flow: igual("18 GPM"),
      capacity: { es: "330 gal", en: "330 gal" },
      format: { es: "Remolque de dos ejes", en: "Tandem axle trailer" },
    },
    es: {
      name: "Jetter de agua caliente HotJet III de doble motor (70 HP)",
      summary: 'Dos motores Vanguard de 35 HP para 18 GPM de agua caliente o fría a 4,000 PSI, en líneas de 2" a 24".',
      description:
        "El HotJet III junta dos plantas de poder Vanguard de 35 HP (70 HP en total) con bombas General serie Emperor para dar 18 GPM de agua caliente o fría. Con ese caudal limpia desde laterales hasta colectores de 24\", y con la boquilla Warthog corta raíces y casi cualquier obstrucción.\n\n" +
        'Va en un remolque de dos ejes con cubierta de 5\' × 14\' y capacidad de 10,000 lb, con tanque de 330 galones (660 galones como opción con remolque de 14,000 lb). Para California hay una versión de 50 HP (2 × 25 HP) que cumple con las normas de aire del estado (CARB).',
      specs: [
        "Dos motores Vanguard de 35 HP (70 HP); versión California de 2 × 25 HP (50 HP) con certificación CARB",
        "Bombas General serie Emperor: 18 GPM a 4,000 PSI (18 GPM a 3,850 PSI en la versión California)",
        "Quemador a diésel para agua caliente",
        "Tanque de 330 gal; opción de 660 gal con remolque de 14,000 lb",
        "300 ft de manguera de 3/8\" de baja fricción",
        "Doble filtro de succión (80 y 50 mallas), protector de bomba, inyección de jabón y anticongelante",
        "Corte por nivel bajo de agua y válvulas de alivio ajustables",
        "Remolque de dos ejes de 5' × 14' (2 × 3,500 lb) con frenos en ambos ejes",
        "Largo total 18' 6\"; peso en seco 2,950 lb, lleno 7,250 lb",
        "Opcional: control remoto inalámbrico",
        COLORES_ES,
      ],
      apps: ['Colectores de hasta 24"', "Municipios y empresas de destape", "Grasa, sedimento y raíces", "Hidrolavado con agua caliente"],
      incl: INCL_ES,
    },
    en: {
      name: "HotJet III Dual Engine Hot Water Jetter (70 HP)",
      summary: 'Two 35 HP Vanguard engines for 18 GPM of hot or cold water at 4,000 PSI, on 2" to 24" lines.',
      description:
        'The HotJet III pairs two 35 HP Vanguard power plants (70 HP total) with General Emperor Series pumps to deliver 18 GPM of hot or cold water. With that flow it cleans everything from laterals to 24" mains, and with a Warthog nozzle it cuts roots and nearly any blockage.\n\n' +
        "It rides on a 10,000 lb tandem axle trailer with a 5' × 14' deck and a 330 gallon tank (660 gallons optional with a 14,000 lb trailer). A 50 HP (2 × 25 HP) California version meets the state’s air rules (CARB).",
      specs: [
        "Two 35 HP Vanguard engines (70 HP); 2 × 25 HP (50 HP) California version with CARB certification",
        "General Emperor Series pumps: 18 GPM at 4,000 PSI (18 GPM at 3,850 PSI on the California version)",
        "Diesel burner for hot water",
        "330 gal tank; 660 gal option with 14,000 lb trailer",
        '300 ft of 3/8" low-friction sewer hose',
        "Dual intake filter (80 and 50 mesh), pump saver, soap injection and antifreeze",
        "Low-water shut-off and adjustable relief valves",
        "5' × 14' tandem axle trailer (2 × 3,500 lb) with dual axle brakes",
        "Overall length 18' 6\"; dry weight 2,950 lb, full load 7,250 lb",
        "Optional: wireless remote control",
        COLORES_EN,
      ],
      apps: ['Mains up to 24"', "Municipalities and rooter companies", "Grease, sediment and roots", "Hot water pressure washing"],
      incl: INCL_EN,
    },
  }),
  ficha({
    slug: "jetter-agua-caliente-hotjet-serie-d-diesel",
    sku: "HJDTA1040KK",
    category: "desasolve",
    fotos: 4,
    kpis: {
      pressure: { es: "4,000 PSI", en: "4,000 PSI" },
      flow: igual("12 GPM"),
      capacity: { es: "330 o 660 gal", en: "330 or 660 gal" },
      format: { es: "Remolque de uno o dos ejes", en: "Single or tandem axle trailer" },
    },
    es: {
      name: "Jetter de agua caliente HotJet serie D a diésel (Kubota)",
      summary: 'Jetter de agua caliente o fría con motor Kubota a diésel Tier 4: 12 GPM a 4,000 PSI para líneas de 2" a 12".',
      description:
        "La serie D es el HotJet a diésel: un motor Kubota de 24.8 HP, Tier 4, con bomba triplex que puede trabajar en seco, 12 GPM a 4,000 PSI. El diésel rinde más por galón y aguanta jornadas largas, y el quemador da agua caliente para grasa y hielo.\n\n" +
        "Trae carrete de velocidad variable con 300 ft de manguera de 3/8\", carrete con 100 ft de manguera de suministro de 3/4\", llenado rápido para hidrante, tablero de control NEMA 4 y radiador extra grande. Incluye carrete portátil de 1/4\" para laterales, control remoto inalámbrico y segundo carrete para lavado. Hay versión de un eje y opción de remolque cerrado.",
      specs: [
        "Motor Kubota a diésel de 24.8 HP, EPA Tier 4, con radiador extra grande",
        "Bomba triplex que puede trabajar en seco: 12 GPM a 4,000 PSI (±5 %), movida por tres bandas",
        "Quemador a diésel para agua caliente",
        "Tanque de 330 o 660 gal; opción de 600 gal con remolque de 14,000 lb",
        "Carrete de velocidad variable con 300 ft de manguera de 3/8\" (16,000 PSI de ruptura); carrete hidráulico como opción",
        "Carrete con 100 ft de manguera de suministro de 3/4\" y llenado rápido para hidrante",
        "Tablero de control NEMA 4, corte por nivel bajo de agua y apagado automático por aceite o temperatura",
        "Tanque de diésel de 24 gal",
        "Remolque de dos ejes de 5' × 12' (2 × 3,500 lb); también de un eje o cerrado",
        "Largo total 16' 6\"; peso en seco 2,950 lb, lleno 6,100 lb",
        "Colores: rojo, negro, azul, verde o amarillo de seguridad",
      ],
      apps: ['Líneas de 2" a 12"', "Jornadas largas de destape", "Grasa y hielo en drenajes", "Hidrolavado con agua caliente"],
      incl: [
        ...INCL_ES,
        "Carrete portátil con 100 ft de manguera de 1/4\"",
        "Control remoto inalámbrico de hasta 300 ft",
        "Segundo carrete para lavado",
      ],
    },
    en: {
      name: "HotJet D Series Diesel Hot Water Jetter (Kubota)",
      summary: 'Hot or cold water jetter with a Tier 4 Kubota diesel: 12 GPM at 4,000 PSI for 2" to 12" lines.',
      description:
        "The D Series is the diesel HotJet: a 24.8 HP Tier 4 Kubota engine with a run-dry capable triplex pump rated 12 GPM at 4,000 PSI. Diesel goes further per gallon and handles long shifts, and the burner provides hot water for grease and ice.\n\n" +
        'It has a variable-speed reel with 300 ft of 3/8" hose, a reel with 100 ft of 3/4" supply hose, a hydrant fast fill, a NEMA 4 control panel and an extra-large radiator. It includes a portable 1/4" reel for laterals, a wireless remote and a second wash-down reel. Single axle and enclosed trailer versions are available.',
      specs: [
        "24.8 HP EPA Tier 4 Kubota diesel engine with extra-large radiator",
        "Run-dry capable triplex pump: 12 GPM at 4,000 PSI (±5%), triple belt driven",
        "Diesel burner for hot water",
        "330 or 660 gal tank; 600 gal option with 14,000 lb trailer",
        'Variable-speed reel with 300 ft of 3/8" hose (16,000 PSI burst); hydraulic reel optional',
        'Reel with 100 ft of 3/4" supply hose and hydrant fast fill',
        "NEMA 4 control panel, low-water shut-off and low-oil/high-temperature shutdown",
        "24 gal diesel tank",
        "5' × 12' tandem axle trailer (2 × 3,500 lb); also single axle or enclosed",
        "Overall length 16' 6\"; dry weight 2,950 lb, full load 6,100 lb",
        "Colors: red, black, blue, green or safety yellow",
      ],
      apps: ['2" to 12" lines', "Long drain cleaning shifts", "Grease and ice in drain lines", "Hot water pressure washing"],
      incl: [...INCL_EN, 'Portable reel with 100 ft of 1/4" hose', "Wireless remote up to 300 ft", "Second wash-down reel"],
    },
  }),
  ficha({
    slug: "jetter-agua-caliente-big-daddy-diesel-yanmar-20-gpm",
    sku: "HJDTA2040Y",
    category: "desasolve",
    fotos: 4,
    kpis: {
      pressure: { es: "4,000 PSI", en: "4,000 PSI" },
      flow: igual("20 GPM"),
      capacity: { es: "330 o 660 gal", en: "330 or 660 gal" },
      format: { es: "Remolque de uno o dos ejes", en: "Single or tandem axle trailer" },
    },
    es: {
      name: "Jetter de agua caliente Big Daddy a diésel Yanmar (20 GPM)",
      summary: 'Jetter de agua caliente de 20 GPM a 4,000 PSI con motor Yanmar turbo diésel de 59 HP, para líneas de hasta 24".',
      description:
        "El Big Daddy de agua caliente usa un motor Yanmar turbo diésel de 59 HP (fabricado para John Deere), Tier 4 y con certificación CARB para California, que rinde bien el combustible y tiene una red grande de talleres de servicio. La bomba UDOR serie Penta, que puede trabajar en seco, da 20 GPM a 4,000 PSI.\n\n" +
        "El quemador de 495,000 BTU tiene un serpentín de flujo cruzado que calienta rápido y evita que se acumule hollín. Trae carrete hidráulico de velocidad variable con 500 ft de manguera de 1/2\", control remoto, cajas de herramientas y sistema de lavado. Se arma en uno o dos ejes y también en remolque cerrado.",
      specs: [
        "Motor Yanmar turbo diésel de 59 HP, enfriado por agua; Tier 4 y certificación CARB",
        "Bomba UDOR serie Penta que puede trabajar en seco: 20 GPM a 4,000 PSI, movida por banda",
        "Quemador a diésel de 495,000 BTU con serpentín de flujo cruzado",
        "Carrete hidráulico de velocidad variable con 500 ft de manguera de 1/2\" (16,000 PSI de ruptura)",
        "Tanque de 330 o 660 gal de polietileno",
        "Tablero de control NEMA 4, corte por nivel bajo de agua y pulsación ajustable",
        "Control remoto inalámbrico, luz giratoria y caja grande para batería",
        "Remolque de 5' × 12' a 5' × 16' con capacidad de 10,000 lb (2 × 5,000 lb)",
        "Modelos: HJDTA2040Y (dos ejes) y HJDSA2040Y (un eje); opción de remolque cerrado",
        COLORES_ES,
      ],
      apps: ['Líneas de hasta 24"', "Municipios y contratistas", "Grasa y hielo en colectores", "Hidrolavado con agua caliente"],
      incl: [...INCL_ES, "Dos controles remotos inalámbricos"],
    },
    en: {
      name: "Big Daddy Hot Water Diesel Jetter, Yanmar (20 GPM)",
      summary: 'Hot water jetter delivering 20 GPM at 4,000 PSI with a 59 HP Yanmar turbo diesel, for lines up to 24".',
      description:
        "The hot water Big Daddy uses a 59 HP Yanmar turbo diesel (built for John Deere) that is Tier 4 and CARB compliant for California, fuel efficient and backed by a large service network. The run-dry capable UDOR Penta Series pump delivers 20 GPM at 4,000 PSI.\n\n" +
        'Its 495,000 BTU burner has a cross-flow coil for fast heat rise that helps prevent soot buildup. It comes with a variable-speed hydraulic reel holding 500 ft of 1/2" hose, a remote control, tool boxes and a wash-down system. Build it on a single or tandem axle, or in an enclosed trailer.',
      specs: [
        "59 HP water-cooled Yanmar turbo diesel; Tier 4 and CARB compliant",
        "Run-dry capable UDOR Penta Series pump: 20 GPM at 4,000 PSI, belt driven",
        "495,000 BTU diesel burner with cross-flow coil",
        'Variable-speed hydraulic reel with 500 ft of 1/2" hose (16,000 PSI burst)',
        "330 or 660 gal polyethylene tank",
        "NEMA 4 control panel, low-water shut-off and adjustable pulsation",
        "Wireless remote, rotary beacon and large battery box",
        "5' × 12' to 5' × 16' trailer rated 10,000 lb (2 × 5,000 lb)",
        "Models: HJDTA2040Y (tandem axle) and HJDSA2040Y (single axle); enclosed trailer option",
        COLORES_EN,
      ],
      apps: ['Lines up to 24"', "Municipalities and contractors", "Grease and ice in mains", "Hot water pressure washing"],
      incl: [...INCL_EN, "Two wireless remotes"],
    },
  }),
  ficha({
    slug: "jetter-big-daddy-ford-gasolina-20-40-gpm",
    sku: "HJ2GTA2040-F",
    category: "desasolve",
    fotos: 3,
    kpis: {
      pressure: { es: "Hasta 4,000 PSI", en: "Up to 4,000 PSI" },
      flow: igual("20–40 GPM"),
      capacity: { es: "330 o 600 gal", en: "330 or 600 gal" },
      format: { es: "Remolque de uno o dos ejes", en: "Single or tandem axle trailer" },
    },
    es: {
      name: "Jetter Big Daddy con motor Ford a gasolina (20 a 40 GPM)",
      summary: 'Jetter de agua fría o caliente con motor Ford industrial de 2.5 L: 20 GPM a 4,000 PSI, 30 GPM a 3,000 PSI o 40 GPM a 2,000 PSI para tuberías de 4" a 24".',
      description:
        "El Big Daddy Ford usa un motor industrial Ford MSG-425 de 2.5 litros y 4 cilindros con inyección electrónica, que da 84 HP intermitentes. Hay tres sistemas de agua: 20 GPM a 4,000 PSI, 30 GPM a 3,000 PSI o 40 GPM a 2,000 PSI, para elegir entre más presión o más caudal según las tuberías que limpies.\n\n" +
        "Se pide de agua fría (XtremeFlow, modelos XF2G) o de agua caliente o fría (HotJet, modelos HJ2G). Trae dos controles remotos, cajas de herramientas, función de lavado, sistema anticongelante, llenado rápido, apagado de seguridad y luz estroboscópica. Va en remolque de dos ejes de 10,000 lb con 330 galones; hay versión de un eje y opción de 600 galones con remolque de 14,000 lb.",
      specs: [
        "Motor Ford MSG-425 EFI de 2.5 L y 4 cilindros a gasolina: 84 HP intermitentes, 75 HP continuos",
        "Sistemas de agua: 20 GPM a 4,000 PSI, 30 GPM a 3,000 PSI o 40 GPM a 2,000 PSI",
        "Bomba UDOR serie Penta con émbolos de cerámica, movida por banda",
        "Agua fría o agua caliente con quemador a diésel",
        "Tanque de 330 gal; opción de 600 gal con remolque de 14,000 lb",
        "Dos controles remotos inalámbricos, apagado de seguridad y luz estroboscópica",
        "Función de lavado, sistema anticongelante y llenado rápido",
        "Opcional: segundo carrete hidráulico con 300 ft de manguera de 3/8\", juego de boquillas y Warthog",
        "Modelos de agua fría: XF2GSA2040-F, XF2GTA2040-F, XF2GTA3030-F y XF2GTA4020-F",
        "Modelos de agua caliente: HJ2GSA2040-F, HJ2GTA2040-F, HJ2GTA3030-F y HJ2GTA4020-F",
        REMOLQUE_ES,
      ],
      apps: ['Tuberías de 4" a 24"', "Colectores municipales", "Sedimento y arena", "Hidrolavado"],
      incl: [...INCL_ES, "Dos controles remotos inalámbricos"],
    },
    en: {
      name: "Big Daddy Ford Gas Jetter (20 to 40 GPM)",
      summary: 'Cold or hot/cold water jetter with a 2.5 L Ford industrial engine: 20 GPM at 4,000 PSI, 30 GPM at 3,000 PSI or 40 GPM at 2,000 PSI for 4" to 24" pipes.',
      description:
        "The Big Daddy Ford uses a 2.5 liter, 4-cylinder Ford MSG-425 industrial engine with electronic fuel injection, rated 84 HP intermittent. Choose from three water systems — 20 GPM at 4,000 PSI, 30 GPM at 3,000 PSI or 40 GPM at 2,000 PSI — to favor pressure or flow depending on the pipes you clean.\n\n" +
        "Order it cold water (XtremeFlow, XF2G models) or hot/cold water (HotJet, HJ2G models). It comes with two remote controls, tool boxes, a wash-down feature, an antifreeze system, fast fill, safety shut-off and a strobe light. It rides on a 10,000 lb tandem axle trailer with 330 gallons; a single axle version and a 600 gallon option on a 14,000 lb trailer are available.",
      specs: [
        "2.5 L, 4-cylinder Ford MSG-425 EFI gas engine: 84 HP intermittent, 75 HP continuous",
        "Water systems: 20 GPM at 4,000 PSI, 30 GPM at 3,000 PSI or 40 GPM at 2,000 PSI",
        "UDOR Penta Series pump with ceramic plungers, belt driven",
        "Cold water, or hot water with a diesel burner",
        "330 gal tank; 600 gal option with 14,000 lb trailer",
        "Two wireless remotes, safety shut-off and strobe light",
        "Wash-down feature, antifreeze system and fast fill",
        'Optional: second hydraulic reel with 300 ft of 3/8" hose, nozzle set and Warthog',
        "Cold water models: XF2GSA2040-F, XF2GTA2040-F, XF2GTA3030-F and XF2GTA4020-F",
        "Hot water models: HJ2GSA2040-F, HJ2GTA2040-F, HJ2GTA3030-F and HJ2GTA4020-F",
        REMOLQUE_EN,
      ],
      apps: ['4" to 24" pipes', "Municipal mains", "Sediment and sand", "Pressure washing"],
      incl: [...INCL_EN, "Two wireless remotes"],
    },
  }),
  ficha({
    slug: "jetter-agua-caliente-hotjet-remolque-cerrado",
    sku: "EJHW104000",
    category: "desasolve",
    fotos: 2,
    kpis: {
      pressure: { es: "Hasta 4,000 PSI", en: "Up to 4,000 PSI" },
      flow: igual("10 GPM"),
      capacity: { es: "330 gal", en: "330 gal" },
      format: { es: "Remolque cerrado de 16' × 5'", en: "16' × 5' enclosed trailer" },
    },
    es: {
      name: "Jetter de agua caliente HotJet en remolque cerrado",
      summary: "Jetter de agua caliente o fría dentro de un remolque cerrado y aislado de 16' × 5', para trabajar en clima frío y guardar el equipo protegido.",
      description:
        "Todo el equipo va dentro de un remolque cerrado, aislado y ventilado, así que el jetter queda protegido del frío, la lluvia y el robo. Es una buena opción para climas fríos y para empresas que quieren una unidad compacta con su imagen en las paredes del remolque.\n\n" +
        'Lleva motor Vanguard de 35 HP a gasolina (o versión a diésel), bomba General serie Emperor de 10 GPM, quemador a diésel, tanque de 330 galones, 300 ft de manguera de acero trenzado en carrete de 12 V con brazo guía de 120° y una línea de lavado de 100 ft con pistola. Trae tanque de jabón, sistema anticongelante y control remoto.',
      specs: [
        "Remolque cerrado de 16' × 5', aislado y ventilado",
        "Motor Vanguard de 35 HP a gasolina con arranque eléctrico (EJHW104000G) o versión a diésel (EJHW104000D)",
        "Bomba General serie Emperor TSF2021: hasta 10 GPM, con válvulas de pulsación",
        "Quemador a diésel con serpentín horizontal cédula 80",
        "Tanque de 330 gal; tanques de 12 gal de gasolina y 24 gal de diésel",
        "300 ft de manguera de acero trenzado (12,000 PSI de ruptura) en carrete de 12 V con brazo guía de 120°",
        "Carrete con 100 ft de manguera para llenar el tanque",
        "Línea de lavado de 100 ft con pistola de 36\" y 4 boquillas de acero inoxidable",
        "Tanque de jabón con inyección de químico y sistema anticongelante",
        "Control remoto, manómetros delantero y trasero y controles de acelerador atrás",
      ],
      apps: ['Líneas de 2" a 12"', "Trabajo en clima frío", "Restaurantes y propiedades comerciales", "Hidrolavado con agua caliente"],
      incl: ["Unidad armada según la configuración elegida", "Juego de boquillas de 3/8\" (Ram, Laser y Spinner)", "Manuales de seguridad y operación"],
    },
    en: {
      name: "HotJet Enclosed Trailer Hot Water Jetter",
      summary: "Hot or cold water jetter inside an insulated 16' × 5' enclosed trailer, for cold-weather work and secure storage.",
      description:
        "All the equipment rides inside an insulated, ventilated enclosed trailer, so the jetter stays protected from cold, rain and theft. It is a good choice for cold climates and for companies that want a compact unit with their branding on the trailer walls.\n\n" +
        "It carries a 35 HP Vanguard gas engine (or a diesel version), a 10 GPM General Emperor Series pump, a diesel burner, a 330 gallon tank, 300 ft of steel-braided hose on a 12V reel with a 120° guide arm, and a 100 ft wash-down line with gun. It has a soap tank, an antifreeze system and a remote control.",
      specs: [
        "16' × 5' enclosed trailer, insulated and ventilated",
        "35 HP Vanguard gas engine with electric start (EJHW104000G) or diesel version (EJHW104000D)",
        "General Emperor Series TSF2021 pump: up to 10 GPM, with pulsation valves",
        "Diesel burner with horizontal schedule 80 coil",
        "330 gal water tank; 12 gal gas and 24 gal diesel tanks",
        "300 ft of steel-braided hose (12,000 PSI burst) on a 12V reel with 120° guide arm",
        "Fill hose reel with 100 ft of hose",
        '100 ft wash-down line with 36" gun and 4 stainless nozzles',
        "Soap tank with chemical injection and antifreeze system",
        "Remote control, front and rear gauges and rear throttle controls",
      ],
      apps: ['2" to 12" lines', "Cold-weather work", "Restaurants and commercial properties", "Hot water pressure washing"],
      incl: ["Unit built to the selected configuration", '3/8" nozzle set (Ram, Laser and Spinner)', "Safety and operation manuals"],
    },
  }),

  // ——— Agua fría: serie XtremeFlow ———
  ficha({
    slug: "jetter-agua-fria-xtremeflow-ii-35hp",
    sku: "XF21040CW",
    category: "desasolve",
    fotos: 3,
    kpis: {
      pressure: { es: "4,000 PSI", en: "4,000 PSI" },
      flow: igual("10 GPM"),
      capacity: { es: "200 o 330 gal", en: "200 or 330 gal" },
      format: { es: "Remolque de uno o dos ejes", en: "Single or tandem axle trailer" },
    },
    es: {
      name: "Jetter de agua fría XtremeFlow II en remolque (35 HP)",
      summary: 'Jetter de agua fría con motor Vanguard de 35 HP y carrete hidráulico: 10 GPM a 4,000 PSI para líneas de 2" a 12".',
      description:
        "El XtremeFlow II es el jetter de agua fría de HotJet para plomeros y empresas de destape: fácil de operar, con buen precio y potencia para las obstrucciones difíciles. Con el carrete de laterales limpia drenajes chicos y con la manguera principal llega a líneas de 12\".\n\n" +
        "Lleva motor Vanguard de 35 HP, bomba triplex Giant de 10 GPM a 4,000 PSI movida por tres bandas, carrete hidráulico de velocidad variable con brazo guía de rodillos y 300 ft de manguera de 3/8\" (o 300 ft de 1/2\" o 500 ft de 3/8\"). Trae segundo carrete de lavado con pistola, carrete de suministro de 100 ft y dos controles remotos. Se puede pasar a agua caliente.",
      specs: [
        "Motor Vanguard de 35 HP (V-twin BIG BLOCK)",
        "Bomba triplex que puede trabajar en seco: 10 GPM a 4,000 PSI (±5 %), movida por tres bandas en V",
        "Carrete hidráulico de velocidad variable con 300 ft de 3/8\", 300 ft de 1/2\" o 500 ft de 3/8\" (16,000 PSI de ruptura)",
        "Carrete de suministro con 100 ft de manguera de 3/4\" y llenado rápido para hidrante",
        "Segundo carrete de lavado con 100 ft de manguera y pistola",
        "Tanque de 200 o 330 gal; opción de 600 gal con remolque de 14,000 lb",
        "Protector de bomba, inyección de detergente y sistema anticongelante",
        "Dos controles remotos inalámbricos de hasta 300 ft",
        "Remolque de dos ejes de 5' × 12' (2 × 3,500 lb); también de un eje",
        "Largo total 16' 6\"; peso en seco 2,950 lb, lleno 6,100 lb",
        COLORES_ES,
      ],
      apps: ['Líneas de 2" a 12"', "Laterales residenciales y comerciales", "Raíces y obstrucciones", "Plomeros y empresas de destape"],
      incl: [...INCL_ES, "Carrete portátil con 100 ft de manguera de 1/4\"", "Boquilla Warthog WT-3/8", "Dos cajas de herramientas laterales con llave"],
    },
    en: {
      name: "XtremeFlow II Cold Water Trailer Jetter (35 HP)",
      summary: 'Cold water jetter with a 35 HP Vanguard engine and hydraulic reel: 10 GPM at 4,000 PSI for 2" to 12" lines.',
      description:
        'The XtremeFlow II is HotJet’s cold water jetter for plumbers and rooter companies: easy to run, well priced and strong enough for tough blockages. The lateral reel handles small drains and the main hose reaches 12" lines.\n\n' +
        'It has a 35 HP Vanguard engine, a Giant triplex pump rated 10 GPM at 4,000 PSI on a triple belt drive, and a variable-speed hydraulic reel with roller guide arm and 300 ft of 3/8" hose (or 300 ft of 1/2" or 500 ft of 3/8"). It includes a second wash-down reel with gun, a 100 ft supply reel and two remote controls. It can be upgraded to hot water.',
      specs: [
        "35 HP Vanguard engine (BIG BLOCK V-twin)",
        "Run-dry capable triplex pump: 10 GPM at 4,000 PSI (±5%), triple V-belt driven",
        'Variable-speed hydraulic reel with 300 ft of 3/8", 300 ft of 1/2" or 500 ft of 3/8" (16,000 PSI burst)',
        'Supply reel with 100 ft of 3/4" hose and hydrant fast fill',
        "Second wash-down reel with 100 ft of hose and gun",
        "200 or 330 gal tank; 600 gal option with 14,000 lb trailer",
        "Pump saver, detergent injection and antifreeze system",
        "Two wireless remotes up to 300 ft",
        "5' × 12' tandem axle trailer (2 × 3,500 lb); also single axle",
        "Overall length 16' 6\"; dry weight 2,950 lb, full load 6,100 lb",
        COLORES_EN,
      ],
      apps: ['2" to 12" lines', "Residential and commercial laterals", "Roots and blockages", "Plumbers and rooter companies"],
      incl: [...INCL_EN, 'Portable reel with 100 ft of 1/4" hose', "Warthog WT-3/8 nozzle", "Two lockable side tool boxes"],
    },
  }),
  ficha({
    slug: "jetter-agua-fria-xtremeflow-ii-40hp-inyeccion",
    sku: "XF21240CW",
    category: "desasolve",
    fotos: 3,
    kpis: {
      pressure: { es: "4,000 PSI", en: "4,000 PSI" },
      flow: igual("12 GPM"),
      capacity: { es: "200 o 330 gal", en: "200 or 330 gal" },
      format: { es: "Remolque de uno o dos ejes", en: "Single or tandem axle trailer" },
    },
    es: {
      name: "Jetter de agua fría XtremeFlow II de alto rendimiento (40 HP con inyección)",
      summary: 'XtremeFlow II con motor Vanguard de 40 HP con inyección electrónica: 12 GPM a 4,000 PSI para líneas de hasta 12".',
      description:
        "Es la versión de más caudal del XtremeFlow II. El motor Vanguard Magnum de 40 HP con inyección electrónica y acelerador electrónico mantiene la potencia pareja y gasta menos combustible, y la bomba híbrida da 12 GPM a 4,000 PSI.\n\n" +
        "Trae el mismo equipo del XtremeFlow II: carrete hidráulico de velocidad variable con brazo guía de rodillos, carrete de suministro, segundo carrete de lavado con pistola, dos controles remotos, carrete portátil de 1/4\" y boquilla Warthog. Se arma en uno o dos ejes con tanque de 200 o 330 galones.",
      specs: [
        "Motor Vanguard Magnum de 40 HP con inyección electrónica (EFI) y acelerador electrónico",
        "Bomba híbrida: 12 GPM a 4,000 PSI (±5 %), movida por tres bandas en V",
        "Carrete hidráulico de velocidad variable con 300 ft de 3/8\", 300 ft de 1/2\" o 500 ft de 3/8\"",
        "Carrete de suministro con 100 ft de 3/4\" y segundo carrete de lavado con pistola",
        "Tanque de 200 o 330 gal; opción de 600 gal con remolque de 14,000 lb",
        "Válvulas de alivio dobles, protector de bomba, inyección de detergente y anticongelante",
        "Dos controles remotos inalámbricos de hasta 300 ft",
        "Modelos: XF21240CW-SA-200GL, XF21240CW-SA-330GL, XF21240CW-TA-200GL y XF21240CW-TA-330GL",
        "En California requiere motor certificado CARB o conversión a gas LP",
        REMOLQUE_ES,
      ],
      apps: ['Líneas de 2" a 12"', "Laterales y colectores chicos", "Raíces y obstrucciones", "Plomeros y empresas de destape"],
      incl: [...INCL_ES, "Carrete portátil con 100 ft de manguera de 1/4\"", "Boquilla Warthog WT-3/8", "Dos cajas de herramientas laterales con llave"],
    },
    en: {
      name: "XtremeFlow II High Output Cold Water Jetter (40 HP Fuel Injected)",
      summary: 'XtremeFlow II with a 40 HP fuel-injected Vanguard engine: 12 GPM at 4,000 PSI for lines up to 12".',
      description:
        "This is the highest-flow XtremeFlow II. The 40 HP Vanguard Magnum engine with electronic fuel injection and electronic throttle keeps power steady and uses less fuel, and the hybrid pump delivers 12 GPM at 4,000 PSI.\n\n" +
        'It carries the same equipment as the XtremeFlow II: a variable-speed hydraulic reel with roller guide arm, a supply reel, a second wash-down reel with gun, two remotes, a portable 1/4" reel and a Warthog nozzle. Build it on a single or tandem axle with a 200 or 330 gallon tank.',
      specs: [
        "40 HP Vanguard Magnum engine with electronic fuel injection (EFI) and electronic throttle",
        "Hybrid pump: 12 GPM at 4,000 PSI (±5%), triple V-belt driven",
        'Variable-speed hydraulic reel with 300 ft of 3/8", 300 ft of 1/2" or 500 ft of 3/8"',
        'Supply reel with 100 ft of 3/4" and second wash-down reel with gun',
        "200 or 330 gal tank; 600 gal option with 14,000 lb trailer",
        "Dual relief valves, pump saver, detergent injection and antifreeze",
        "Two wireless remotes up to 300 ft",
        "Models: XF21240CW-SA-200GL, XF21240CW-SA-330GL, XF21240CW-TA-200GL and XF21240CW-TA-330GL",
        "In California it requires a CARB-certified engine or an LP gas conversion",
        REMOLQUE_EN,
      ],
      apps: ['2" to 12" lines', "Laterals and small mains", "Roots and blockages", "Plumbers and rooter companies"],
      incl: [...INCL_EN, 'Portable reel with 100 ft of 1/4" hose', "Warthog WT-3/8 nozzle", "Two lockable side tool boxes"],
    },
  }),
  ficha({
    slug: "jetter-agua-fria-xtremeflow-iii-doble-motor",
    sku: "XF3TA1840CW",
    category: "desasolve",
    fotos: 3,
    kpis: {
      pressure: { es: "4,000 PSI", en: "4,000 PSI" },
      flow: igual("18 GPM"),
      capacity: { es: "330 gal", en: "330 gal" },
      format: { es: "Remolque de dos ejes", en: "Tandem axle trailer" },
    },
    es: {
      name: "Jetter de agua fría XtremeFlow III de doble motor (70 HP)",
      summary: 'Dos motores Vanguard de 35 HP y tres carretes: 18 GPM a 4,000 PSI para drenajes de 2" a 24".',
      description:
        "El XtremeFlow III junta dos plantas de poder de 35 HP (70 HP) para dar 18 GPM a 4,000 PSI. Puede trabajar con cuatro medidas de manguera (1/2\", 3/8\", 1/4\" y 1/8\"), así que limpia desde drenajes laterales chicos hasta drenajes pluviales de 24\" con el segundo carrete trasero y el paquete para laterales.\n\n" +
        'Trae tres carretes: uno grande de velocidad variable con 500 ft de manguera de 1/2", uno mediano con 300 ft de 3/8" (los dos con brazo guía de 120°) y uno manual con 100 ft de acero trenzado para lavado o para el sistema de laterales. Va en remolque de dos ejes de 5\' × 16\' con capacidad de 10,000 lb. Se puede pedir con agua caliente.',
      specs: [
        "Dos motores Vanguard de 35 HP (70 HP); versión California de 2 × 25 HP con certificación CARB",
        "Dos bombas General serie Emperor TSF: 18 GPM a 4,000 PSI (18 GPM a 3,850 PSI en la versión California)",
        "Carrete grande de velocidad variable con 500 ft de manguera de 1/2\" (16,000 PSI de ruptura)",
        "Carrete mediano con 300 ft de manguera de 3/8\" (12,000 PSI de ruptura); ambos con brazo guía de 120°",
        "Carrete manual con 100 ft de manguera de 3/8\" de acero trenzado para lavado o laterales",
        "Tanque de 330 gal; opción de 660 gal con remolque de 14,000 lb",
        "Remolque de dos ejes de 5' × 16' (2 × 5,000 lb) con frenos en ambos ejes",
        "Largo total 18' 6\"; peso en seco 3,680 lb, lleno 7,260 lb",
        "Opcional: control remoto, carrete portátil de 1/4\", toma de 12 V para cámara y agua caliente",
        "Colores: rojo, negro, azul o amarillo de seguridad",
      ],
      apps: ['Drenajes de 2" a 24"', "Drenajes pluviales", "Laterales y colectores", "Municipios y contratistas"],
      incl: [...INCL_ES, "Boquillas de lavado"],
    },
    en: {
      name: "XtremeFlow III Dual Engine Cold Water Jetter (70 HP)",
      summary: 'Two 35 HP Vanguard engines and three reels: 18 GPM at 4,000 PSI for 2" to 24" drains.',
      description:
        'The XtremeFlow III combines two 35 HP power plants (70 HP) to deliver 18 GPM at 4,000 PSI. It can run four hose sizes (1/2", 3/8", 1/4" and 1/8"), so it cleans everything from small lateral drains to 24" storm drains with the second rear reel and lateral package.\n\n' +
        "It has three reels: a large variable-speed reel with 500 ft of 1/2\" hose, a mid-size reel with 300 ft of 3/8\" (both with 120° guide arms) and a manual reel with 100 ft of steel-braided hose for washing or running the lateral system. It rides on a 10,000 lb 5' × 16' tandem axle trailer. It can be ordered with hot water.",
      specs: [
        "Two 35 HP Vanguard engines (70 HP); 2 × 25 HP California version with CARB certification",
        "Two General Emperor Series TSF pumps: 18 GPM at 4,000 PSI (18 GPM at 3,850 PSI on the California version)",
        'Large variable-speed reel with 500 ft of 1/2" hose (16,000 PSI burst)',
        'Mid-size reel with 300 ft of 3/8" hose (12,000 PSI burst); both with 120° guide arms',
        'Manual reel with 100 ft of 3/8" steel-braided hose for washing or laterals',
        "330 gal tank; 660 gal option with 14,000 lb trailer",
        "5' × 16' tandem axle trailer (2 × 5,000 lb) with dual axle brakes",
        "Overall length 18' 6\"; dry weight 3,680 lb, full load 7,260 lb",
        'Optional: remote control, portable 1/4" reel, 12V camera outlet and hot water',
        "Colors: red, black, blue or safety yellow",
      ],
      apps: ['2" to 24" drains', "Storm drains", "Laterals and mains", "Municipalities and contractors"],
      incl: [...INCL_EN, "Wash-down nozzles"],
    },
  }),
  ficha({
    slug: "jetter-agua-fria-xtremeflow-serie-d-diesel",
    sku: "XFDTA1040KK",
    category: "desasolve",
    fotos: 3,
    kpis: {
      pressure: { es: "4,000 PSI", en: "4,000 PSI" },
      flow: igual("12 GPM"),
      capacity: { es: "330 o 660 gal", en: "330 or 660 gal" },
      format: { es: "Remolque de dos ejes", en: "Tandem axle trailer" },
    },
    es: {
      name: "Jetter de agua fría XtremeFlow serie D a diésel (Kubota)",
      summary: 'Jetter de agua fría con motor Kubota a diésel Tier 4: 12 GPM a 4,000 PSI para líneas de 2" a 12".',
      description:
        "La serie D de agua fría combina el motor Kubota a diésel de 24.8 HP, Tier 4, con una bomba triplex que puede trabajar en seco, de 12 GPM a 4,000 PSI. Está hecha para el trabajo diario: mantenimiento fácil, construcción reforzada y carretes listos para laterales y colectores chicos.\n\n" +
        "Trae carrete de velocidad variable con 300 ft de manguera de 3/8\", carrete de suministro de 100 ft con llenado rápido para hidrante, tablero NEMA 4, carrete portátil de 1/4\", control remoto inalámbrico y segundo carrete de lavado. Con la función de hidrolavado se vuelve un equipo completo.",
      specs: [
        "Motor Kubota a diésel de 24.8 HP, EPA Tier 4, con radiador extra grande",
        "Bomba triplex que puede trabajar en seco: 12 GPM a 4,000 PSI (±5 %)",
        "Carrete de velocidad variable con 300 ft de manguera de 3/8\" (16,000 PSI de ruptura); hidráulico como opción",
        "Carrete con 100 ft de manguera de suministro de 3/4\" y llenado rápido para hidrante",
        "Tanque de 330 o 660 gal; opción de 600 gal con remolque de 14,000 lb",
        "Tablero NEMA 4, corte por nivel bajo de agua y apagado por aceite o temperatura",
        "Tanque de diésel de 24 gal",
        "Remolque de dos ejes de 5' × 12' (2 × 3,500 lb)",
        "Largo total 16' 6\"; peso en seco 2,950 lb, lleno 6,100 lb",
        "Colores: rojo, negro, azul, verde o amarillo de seguridad",
      ],
      apps: ['Líneas de 2" a 12"', "Laterales y colectores chicos", "Hidrolavado", "Jornadas largas de destape"],
      incl: [...INCL_ES, "Carrete portátil con 100 ft de manguera de 1/4\"", "Control remoto inalámbrico de hasta 300 ft", "Segundo carrete para lavado"],
    },
    en: {
      name: "XtremeFlow D Series Diesel Cold Water Jetter (Kubota)",
      summary: 'Cold water jetter with a Tier 4 Kubota diesel: 12 GPM at 4,000 PSI for 2" to 12" lines.',
      description:
        "The cold water D Series pairs a 24.8 HP Tier 4 Kubota diesel with a run-dry capable triplex pump rated 12 GPM at 4,000 PSI. It is built for daily work: easy service, heavy-duty construction and reels ready for laterals and small mains.\n\n" +
        'It has a variable-speed reel with 300 ft of 3/8" hose, a 100 ft supply reel with hydrant fast fill, a NEMA 4 panel, a portable 1/4" reel, a wireless remote and a second wash-down reel. Its pressure washing capability makes it a complete package.',
      specs: [
        "24.8 HP EPA Tier 4 Kubota diesel engine with extra-large radiator",
        "Run-dry capable triplex pump: 12 GPM at 4,000 PSI (±5%)",
        'Variable-speed reel with 300 ft of 3/8" hose (16,000 PSI burst); hydraulic optional',
        'Reel with 100 ft of 3/4" supply hose and hydrant fast fill',
        "330 or 660 gal tank; 600 gal option with 14,000 lb trailer",
        "NEMA 4 panel, low-water shut-off and low-oil/high-temperature shutdown",
        "24 gal diesel tank",
        "5' × 12' tandem axle trailer (2 × 3,500 lb)",
        "Overall length 16' 6\"; dry weight 2,950 lb, full load 6,100 lb",
        "Colors: red, black, blue, green or safety yellow",
      ],
      apps: ['2" to 12" lines', "Laterals and small mains", "Pressure washing", "Long drain cleaning shifts"],
      incl: [...INCL_EN, 'Portable reel with 100 ft of 1/4" hose', "Wireless remote up to 300 ft", "Second wash-down reel"],
    },
  }),
  ficha({
    slug: "jetter-agua-fria-big-daddy-diesel-yanmar-20-gpm",
    sku: "XFDTA2040Y",
    category: "desasolve",
    fotos: 3,
    kpis: {
      pressure: { es: "4,000 PSI", en: "4,000 PSI" },
      flow: igual("20 GPM"),
      capacity: { es: "330 a 660 gal", en: "330 to 660 gal" },
      format: { es: "Remolque de uno o dos ejes", en: "Single or tandem axle trailer" },
    },
    es: {
      name: "Jetter de agua fría Big Daddy a diésel Yanmar (20 GPM)",
      summary: 'Jetter de agua fría de 20 GPM a 4,000 PSI con motor Yanmar turbo diésel de 59 HP, para tuberías de 4" a 24".',
      description:
        "El Big Daddy de agua fría lleva el motor Yanmar turbo diésel de 59 HP (fabricado para John Deere), Tier 4 Final y con certificación CARB, y la bomba UDOR serie Penta de 20 GPM a 4,000 PSI, totalmente ajustable. Está pensado para limpiar tuberías de 4\" a 24\" con un equipo fácil de dar mantenimiento.\n\n" +
        "Incluye dos controles remotos, cajas de herramientas, función de lavado, anticongelante, llenado rápido, apagado de seguridad, luz estroboscópica y kits de boquillas de 1/2\" con Warthog WS-1/2. Hay versión de un eje y opciones de tanque de 600 o 660 galones con remolque de 14,000 lb, segundo carrete hidráulico de 3/8\" y carrete giratorio.",
      specs: [
        "Motor Yanmar turbo diésel de 59 HP, enfriado por agua; Tier 4 Final y certificación CARB",
        "Bomba UDOR serie Penta: 20 GPM a 4,000 PSI, totalmente ajustable",
        "Carrete hidráulico con 500 ft de manguera de 1/2\"",
        "Tanque de 330 gal; opción de 600 o 660 gal con remolque de 14,000 lb",
        "Dos controles remotos inalámbricos, apagado de seguridad y luz estroboscópica",
        "Función de lavado, sistema anticongelante y llenado rápido",
        "Opcional: segundo carrete hidráulico con 300 ft de 3/8\", carrete giratorio y gato hidráulico",
        "Modelos: XFDSA2040Y (un eje), XFDTA2040Y-330, XFDTA2040Y-600 y XFDTA2040Y-660 (dos ejes)",
        "También disponible con agua caliente (Big Daddy de agua caliente)",
        REMOLQUE_ES,
      ],
      apps: ['Tuberías de 4" a 24"', "Colectores municipales", "Sedimento, grasa y raíces", "Hidrolavado"],
      incl: [...INCL_ES, "Kit de boquillas de 1/2\" con Warthog WS-1/2", "Dos controles remotos inalámbricos", "Guantes y equipo de seguridad"],
    },
    en: {
      name: "Big Daddy Cold Water Diesel Jetter, Yanmar (20 GPM)",
      summary: 'Cold water jetter delivering 20 GPM at 4,000 PSI with a 59 HP Yanmar turbo diesel, for 4" to 24" pipes.',
      description:
        'The cold water Big Daddy has a 59 HP Yanmar turbo diesel (built for John Deere), Tier 4 Final and CARB compliant, and a fully adjustable UDOR Penta Series pump rated 20 GPM at 4,000 PSI. It is designed to clean 4" to 24" pipes with equipment that is easy to service.\n\n' +
        'It includes two remotes, tool boxes, a wash-down feature, antifreeze, fast fill, safety shut-off, a strobe light and 1/2" nozzle kits with a Warthog WS-1/2. A single axle version is available, along with 600 or 660 gallon tank options on a 14,000 lb trailer, a second 3/8" hydraulic reel and a swivel reel.',
      specs: [
        "59 HP water-cooled Yanmar turbo diesel; Tier 4 Final and CARB compliant",
        "UDOR Penta Series pump: 20 GPM at 4,000 PSI, fully adjustable",
        'Hydraulic reel with 500 ft of 1/2" hose',
        "330 gal tank; 600 or 660 gal option with 14,000 lb trailer",
        "Two wireless remotes, safety shut-off and strobe light",
        "Wash-down feature, antifreeze system and fast fill",
        'Optional: second hydraulic reel with 300 ft of 3/8", swivel reel and hydraulic jack',
        "Models: XFDSA2040Y (single axle), XFDTA2040Y-330, XFDTA2040Y-600 and XFDTA2040Y-660 (tandem axle)",
        "Also available with hot water (Big Daddy hot water)",
        REMOLQUE_EN,
      ],
      apps: ['4" to 24" pipes', "Municipal mains", "Sediment, grease and roots", "Pressure washing"],
      incl: [...INCL_EN, '1/2" nozzle kit with Warthog WS-1/2', "Two wireless remotes", "Gloves and safety gear"],
    },
  }),
  ficha({
    slug: "jetter-big-daddy-3030-diesel-yanmar-72hp",
    sku: "XFDTA3030Y",
    category: "desasolve",
    fotos: 2,
    kpis: {
      pressure: { es: "3,000 PSI", en: "3,000 PSI" },
      flow: igual("30 GPM"),
      capacity: { es: "330 o 600 gal", en: "330 or 600 gal" },
      format: { es: "Remolque de dos ejes", en: "Tandem axle trailer" },
    },
    es: {
      name: "Jetter Big Daddy 3030 para alcantarillas y drenaje pluvial (Yanmar 72 HP)",
      summary: 'Jetter de 30 GPM a 3,000 PSI con motor Yanmar turbo diésel de 72 HP, para tuberías de 4" a 36", alcantarillas y drenaje pluvial.',
      description:
        "El 3030 está hecho para mover mucha agua: 30 GPM a 3,000 PSI, con los que arrastra sedimento y basura en alcantarillas, drenajes pluviales y colectores grandes de 4\" a 36\". Lo mueve un motor Yanmar turbo diésel de 72 HP, enfriado por agua, Tier 4 Final y EU Stage V, con filtro de partículas que se regenera solo, sin paros.\n\n" +
        "La bomba UDOR serie VXX tiene cárter de aluminio anodizado y múltiple niquelado. Trae cajas de herramientas, función de lavado, anticongelante, llenado rápido, apagado de seguridad y luz estroboscópica; el modelo completo incluye control remoto. Se pide de agua fría o caliente, con 330 galones o con dos tanques que suman 600 o 660 galones.",
      specs: [
        "Motor Yanmar turbo diésel de 72 HP, enfriado por agua; Tier 4 Final y EU Stage V",
        "Filtro de partículas (DPF) con regeneración automática",
        "Bomba UDOR serie VXX: 30 GPM a 3,000 PSI",
        "Tanque de 330 gal; opción de dos tanques de 300 gal (600) o de 330 gal (660)",
        "Remolque de dos ejes de 10,000 lb; opción de 14,000 lb",
        "Función de lavado, sistema anticongelante, llenado rápido y apagado de seguridad",
        "Control remoto (modelo completo) y luz estroboscópica",
        "Opcional: segundo carrete, carrete giratorio y gato hidráulico de 7,000 o 10,000 lb",
        "Modelos: XFDTA3030Y (agua fría) y HJDTA3030Y (agua caliente)",
        REMOLQUE_ES,
      ],
      apps: ['Tuberías de 4" a 36"', "Alcantarillas y drenaje pluvial", "Colectores grandes con sedimento", "Municipios y contratistas"],
      incl: INCL_ES,
    },
    en: {
      name: "Big Daddy 3030 Culvert & Storm Drain Jetter (72 HP Yanmar)",
      summary: 'Jetter delivering 30 GPM at 3,000 PSI with a 72 HP Yanmar turbo diesel, for 4" to 36" pipes, culverts and storm drains.',
      description:
        'The 3030 is built to move a lot of water: 30 GPM at 3,000 PSI to flush sediment and debris out of culverts, storm drains and large 4" to 36" mains. It is powered by a 72 HP water-cooled Yanmar turbo diesel, Tier 4 Final and EU Stage V, with a self-regenerating particulate filter and no downtime.\n\n' +
        "The UDOR VXX Series pump has an anodized aluminum crankcase and nickel-plated manifold. It comes with tool boxes, a wash-down feature, antifreeze, fast fill, safety shut-off and a strobe light; the loaded model includes a remote control. Order it cold or hot water, with 330 gallons or twin tanks totaling 600 or 660 gallons.",
      specs: [
        "72 HP water-cooled Yanmar turbo diesel; Tier 4 Final and EU Stage V",
        "Diesel particulate filter (DPF) with automatic regeneration",
        "UDOR VXX Series pump: 30 GPM at 3,000 PSI",
        "330 gal tank; twin 300 gal (600) or 330 gal (660) tank options",
        "10,000 lb tandem axle trailer; 14,000 lb option",
        "Wash-down feature, antifreeze system, fast fill and safety shut-off",
        "Remote control (loaded model) and strobe light",
        "Optional: second reel, swivel reel and 7,000 or 10,000 lb hydraulic jack",
        "Models: XFDTA3030Y (cold water) and HJDTA3030Y (hot water)",
        REMOLQUE_EN,
      ],
      apps: ['4" to 36" pipes', "Culverts and storm drains", "Large mains with sediment", "Municipalities and contractors"],
      incl: INCL_EN,
    },
  }),
  ficha({
    slug: "jetter-big-daddy-4020-diesel-yanmar-600-galones",
    sku: "XFDTA4020Y",
    category: "desasolve",
    fotos: 4,
    kpis: {
      pressure: { es: "2,000 PSI", en: "2,000 PSI" },
      flow: igual("40 GPM"),
      capacity: { es: "600 o 660 gal", en: "600 or 660 gal" },
      format: { es: "Remolque de dos ejes de 14,000 lb", en: "14,000 lb tandem axle trailer" },
    },
    es: {
      name: "Jetter Big Daddy 4020 de 600 galones (Yanmar 72 HP, 40 GPM)",
      summary: 'Jetter de 40 GPM a 2,000 PSI con 600 galones de agua y motor Yanmar turbo diésel de 72 HP, para alcantarillas y tuberías de 4" a 36".',
      description:
        "El 4020 es el jetter de remolque de más caudal de HotJet: 40 GPM a 2,000 PSI para arrastrar arena, lodo y basura en alcantarillas, drenajes pluviales y colectores de hasta 36\". Lleva dos tanques que suman 600 galones (verticales) o 660 galones (horizontales) sobre un remolque de dos ejes de 14,000 lb.\n\n" +
        "Lo mueve un motor Yanmar turbo diésel de 72 HP, Tier 4 Final y EU Stage V, con filtro de partículas que se regenera solo. La bomba UDOR serie VX tiene émbolos de cerámica, múltiple de latón y rodamientos de rodillos cónicos. Se pide de agua fría o caliente.",
      specs: [
        "Motor Yanmar turbo diésel de 72 HP, enfriado por agua; Tier 4 Final y EU Stage V",
        "Bomba UDOR serie VX con émbolos de cerámica: 40 GPM a 2,000 PSI",
        "Dos tanques de 300 gal (600 gal, verticales) o de 330 gal (660 gal, horizontales)",
        "Remolque de dos ejes de 14,000 lb",
        "Función de lavado, sistema anticongelante, llenado rápido y apagado de seguridad",
        "Control remoto (modelo completo), cajas de herramientas y luz estroboscópica",
        "Opcional: carrete giratorio y gato hidráulico de 7,000 o 10,000 lb",
        "Modelos de agua fría: XFDTA4020Y-L-600 y XFDTA4020Y-L-660",
        "Modelos de agua caliente: HJDTA4020Y-L-600 y HJDTA4020Y-L-660",
        REMOLQUE_ES,
      ],
      apps: ['Tuberías de 4" a 36"', "Alcantarillas y drenaje pluvial", "Arena, lodo y basura", "Municipios y contratistas"],
      incl: INCL_ES,
    },
    en: {
      name: "Big Daddy 4020 600 Gallon Jetter (72 HP Yanmar, 40 GPM)",
      summary: 'Jetter delivering 40 GPM at 2,000 PSI with 600 gallons of water and a 72 HP Yanmar turbo diesel, for culverts and 4" to 36" pipes.',
      description:
        'The 4020 is HotJet’s highest-flow trailer jetter: 40 GPM at 2,000 PSI to flush sand, mud and debris from culverts, storm drains and mains up to 36". It carries twin tanks totaling 600 gallons (vertical) or 660 gallons (horizontal) on a 14,000 lb tandem axle trailer.\n\n' +
        "It is powered by a 72 HP Yanmar turbo diesel, Tier 4 Final and EU Stage V, with a self-regenerating particulate filter. The UDOR VX Series pump has ceramic plungers, a brass manifold and tapered roller bearings. Order it cold or hot water.",
      specs: [
        "72 HP water-cooled Yanmar turbo diesel; Tier 4 Final and EU Stage V",
        "UDOR VX Series pump with ceramic plungers: 40 GPM at 2,000 PSI",
        "Twin 300 gal tanks (600 gal, vertical) or 330 gal tanks (660 gal, horizontal)",
        "14,000 lb tandem axle trailer",
        "Wash-down feature, antifreeze system, fast fill and safety shut-off",
        "Remote control (loaded model), tool boxes and strobe light",
        "Optional: swivel reel and 7,000 or 10,000 lb hydraulic jack",
        "Cold water models: XFDTA4020Y-L-600 and XFDTA4020Y-L-660",
        "Hot water models: HJDTA4020Y-L-600 and HJDTA4020Y-L-660",
        REMOLQUE_EN,
      ],
      apps: ['4" to 36" pipes', "Culverts and storm drains", "Sand, mud and debris", "Municipalities and contractors"],
      incl: INCL_EN,
    },
  }),

  // ——— Jetters portátiles ———
  ficha({
    slug: "jetter-de-carrito-hotjet-gasolina",
    sku: "GCJ8-3000",
    category: "desasolve",
    fotos: 2,
    kpis: {
      pressure: { es: "3,000 PSI", en: "3,000 PSI" },
      flow: igual("8 GPM"),
      capacity: { es: "20 gal", en: "20 gal" },
      format: { es: "Carrito portátil", en: "Portable cart" },
    },
    es: {
      name: "Jetter de carrito HotJet a gasolina (23 HP)",
      summary: "Jetter portátil de 8 GPM a 3,000 PSI con motor Vanguard de 23 HP, para restaurantes, tiendas y centros comerciales.",
      description:
        "El jetter de carrito lleva la potencia de un jetter de remolque a lugares donde no entra un remolque: restaurantes, tiendas de conveniencia, plazas comerciales, supermercados y hospitales. Tiene motor Vanguard de 23 HP y bomba triplex de 8 GPM a 3,000 PSI, con un depósito de 20 galones que lo deja trabajar más tiempo sin rellenar.\n\n" +
        "El carrete de acero tiene 200 ft de manguera de 1/2\" o 3/8\" (le caben 250 ft de 3/8\"), freno de manguera y seguro. Trae válvula de pulsación, válvula de encendido y apagado fácil, presión ajustable, cuatro llantas neumáticas con freno y juego completo de boquillas.",
      specs: [
        "Motor Vanguard de 23 HP",
        "Bomba triplex: 8 GPM a 3,000 PSI, con 5 años de garantía de la bomba",
        "Depósito de agua de 20 gal",
        "Carrete de acero con 200 ft de manguera de 1/2\" o 3/8\" (capacidad de 250 ft de 3/8\"), seguro y freno",
        "Unión giratoria de 5,000 PSI y portaboquilla",
        "Válvula de pulsación, válvula de encendido y apagado y presión ajustable",
        "Válvula térmica que protege la bomba, válvula antirretorno y filtro de entrada",
        "Bastidor reforzado con punto de levante, 4 llantas neumáticas y freno de rueda",
        "Opcional: control remoto, carrete eléctrico y boquilla Warthog",
      ],
      apps: ['Líneas de 2" a 12"', "Restaurantes y comida rápida", "Tiendas, plazas y supermercados", "Hospitales"],
      incl: ["Jetter de carrito armado", "Juego completo de boquillas para drenaje"],
    },
    en: {
      name: "HotJet Gas Cart Jetter (23 HP)",
      summary: "Portable 8 GPM, 3,000 PSI jetter with a 23 HP Vanguard engine, for restaurants, stores and strip malls.",
      description:
        "The cart jetter brings trailer-jetter power to places a trailer can’t go: restaurants, convenience stores, strip malls, grocery stores and hospitals. It has a 23 HP Vanguard engine and a triplex pump rated 8 GPM at 3,000 PSI, with a 20 gallon reservoir that keeps it running longer between refills.\n\n" +
        'The steel reel holds 200 ft of 1/2" or 3/8" hose (250 ft of 3/8" capacity) with a hose brake and reel lock. It has a pulsation valve, easy on/off valve, adjustable pressure, four pneumatic tires with wheel brake and a complete nozzle set.',
      specs: [
        "23 HP Vanguard engine",
        "Triplex pump: 8 GPM at 3,000 PSI, with 5-year pump warranty",
        "20 gal water reservoir",
        'Steel reel with 200 ft of 1/2" or 3/8" hose (250 ft of 3/8" capacity), lock and drag brake',
        "5,000 PSI swivel and nozzle holder",
        "Pulsation valve, on/off valve and adjustable pressure",
        "Thermal relief valve to protect the pump, back-flow check valve and inlet filter",
        "Heavy-duty frame with lift point, 4 pneumatic tires and wheel brake",
        "Optional: remote control, electric reel and Warthog nozzle",
      ],
      apps: ['2" to 12" lines', "Restaurants and fast food", "Stores, strip malls and grocery stores", "Hospitals"],
      incl: ["Assembled cart jetter", "Complete sewer nozzle set"],
    },
  }),
  ficha({
    slug: "jetter-de-carrito-hotjet-gas-propano",
    sku: "PCJ8-3850",
    category: "desasolve",
    fotos: 3,
    kpis: {
      pressure: { es: "3,850 PSI", en: "3,850 PSI" },
      flow: igual("8 GPM"),
      capacity: { es: "20 gal", en: "20 gal" },
      format: { es: "Carrito portátil", en: "Portable cart" },
    },
    es: {
      name: "Jetter de carrito HotJet a gas propano (25 HP)",
      summary: 'Jetter portátil a gas propano de 8 GPM a 3,850 PSI con motor Kohler de 25 HP, para líneas de 2" a 12".',
      description:
        "Esta versión del jetter de carrito trabaja con dos tanques de gas propano de 20 lb, los mismos que se cambian en cualquier punto de venta de gas. El propano quema más limpio, así que es práctico donde hay reglas de emisiones o se trabaja cerca de la gente.\n\n" +
        "Tiene motor Kohler Magnum de 25 HP a propano con arranque de llave y bomba TSF de 8 GPM a 3,850 PSI con 10 años de garantía. El carrete de acero trae 200 ft de manguera de 3/8\", con freno y seguro, y el depósito de 20 galones lo deja trabajar más tiempo. Incluye juego completo de boquillas.",
      specs: [
        "Motor Kohler Magnum de 25 HP a gas propano con arranque de llave",
        "Bomba TSF: 8 GPM a 3,850 PSI (±5 %), con 10 años de garantía de la bomba",
        "Funciona con 2 tanques de propano de 20 lb (no incluidos)",
        "Depósito de agua de 20 gal",
        "Carrete de acero con 200 ft de manguera de 3/8\" (capacidad de 250 ft), seguro y freno",
        "Unión giratoria de 5,000 PSI y portaboquilla",
        "Válvula de pulsación, válvula de encendido y apagado y control de presión",
        "Protector de bomba, válvula térmica, válvula antirretorno y filtro de entrada",
        "Bastidor de tubo de 1\", 4 llantas neumáticas y freno de rueda",
        "Opcional: boquilla Warthog",
      ],
      apps: ['Líneas de 2" a 12"', "Restaurantes y comida rápida", "Tiendas, plazas y supermercados", "Hospitales"],
      incl: ["Jetter de carrito armado", "Juego completo de boquillas para drenaje"],
    },
    en: {
      name: "HotJet Propane Cart Jetter (25 HP)",
      summary: 'Portable propane jetter delivering 8 GPM at 3,850 PSI with a 25 HP Kohler engine, for 2" to 12" lines.',
      description:
        "This cart jetter runs on two 20 lb propane tanks, the same ones you can swap at any propane exchange. Propane burns cleaner, so it is practical where there are emission rules or work is done around people.\n\n" +
        'It has a 25 HP propane Kohler Magnum engine with key start and a TSF pump rated 8 GPM at 3,850 PSI with a 10-year warranty. The steel reel carries 200 ft of 3/8" hose with brake and lock, and the 20 gallon reservoir keeps it running longer. A complete nozzle set is included.',
      specs: [
        "25 HP propane Kohler Magnum engine with key start",
        "TSF pump: 8 GPM at 3,850 PSI (±5%), with 10-year pump warranty",
        "Runs on 2 × 20 lb propane tanks (not included)",
        "20 gal water reservoir",
        'Steel reel with 200 ft of 3/8" hose (250 ft capacity), lock and drag brake',
        "5,000 PSI swivel and nozzle holder",
        "Pulsation valve, on/off valve and pressure control",
        "Pump saver, thermal relief valve, back-flow check valve and inlet filter",
        '1" tube frame, 4 pneumatic tires and wheel brake',
        "Optional: Warthog nozzle",
      ],
      apps: ['2" to 12" lines', "Restaurants and fast food", "Stores, strip malls and grocery stores", "Hospitals"],
      incl: ["Assembled cart jetter", "Complete sewer nozzle set"],
    },
  }),
  ficha({
    slug: "jetter-electrico-portatil-hotjet",
    sku: "CJ215-C / CJ520-C / CJ830-C",
    category: "desasolve",
    fotos: 2,
    kpis: {
      pressure: { es: "1,500–3,000 PSI", en: "1,500–3,000 PSI" },
      flow: igual("2–8 GPM"),
      format: { es: "Eléctrico portátil", en: "Portable electric" },
    },
    es: {
      name: "Jetter eléctrico portátil HotJet",
      summary: 'Jetter eléctrico para interiores, en tres tamaños de 2 a 8 GPM, para drenajes de 1" a 8".',
      description:
        "El jetter eléctrico no hace ruido de motor ni saca humo, así que sirve para trabajar dentro de edificios: baños, cocinas, lavabos y coladeras. Se lleva en su carrito hasta el lugar del trabajo y se conecta a la corriente.\n\n" +
        "Hay tres modelos según el tamaño del drenaje: el CJ215-C para drenajes chicos de 1\" a 2\" (115 V), el CJ520-C para drenajes medianos de 2\" a 4\" y el CJ830-C para drenajes grandes de 2\" a 8\" (230 V trifásico).",
      specs: [
        'CJ215-C: drenajes de 1" a 2"; 2 GPM a 1,500 PSI; motor de 2 HP; 115 V / 15 A',
        'CJ520-C: drenajes de 2" a 4"; 5 GPM a 2,000 PSI; motor de 6 HP; 230 V',
        'CJ830-C: drenajes de 2" a 8"; 8 GPM a 3,000 PSI; motor de 20 HP; 230 V trifásico',
        "Sin emisiones: para trabajo en interiores",
        "Carrito portátil con carrete de manguera",
      ],
      apps: ['Drenajes de 1" a 8"', "Baños, cocinas y lavabos", "Edificios y hospitales", "Mantenimiento de instalaciones"],
      incl: ["Jetter eléctrico con carrete de manguera"],
    },
    en: {
      name: "HotJet Portable Electric Jetter",
      summary: 'Electric jetter for indoor work, in three sizes from 2 to 8 GPM, for 1" to 8" drains.',
      description:
        "The electric jetter has no engine noise or fumes, so it works inside buildings: restrooms, kitchens, sinks and floor drains. Roll it on its cart to the job and plug it in.\n\n" +
        'Three models match the drain size: the CJ215-C for small 1" to 2" drains (115V), the CJ520-C for medium 2" to 4" drains and the CJ830-C for large 2" to 8" drains (230V 3-phase).',
      specs: [
        'CJ215-C: 1" to 2" drains; 2 GPM at 1,500 PSI; 2 HP motor; 115V / 15A',
        'CJ520-C: 2" to 4" drains; 5 GPM at 2,000 PSI; 6 HP motor; 230V',
        'CJ830-C: 2" to 8" drains; 8 GPM at 3,000 PSI; 20 HP motor; 230V 3-phase',
        "Zero emissions: suited to indoor work",
        "Portable cart with hose reel",
      ],
      apps: ['1" to 8" drains', "Restrooms, kitchens and sinks", "Buildings and hospitals", "Facility maintenance"],
      incl: ["Electric jetter with hose reel"],
    },
  }),

  // ——— Succión y combinados en remolque ———
  ficha({
    slug: "combinado-vac-n-jet-hotjet-ii-remolque",
    sku: "HJ2VJ-1040-35",
    category: "vactor",
    fotos: 4,
    kpis: {
      pressure: { es: "4,000 PSI", en: "4,000 PSI" },
      flow: igual("10–20 GPM"),
      capacity: { es: "500 gal de lodos · 330 gal de agua", en: "500 gal spoils · 330 gal water" },
      format: { es: "Remolque de 14,000 lb", en: "14,000 lb trailer" },
    },
    es: {
      name: "Combinado en remolque Vac 'N Jet HotJet II® (4 en 1)",
      summary: "Succión, jetter, hidroexcavación e hidrolavado de agua caliente o fría en un solo remolque, con tanque de lodos de 500 galones.",
      description:
        "El Vac 'N Jet junta cuatro equipos en un remolque: un sistema de succión con tanque de lodos de 500 galones, un jetter de agua caliente o fría, un equipo de hidroexcavación y una hidrolavadora. Sirve para limpiar trampas de grasa, registros y coladeras, desasolvar líneas de 2\" a 12\" y excavar con agua alrededor de servicios enterrados.\n\n" +
        "La bomba de vacío Gardner Denver de 4\" mueve 650 CFM a 18\" de mercurio, con filtro ciclónico y apagado secundario. El modelo base trae jetter de 10 GPM a 4,000 PSI con motor Vanguard de 35 HP y control remoto; hay versiones de 12 a 20 GPM con motores de inyección, Kubota, Ford o Yanmar, de agua caliente (HotJet) o fría (XtremeFlow).",
      specs: [
        "Jetter de 10 GPM a 4,000 PSI con motor Vanguard de 35 HP (base); agua caliente o fría y control remoto",
        "Otras versiones: 12 GPM (Vanguard o Kohler con inyección, o Kubota), 18 GPM (doble motor) y 20 GPM (Ford o Yanmar)",
        "Bomba de vacío Gardner Denver de 4\": 650 CFM a 18\" de mercurio",
        "Tanque de lodos de 500 gal, entrada de 4\", toma de 3\" y limpieza en 3 puntos",
        "2 mangueras de succión de 3\" × 25 ft",
        "Tubo de hidroexcavación de 6 ft con conexiones camlock y 100 ft de manguera",
        "Carrete de jetter con 300 o 500 ft de manguera de 3/8\" y carrete de lavado de 100 ft",
        "Tanques de agua de 330 gal en total; filtro ciclónico y apagado secundario",
        "Remolque de 14,000 lb con gato hidráulico; 89.5\" de ancho, 23 ft de largo y 7' 7\" de alto",
      ],
      apps: ["Trampas de grasa y registros", 'Desasolve de líneas de 2" a 12"', "Hidroexcavación de servicios", "Limpieza de derrames y lodos"],
      incl: ["Unidad armada según la configuración elegida", "Mangueras de succión de 3\"", "Tubo de hidroexcavación"],
    },
    en: {
      name: "HotJet II® Vac 'N Jet Trailer Combo (4-in-1)",
      summary: "Vacuum, jetter, hydro excavator and hot/cold pressure washer on one trailer, with a 500 gallon spoils tank.",
      description:
        'The Vac \'N Jet puts four machines on one trailer: a vacuum system with a 500 gallon spoils tank, a hot/cold water jetter, a hydro excavator and a pressure washer. Use it to clean grease traps, catch basins and drains, jet 2" to 12" lines and dig around buried utilities with water.\n\n' +
        'The 4" Gardner Denver vacuum pump moves 650 CFM at 18" of mercury, with a cyclone filter and secondary shut-off. The base model has a 10 GPM, 4,000 PSI jetter with a 35 HP Vanguard engine and remote control; 12 to 20 GPM versions are available with fuel-injected, Kubota, Ford or Yanmar engines, in hot water (HotJet) or cold water (XtremeFlow).',
      specs: [
        "10 GPM at 4,000 PSI jetter with 35 HP Vanguard engine (base); hot or cold water and remote control",
        "Other versions: 12 GPM (fuel-injected Vanguard or Kohler, or Kubota), 18 GPM (dual engine) and 20 GPM (Ford or Yanmar)",
        '4" Gardner Denver vacuum pump: 650 CFM at 18" of mercury',
        '500 gal spoils tank, 4" inlet, 3" pick-up and 3-point clean-out',
        '2 × 25 ft lengths of 3" vacuum hose',
        "6 ft hydro excavation tube with cam locks and 100 ft of hose",
        'Jetter reel with 300 or 500 ft of 3/8" hose and 100 ft wash-down reel',
        "330 gal total water tanks; cyclone filter and secondary shut-off",
        "14,000 lb trailer with hydraulic jack; 89.5\" wide, 23 ft long and 7' 7\" tall",
      ],
      apps: ["Grease traps and catch basins", 'Jetting 2" to 12" lines', "Utility hydro excavation", "Spill and sludge cleanup"],
      incl: ["Unit built to the selected configuration", '3" vacuum hoses', "Hydro excavation tube"],
    },
  }),
  ficha({
    slug: "combinado-vac-n-jet-d500-yanmar",
    sku: "D500",
    category: "vactor",
    fotos: 3,
    kpis: {
      pressure: { es: "4,000 PSI", en: "4,000 PSI" },
      flow: igual("20 GPM"),
      capacity: { es: "500 gal de lodos · 200–420 gal de agua", en: "500 gal spoils · 200–420 gal water" },
      format: { es: "Remolque de 14,000 lb", en: "14,000 lb trailer" },
    },
    es: {
      name: "Combinado en remolque Vac 'N Jet D500 (Yanmar 20 GPM)",
      summary: 'Combinado 4 en 1 con jetter Yanmar turbo diésel de 20 GPM a 4,000 PSI, tanque de lodos de 500 galones y limpieza de líneas de 4" a 24".',
      description:
        "El D500 es el Vac 'N Jet de mayor capacidad: el jetter usa el motor Yanmar turbo diésel de 59 HP, con certificación CARB, para dar 20 GPM a 4,000 PSI y limpiar líneas de 4\" a 24\" con agua caliente o fría. El sistema de succión tiene tanque de lodos de 500 galones y bomba Gardner Denver de 650 CFM (750 CFM como opción).\n\n" +
        "Se arma con 500 ft de manguera de 1/2\" o 3/4\" y tanques de agua de 260 a 420 galones, con control remoto y gato hidráulico de 10,000 lb. Para hidroexcavar trae tubo de 6 ft con conexiones camlock y 100 ft de manguera con boquilla turbo.",
      specs: [
        "Jetter con motor Yanmar turbo diésel de 59 HP (CARB): 20 GPM a 4,000 PSI, agua caliente o fría",
        "Limpia líneas de 4\" a 24\"; carrete con 500 ft de manguera de 1/2\" o 3/4\"",
        "Bomba de vacío Gardner Denver de 650 CFM (opcional: 750 CFM); motor de vacío Vanguard de 35 HP o Kubota de 24.8 HP",
        "Tanque de lodos de 500 gal con limpieza en 3 puntos",
        "Mangueras de succión de 3\" × 25 ft y 3\" × 12 ft (opcional: 4\")",
        "Tubo de hidroexcavación de 6 ft × 3\" con camlock y 100 ft de manguera con boquilla turbo",
        "Tanques de agua de 200 a 420 gal; filtro ciclónico y apagado secundario",
        "Control remoto, remolque de 14,000 lb y gato hidráulico de 10,000 lb",
        "Opcional: segundo carrete para hidrolavado",
      ],
      apps: ['Desasolve de líneas de 4" a 24"', "Trampas de grasa y registros", "Hidroexcavación de servicios", "Municipios y contratistas"],
      incl: ["Unidad armada según la configuración elegida", "Mangueras de succión de 3\"", "Tubo de hidroexcavación"],
    },
    en: {
      name: "Vac 'N Jet D500 Trailer Combo (Yanmar 20 GPM)",
      summary: 'Diesel 4-in-1 combo with a 20 GPM, 4,000 PSI Yanmar turbo diesel jetter, a 500 gallon spoils tank and 4" to 24" line cleaning.',
      description:
        'The D500 is the highest-capacity Vac \'N Jet: its jetter uses the CARB-compliant 59 HP Yanmar turbo diesel to deliver 20 GPM at 4,000 PSI and clean 4" to 24" lines with hot or cold water. The vacuum system has a 500 gallon spoils tank and a 650 CFM Gardner Denver pump (750 CFM optional).\n\n' +
        'Build it with 500 ft of 1/2" or 3/4" hose and 260 to 420 gallon water tanks, with a remote control and a 10,000 lb hydraulic jack. For hydro excavation it comes with a 6 ft cam-lock tube and 100 ft of hose with a turbo nozzle.',
      specs: [
        "Jetter with CARB-compliant 59 HP Yanmar turbo diesel: 20 GPM at 4,000 PSI, hot or cold water",
        'Cleans 4" to 24" lines; reel with 500 ft of 1/2" or 3/4" hose',
        "650 CFM Gardner Denver vacuum pump (750 CFM optional); 35 HP Vanguard or 24.8 HP Kubota vacuum engine",
        "500 gal spoils tank with 3-point clean-out",
        '3" × 25 ft and 3" × 12 ft vacuum hoses (4" optional)',
        '6 ft × 3" hydro excavation tube with cam locks and 100 ft of hose with turbo nozzle',
        "200 to 420 gal water tanks; cyclone filter and secondary shut-off",
        "Remote control, 14,000 lb trailer and 10,000 lb hydraulic jack",
        "Optional: second pressure washing reel",
      ],
      apps: ['Jetting 4" to 24" lines', "Grease traps and catch basins", "Utility hydro excavation", "Municipalities and contractors"],
      incl: ["Unit built to the selected configuration", '3" vacuum hoses', "Hydro excavation tube"],
    },
  }),
  ficha({
    slug: "hidroexcavadora-hotjet-hydro-vac-500",
    sku: "HV500",
    category: "succion-cono",
    fotos: 3,
    kpis: {
      pressure: { es: "3,000–4,000 PSI", en: "3,000–4,000 PSI" },
      flow: igual("750 CFM"),
      capacity: { es: "500 gal de lodos", en: "500 gal spoils" },
      format: { es: "Remolque de 14,000 lb", en: "14,000 lb trailer" },
    },
    es: {
      name: "Hidroexcavadora en remolque HotJet Hydro Vac 500",
      summary: "Unidad de succión e hidroexcavación en remolque con bomba de 750 CFM, tanque de lodos de 500 galones y equipo de hidrolavado.",
      description:
        "La Hydro Vac 500 es una unidad de succión para hidroexcavar, limpiar registros y válvulas y recoger lodos. La bomba de vacío Gardner Denver (Sutorbilt) de 750 CFM jala a 16\" de mercurio, con prefiltro ciclónico con drenaje y filtro secundario de 58 micras fácil de cambiar. El tanque de lodos de 500 galones tiene tapa trasera hidráulica para vaciarlo.\n\n" +
        "Para cortar la tierra trae una hidrolavadora Honda GX390 de 4 GPM a 3,000 PSI, o como opción Honda GX690 de 7 GPM a 4,000 PSI o Vanguard de 35 HP de 10 GPM a 4,000 PSI (se puede subir hasta 20 GPM). Hay versiones a diésel, montaje en skid o camión y jetter de drenaje opcional. Hecha en EE. UU.",
      specs: [
        "Bomba de vacío Gardner Denver (Sutorbilt) de 750 CFM a 16\" de mercurio; opción Kubota de 850 CFM",
        "Motor de vacío Vanguard de 35 HP (opcional: Kubota de 24.8 HP)",
        "Hidrolavado: Honda GX390 de 4 GPM a 3,000 PSI; opcional Honda GX690 (7 GPM a 4,000 PSI) o Vanguard de 35 HP (10 GPM a 4,000 PSI)",
        "Tanque de lodos de 500 gal con tapa trasera hidráulica y mirilla",
        "Tanques de agua de 190 gal (2 × 95) u opcional 270 gal, con llenado rápido",
        "Prefiltro ciclónico con drenaje y filtro secundario de 58 micras",
        "Entradas de manguera de 2\" y 4\", descarga de 4\" y pluma manual de 7 ft",
        "Remolque de 14,000 lb con gato hidráulico de 8,000 lb; 87\" de ancho; peso vacío 4,225 lb",
        "Modelos: HV500-35-GX390, HV500-35-GX690, HV500-35-V35, HV500-K-GX390, HV500-K-GX690 y HV500-K-K",
        "También en skid o montada en camión; jetter de drenaje opcional",
      ],
      apps: ["Hidroexcavación de servicios", "Limpieza de registros y cajas de válvulas", "Recolección de lodos", "Contratistas y servicios públicos"],
      incl: ["Tubo de excavación de 6 ft × 3\" con camlock", "Lanza de lavado con gatillo y 4 boquillas", "Boquilla de excavación perforada a la medida", "Sistema de enjuague del tanque"],
    },
    en: {
      name: "HotJet Hydro Vac 500 Trailer Hydro Excavator",
      summary: "Trailer vacuum and hydro excavation unit with a 750 CFM pump, a 500 gallon spoils tank and a pressure washing system.",
      description:
        'The Hydro Vac 500 is a vacuum unit for hydro excavation, cleaning out manholes and valve boxes and picking up sludge. The 750 CFM Gardner Denver (Sutorbilt) vacuum pump pulls 16" of mercury, with a draining cyclone pre-filter and an easy-to-change 58 micron secondary filter. The 500 gallon spoils tank has a hydraulic rear lid for dumping.\n\n' +
        "To cut the soil it has a Honda GX390 pressure washer rated 4 GPM at 3,000 PSI, or optionally a Honda GX690 at 7 GPM and 4,000 PSI or a 35 HP Vanguard at 10 GPM and 4,000 PSI (it can go up to 20 GPM). Diesel versions, skid or truck mounting and an optional drain line jetter are available. Made in the USA.",
      specs: [
        '750 CFM Gardner Denver (Sutorbilt) vacuum pump at 16" of mercury; 850 CFM Kubota option',
        "35 HP Vanguard vacuum engine (optional 24.8 HP Kubota)",
        "Pressure washer: Honda GX390 at 4 GPM and 3,000 PSI; optional Honda GX690 (7 GPM at 4,000 PSI) or 35 HP Vanguard (10 GPM at 4,000 PSI)",
        "500 gal spoils tank with hydraulic rear lid and sight glass",
        "190 gal water tanks (2 × 95) or optional 270 gal, with fast fill",
        "Draining cyclone pre-filter and 58 micron secondary filter",
        '2" and 4" hose inlets, 4" discharge and 7 ft manual boom',
        '14,000 lb trailer with 8,000 lb hydraulic jack; 87" wide; empty weight 4,225 lb',
        "Models: HV500-35-GX390, HV500-35-GX690, HV500-35-V35, HV500-K-GX390, HV500-K-GX690 and HV500-K-K",
        "Also skid or truck mounted; optional drain line jetter",
      ],
      apps: ["Utility hydro excavation", "Manhole and valve box cleanout", "Sludge pickup", "Contractors and utilities"],
      incl: ['6 ft × 3" dig tube with cam locks', "Trigger wash wand with 4 nozzles", "Custom-drilled digging nozzle", "Tank flush-out system"],
    },
  }),
];
