import { describe, expect, it } from "vitest";
import { contactToStaff, inviteToPanel, quoteToClient, quoteToStaff, type QuoteEmailData } from "@/lib/email/plantillas";

const base: QuoteEmailData = {
  folio: "PMSE-2026-0123",
  name: "Ana <script>alert(1)</script>",
  company: 'Plomería "La Buena" & Hijos',
  clientType: "plumber",
  email: "ana@example.com",
  phone: "310-555-0100",
  notes: "Línea 1\n<b>Línea 2</b>",
  locale: "es",
  items: [{ name: { es: "Cámara CCTV", en: "CCTV Camera" }, sku: "PMSE-CCTV9", qty: 3 }],
  adminUrl: "https://example.com/admin/cotizaciones/abc",
};

describe("aviso al equipo", () => {
  const mail = quoteToStaff(base);

  it("pone folio y empresa en el asunto", () => {
    expect(mail.subject).toBe('Nueva cotización PMSE-2026-0123 · Plomería "La Buena" & Hijos');
  });

  it("escapa lo que escribe el cliente", () => {
    expect(mail.html).not.toContain("<script>");
    expect(mail.html).toContain("Ana &lt;script&gt;alert(1)&lt;/script&gt;");
    expect(mail.html).toContain("Plomería &quot;La Buena&quot; &amp; Hijos");
    expect(mail.html).toContain("Línea 1<br>&lt;b&gt;Línea 2&lt;/b&gt;");
  });

  it("incluye equipos, tipo de cliente y enlace al panel", () => {
    expect(mail.html).toContain("Cámara CCTV");
    expect(mail.html).toContain("Plomero");
    expect(mail.html).toContain(base.adminUrl);
    expect(mail.text).toContain("- 3 × Cámara CCTV (PMSE-CCTV9)");
  });

  it("el asunto no admite saltos de línea", () => {
    expect(quoteToStaff({ ...base, company: "A\nBcc: x@example.com" }).subject).not.toContain("\n");
  });
});

describe("confirmación al cliente", () => {
  it("en español", () => {
    const mail = quoteToClient(base);
    expect(mail.subject).toBe("Recibimos tu solicitud · Folio PMSE-2026-0123");
    expect(mail.html).toContain('lang="es"');
    expect(mail.html).toContain("Cámara CCTV");
  });

  it("en inglés usa los nombres en inglés", () => {
    const mail = quoteToClient({ ...base, locale: "en" });
    expect(mail.subject).toBe("We received your request · Folio PMSE-2026-0123");
    expect(mail.html).toContain("CCTV Camera");
    expect(mail.html).not.toContain("Cámara CCTV");
  });

  it("sin equipos explica que se le asesora", () => {
    expect(quoteToClient({ ...base, items: [] }).text).toContain("Sin equipos seleccionados");
  });
});

describe("mensaje de contacto", () => {
  it("escapa el mensaje", () => {
    const mail = contactToStaff({ name: "Luis", email: "luis@example.com", message: "<img src=x onerror=alert(1)>", locale: "en" });
    expect(mail.html).not.toContain("<img src=x");
    expect(mail.text).toContain("<img src=x onerror=alert(1)>");
  });
});

describe("invitación al panel", () => {
  it("incluye el enlace y escapa el nombre", () => {
    const mail = inviteToPanel({ link: "https://example.com/admin/auth/confirm?token_hash=abc&type=recovery", roleLabel: "Gerente", invitedBy: "Ana <b>" });
    expect(mail.html).toContain("token_hash=abc&amp;type=recovery");
    expect(mail.html).toContain("Ana &lt;b&gt;");
    expect(mail.text).toContain("https://example.com/admin/auth/confirm?token_hash=abc&type=recovery");
  });
});
