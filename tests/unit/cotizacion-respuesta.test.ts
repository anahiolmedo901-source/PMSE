import { describe, expect, it } from "vitest";
import { mailtoHref } from "@/lib/cotizacion-respuesta";

describe("botón Responder (mailto)", () => {
  const reply = { subject: "Cotización PMSE-2027-0001", text: "Hola\nGracias" };

  it("con copia al buzón de ventas", () => {
    const href = mailtoHref("cliente@example.com", reply, "sales@pmseequipment.com");
    expect(href.startsWith("mailto:cliente@example.com?")).toBe(true);
    expect(href).toContain("&cc=sales@pmseequipment.com&");
    expect(href).toContain("body=Hola%0D%0AGracias");
  });

  it("sin copia si no hay buzón o es el mismo cliente", () => {
    expect(mailtoHref("cliente@example.com", reply)).not.toContain("cc=");
    expect(mailtoHref("sales@pmseequipment.com", reply, "Sales@pmseequipment.com")).not.toContain("cc=");
  });
});
