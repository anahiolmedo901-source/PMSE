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
      senderName: "Beto",
      team: "Equipo de PMSE",
    });
    expect(m.subject).toBe("Seguimiento de pedido");
    expect(m.html).toContain("Hola &lt;b&gt;Ana&lt;/b&gt;,");
    expect(m.html).not.toContain("<b>Ana</b>");
    // La firma ya no muestra el buzón de ventas.
    expect(m.html).not.toContain("sales@pmseequipment.com");
    // El correo de contacto del sitio se queda en el pie de todos los correos.
    expect(m.html).toContain("beto@pmsewerequipment.com");
    expect(m.text.endsWith("--\nBeto\nEquipo de PMSE")).toBe(true);
    vi.unstubAllEnvs();
  });
});
