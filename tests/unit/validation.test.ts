import { describe, expect, it } from "vitest";
import { contactMessageSchema, quoteRequestSchema } from "@/lib/validation";

const quote = {
  name: "Ana Pérez",
  company: "Ciudad de Torrance",
  clientType: "municipality",
  phone: "(310) 400-7911",
  email: "ana@example.com",
  notes: "",
  items: [{ slug: "camion-combinado-pipehunter-7-15-yardas", qty: 2 }],
  locale: "es",
};

describe("quoteRequestSchema", () => {
  it("acepta una solicitud válida y recorta espacios", () => {
    const r = quoteRequestSchema.parse({ ...quote, name: "  Ana Pérez  " });
    expect(r.name).toBe("Ana Pérez");
  });

  it("acepta una solicitud sin equipos (pide asesoría)", () => {
    expect(quoteRequestSchema.safeParse({ ...quote, items: [] }).success).toBe(true);
  });

  it.each([
    ["teléfono con letras", { phone: "llámame" }],
    ["correo inválido", { email: "no-es-correo" }],
    ["tipo de cliente desconocido", { clientType: "empresa" }],
    ["cantidad 0", { items: [{ slug: "x", qty: 0 }] }],
    ["cantidad 100", { items: [{ slug: "x", qty: 100 }] }],
    ["equipo repetido", { items: [{ slug: "x", qty: 1 }, { slug: "x", qty: 2 }] }],
    ["más de 50 equipos", { items: Array.from({ length: 51 }, (_, i) => ({ slug: `p${i}`, qty: 1 })) }],
    ["idioma no soportado", { locale: "fr" }],
    ["empresa de 1 letra", { company: "X" }],
  ])("rechaza %s", (_name, change) => {
    expect(quoteRequestSchema.safeParse({ ...quote, ...change }).success).toBe(false);
  });
});

describe("empresa en la cotización", () => {
  it("un particular puede dejarla vacía y se guarda como tal, en su idioma", () => {
    const particular = { ...quote, clientType: "homeowner", company: "" };
    expect(quoteRequestSchema.parse(particular).company).toBe("Particular");
    expect(quoteRequestSchema.parse({ ...particular, locale: "en" }).company).toBe("Homeowner");
    expect(quoteRequestSchema.parse({ ...particular, company: "Rancho Sol" }).company).toBe("Rancho Sol");
  });

  it("para los demás clientes sigue siendo obligatoria", () => {
    const r = quoteRequestSchema.safeParse({ ...quote, company: " " });
    expect(r.success).toBe(false);
    expect(r.error?.issues.map((i) => i.path[0])).toEqual(["company"]);
  });
});

describe("contactMessageSchema", () => {
  it("usa español si no llega el idioma", () => {
    const r = contactMessageSchema.parse({ name: "Luis", email: "luis@example.com", message: "Hola, ¿tienen partes?" });
    expect(r.locale).toBe("es");
  });

  it("rechaza mensajes muy cortos", () => {
    expect(contactMessageSchema.safeParse({ name: "Luis", email: "luis@example.com", message: "hi" }).success).toBe(false);
  });
});
