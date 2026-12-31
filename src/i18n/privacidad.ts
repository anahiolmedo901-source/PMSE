import type { Locale } from "./config";

/*
 * Aviso de privacidad (/es/privacidad, /en/privacidad).
 * Describe lo que el sitio hace de verdad: si cambia lo que se pide o guarda
 * (formularios, carrito, proveedores), hay que actualizar este texto y la fecha.
 */

interface Section {
  title: string;
  paragraphs?: string[];
  items?: string[];
  /** Párrafos que van después de la lista. */
  after?: string[];
}

interface PrivacyText {
  title: string;
  kicker: string;
  updated: string;
  intro: string;
  sections: Section[];
  contactTitle: string;
  contactLead: string;
}

const es: PrivacyText = {
  title: "Aviso de privacidad",
  kicker: "Plumber Municipal Sewer Equipment, Inc.",
  updated: "Última actualización: 20 de diciembre de 2026",
  intro:
    "Este aviso explica qué información personal reúne Plumber Municipal Sewer Equipment, Inc. («PMSE», «nosotros») a través de este sitio web, para qué la usamos, con quién la compartimos y qué opciones tienes. Aplica a este sitio y a los formularios de contacto y de cotización.",
  sections: [
    {
      title: "1. Información que reunimos",
      paragraphs: ["Solo reunimos la información que tú nos das al enviar un formulario:"],
      items: [
        "Formulario de contacto: nombre, correo electrónico y el mensaje que escribas.",
        "Solicitud de cotización: nombre, empresa o municipio, tipo de cliente, teléfono, correo electrónico, notas y los equipos y cantidades que elijas.",
      ],
    },
    {
      title: "2. Información que se recoge automáticamente",
      items: [
        "Dirección IP: la usamos por poco tiempo para limitar envíos repetidos y proteger los formularios del abuso. No la guardamos con tu solicitud.",
        "Verificación contra robots: los formularios pueden usar Cloudflare Turnstile, que analiza datos técnicos del navegador para confirmar que quien envía es una persona. Cloudflare los trata según su propia política de privacidad.",
        "Mi cotización: la lista de equipos que agregas se guarda solo en tu navegador (almacenamiento local) y no se nos envía hasta que pides la cotización. Puedes borrarla vaciando esa lista o los datos del sitio en tu navegador.",
        "Registros del servidor: nuestro proveedor de alojamiento puede registrar datos técnicos de cada visita (dirección IP, navegador, página y hora) para operar y proteger el sitio.",
      ],
      after: [
        "No usamos cookies de publicidad ni herramientas de analítica o rastreo de terceros. Las únicas cookies del sitio son las de inicio de sesión del panel interno, que solo usa el personal de PMSE.",
      ],
    },
    {
      title: "3. Cómo usamos tu información",
      items: [
        "Responder tus mensajes y preparar y enviarte cotizaciones.",
        "Llamarte o escribirte sobre tu solicitud.",
        "Llevar el registro de las solicitudes recibidas y dar seguimiento comercial a la misma.",
        "Proteger el sitio contra el uso indebido y cumplir obligaciones legales.",
      ],
      after: ["No usamos tu información para enviarte publicidad masiva sin tu permiso."],
    },
    {
      title: "4. Con quién la compartimos",
      paragraphs: [
        "No vendemos ni rentamos tu información personal, ni la compartimos para publicidad dirigida. Solo la compartimos con:",
      ],
      items: [
        "Proveedores que nos prestan servicios: alojamiento del sitio, base de datos, envío de correo y verificación contra robots. Solo tratan los datos para prestarnos ese servicio.",
        "Fabricantes o distribuidores de las marcas que representamos, solo cuando haga falta para cotizar o surtir el equipo que pediste.",
        "Autoridades, cuando la ley lo exija.",
      ],
    },
    {
      title: "5. Cuánto tiempo la guardamos",
      paragraphs: [
        "Los mensajes de contacto llegan a nuestro correo y no se guardan en la base de datos del sitio. Las solicitudes de cotización se guardan mientras las necesitemos para atenderte, darte seguimiento y cumplir obligaciones contables o legales. Puedes pedirnos en cualquier momento que las borremos.",
      ],
    },
    {
      title: "6. Seguridad",
      paragraphs: [
        "Usamos conexiones cifradas (HTTPS), acceso restringido al panel interno y proveedores con medidas de seguridad reconocidas. Ningún sistema es totalmente seguro, pero procuramos proteger tu información de forma razonable.",
      ],
    },
    {
      title: "7. Tus opciones y derechos",
      paragraphs: [
        "Puedes pedirnos ver, corregir o borrar la información personal que nos hayas enviado. Escríbenos o llámanos con los datos de contacto de abajo; podemos pedirte datos para confirmar tu identidad antes de atender la solicitud. Si vives en California, también tienes los derechos que te reconozca la ley de ese estado, y no te trataremos de forma distinta por ejercerlos.",
      ],
    },
    {
      title: "8. Señales «Do Not Track»",
      paragraphs: [
        "Como no rastreamos a los visitantes a través de otros sitios ni usamos herramientas de rastreo de terceros, el sitio funciona igual reciba o no la señal «Do Not Track» de tu navegador.",
      ],
    },
    {
      title: "9. Menores de edad",
      paragraphs: [
        "Este sitio está dirigido a empresas, municipios y profesionales. No está pensado para menores de 13 años y no reunimos a sabiendas información de ellos.",
      ],
    },
    {
      title: "10. Sitios de terceros",
      paragraphs: [
        "El sitio enlaza a servicios externos, como Google Maps. Al abrirlos, se aplican las políticas de privacidad de esos servicios.",
      ],
    },
    {
      title: "11. Cambios a este aviso",
      paragraphs: [
        "Si cambiamos este aviso, publicaremos la nueva versión en esta página con su fecha de actualización.",
      ],
    },
  ],
  contactTitle: "12. Contacto",
  contactLead: "Para dudas sobre este aviso o sobre tu información personal:",
};

const en: PrivacyText = {
  title: "Privacy Policy",
  kicker: "Plumber Municipal Sewer Equipment, Inc.",
  updated: "Last updated: December 20, 2026",
  intro:
    "This policy explains what personal information Plumber Municipal Sewer Equipment, Inc. (\"PMSE\", \"we\") collects through this website, how we use it, who we share it with and the choices you have. It applies to this site and its contact and quote request forms.",
  sections: [
    {
      title: "1. Information we collect",
      paragraphs: ["We only collect the information you give us when you submit a form:"],
      items: [
        "Contact form: name, email address and your message.",
        "Quote request: name, company or municipality, customer type, phone, email address, notes and the equipment and quantities you select.",
      ],
    },
    {
      title: "2. Information collected automatically",
      items: [
        "IP address: used briefly to limit repeated submissions and protect the forms from abuse. It is not stored with your request.",
        "Bot check: the forms may use Cloudflare Turnstile, which looks at technical browser data to confirm a person is submitting. Cloudflare handles that data under its own privacy policy.",
        "My quote: the equipment list you build is stored only in your browser (local storage) and is not sent to us until you request a quote. You can clear it by emptying that list or clearing the site data in your browser.",
        "Server logs: our hosting provider may log technical data for each visit (IP address, browser, page and time) to run and protect the site.",
      ],
      after: [
        "We do not use advertising cookies or third-party analytics or tracking tools. The only cookies on the site are the sign-in cookies of the internal panel, used only by PMSE staff.",
      ],
    },
    {
      title: "3. How we use your information",
      items: [
        "To answer your messages and prepare and send you quotes.",
        "To call or email you about your request.",
        "To keep a record of the requests we receive and follow up on them.",
        "To protect the site from misuse and meet legal obligations.",
      ],
      after: ["We do not use your information to send you bulk marketing without your permission."],
    },
    {
      title: "4. Who we share it with",
      paragraphs: [
        "We do not sell or rent your personal information, and we do not share it for targeted advertising. We only share it with:",
      ],
      items: [
        "Service providers: site hosting, database, email delivery and bot checks. They only process the data to provide those services to us.",
        "Manufacturers or distributors of the brands we represent, only when needed to quote or supply the equipment you asked for.",
        "Authorities, when the law requires it.",
      ],
    },
    {
      title: "5. How long we keep it",
      paragraphs: [
        "Contact messages are delivered to our email and are not stored in the site's database. Quote requests are kept as long as we need them to serve you, follow up and meet accounting or legal obligations. You can ask us to delete them at any time.",
      ],
    },
    {
      title: "6. Security",
      paragraphs: [
        "We use encrypted connections (HTTPS), restricted access to the internal panel and providers with recognized security practices. No system is completely secure, but we take reasonable steps to protect your information.",
      ],
    },
    {
      title: "7. Your choices and rights",
      paragraphs: [
        "You can ask us to see, correct or delete the personal information you sent us. Email or call us using the contact details below; we may ask for information to confirm your identity first. If you live in California, you also have the rights state law gives you, and we will not treat you differently for using them.",
      ],
    },
    {
      title: "8. \"Do Not Track\" signals",
      paragraphs: [
        "Because we do not track visitors across other sites or use third-party tracking tools, the site works the same whether or not your browser sends a \"Do Not Track\" signal.",
      ],
    },
    {
      title: "9. Children",
      paragraphs: [
        "This site is meant for businesses, municipalities and professionals. It is not directed to children under 13, and we do not knowingly collect their information.",
      ],
    },
    {
      title: "10. Third-party sites",
      paragraphs: [
        "The site links to outside services such as Google Maps. When you open them, their own privacy policies apply.",
      ],
    },
    {
      title: "11. Changes to this policy",
      paragraphs: ["If we change this policy, we will post the new version on this page with its updated date."],
    },
  ],
  contactTitle: "12. Contact",
  contactLead: "For questions about this policy or your personal information:",
};

export function getPrivacyText(lang: Locale): PrivacyText {
  return lang === "en" ? en : es;
}
