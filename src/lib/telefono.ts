/*
 * Lada (código de país) del teléfono. El número se guarda junto: «+52 55 1234 5678».
 * Primero los países más comunes para PMSE; luego el resto en orden alfabético.
 */

export interface PhoneCountry {
  iso: string;
  dial: string;
  es: string;
  en: string;
}

export const PHONE_COUNTRIES: PhoneCountry[] = [
  { iso: "US", dial: "1", es: "Estados Unidos", en: "United States" },
  { iso: "MX", dial: "52", es: "México", en: "Mexico" },
  { iso: "CA", dial: "1", es: "Canadá", en: "Canada" },
  { iso: "AR", dial: "54", es: "Argentina", en: "Argentina" },
  { iso: "BZ", dial: "501", es: "Belice", en: "Belize" },
  { iso: "BO", dial: "591", es: "Bolivia", en: "Bolivia" },
  { iso: "BR", dial: "55", es: "Brasil", en: "Brazil" },
  { iso: "CL", dial: "56", es: "Chile", en: "Chile" },
  { iso: "CN", dial: "86", es: "China", en: "China" },
  { iso: "CO", dial: "57", es: "Colombia", en: "Colombia" },
  { iso: "CR", dial: "506", es: "Costa Rica", en: "Costa Rica" },
  { iso: "CU", dial: "53", es: "Cuba", en: "Cuba" },
  { iso: "EC", dial: "593", es: "Ecuador", en: "Ecuador" },
  { iso: "SV", dial: "503", es: "El Salvador", en: "El Salvador" },
  { iso: "ES", dial: "34", es: "España", en: "Spain" },
  { iso: "FR", dial: "33", es: "Francia", en: "France" },
  { iso: "DE", dial: "49", es: "Alemania", en: "Germany" },
  { iso: "GT", dial: "502", es: "Guatemala", en: "Guatemala" },
  { iso: "HN", dial: "504", es: "Honduras", en: "Honduras" },
  { iso: "IT", dial: "39", es: "Italia", en: "Italy" },
  { iso: "JP", dial: "81", es: "Japón", en: "Japan" },
  { iso: "KR", dial: "82", es: "Corea del Sur", en: "South Korea" },
  { iso: "NI", dial: "505", es: "Nicaragua", en: "Nicaragua" },
  { iso: "PA", dial: "507", es: "Panamá", en: "Panama" },
  { iso: "PY", dial: "595", es: "Paraguay", en: "Paraguay" },
  { iso: "PE", dial: "51", es: "Perú", en: "Peru" },
  { iso: "PR", dial: "1", es: "Puerto Rico", en: "Puerto Rico" },
  { iso: "DO", dial: "1", es: "República Dominicana", en: "Dominican Republic" },
  { iso: "GB", dial: "44", es: "Reino Unido", en: "United Kingdom" },
  { iso: "UY", dial: "598", es: "Uruguay", en: "Uruguay" },
  { iso: "VE", dial: "58", es: "Venezuela", en: "Venezuela" },
];

export const DEFAULT_PHONE_COUNTRY = "US";

/** Une la lada y el número. Si el número ya trae «+», se respeta tal cual. */
export function joinPhone(iso: string, number: string): string {
  const n = number.trim();
  if (!n || n.startsWith("+")) return n;
  const country = PHONE_COUNTRIES.find((c) => c.iso === iso) ?? PHONE_COUNTRIES[0];
  return `+${country.dial} ${n}`;
}

/** Separa un teléfono guardado en lada y número (para editarlo). Sin «+», se toma como de EE. UU. */
export function splitPhone(phone: string): { iso: string; number: string } {
  const p = phone.trim();
  if (!p.startsWith("+")) return { iso: DEFAULT_PHONE_COUNTRY, number: p };
  // La lada más larga que coincida (+502 antes que +5…); +1 se queda en EE. UU.
  const match = [...PHONE_COUNTRIES]
    .filter((c) => c.iso !== "CA" && c.iso !== "PR" && c.iso !== "DO")
    .sort((a, b) => b.dial.length - a.dial.length)
    .find((c) => p.slice(1).startsWith(c.dial));
  if (!match) return { iso: DEFAULT_PHONE_COUNTRY, number: p };
  return { iso: match.iso, number: p.slice(1 + match.dial.length).trim() };
}
