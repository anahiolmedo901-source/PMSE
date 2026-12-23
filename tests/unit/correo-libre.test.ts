import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

describe("mensaje libre del panel", () => {
  it("escapa el texto, arma párrafos y firma con el buzón de ventas", async () => {
    vi.stubEnv("SMTP_HOST", "smtp.hostinger.com");
    vi.stubEnv("SMTP_USER", "sales@pmseequipment.com");
    vi.stubEnv("EMAIL_FROM", "PMSE <sales@pmseequipment.com>");
    const { customMessageEmail } = await import("@/lib/email/plantillas");
    const m = customMessageEmail({
      lang: "es",
      subject: "Seguimiento\nde pedido",
      message: "Hola <b>Ana</b>,\n\nTe escribo por el equipo.",
      team: "Equipo de PMSE",
      mailbox: "sales@pmseequipment.com",
    });
    expect(m.subject).toBe("Seguimiento de pedido");
    expect(m.html).toContain("Hola &lt;b&gt;Ana&lt;/b&gt;,");
    expect(m.html).not.toContain("<b>Ana</b>");
    // Firma del equipo con el buzón de ventas, sin el nombre de quien envía.
    expect(m.html).toContain("sales@pmseequipment.com");
    // El correo de contacto del sitio se queda en el pie de todos los correos.
    expect(m.html).toContain("beto@pmsewerequipment.com");
    expect(m.text.endsWith("--\nEquipo de PMSE\nsales@pmseequipment.com\nCel. 310-266-2904 · Adalberto (Beto) Martin")).toBe(true);
    // El celular también va en el pie.
    expect(m.html).toContain("310-266-2904");
    // Vista previa de la bandeja: empieza con el cuerpo, antes del encabezado con el nombre de la empresa.
    const body = m.html.slice(m.html.indexOf("<body"));
    expect(body.indexOf("Te escribo por el equipo.")).toBeLessThan(body.indexOf("Plumber Municipal Sewer Equipment, Inc."));
    vi.unstubAllEnvs();
  });
});
