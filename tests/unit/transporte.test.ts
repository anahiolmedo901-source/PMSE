import { describe, expect, it } from "vitest";
import { companyMailbox, emailFrom, emailMethod, messageId, smtpConfig } from "@/lib/email/transporte";

describe("cómo se envían los correos", () => {
  it("SMTP si está SMTP_HOST, si no Resend, si no nada", () => {
    expect(emailMethod({ SMTP_HOST: "smtp.hostinger.com", RESEND_API_KEY: "re_x" })).toBe("smtp");
    expect(emailMethod({ RESEND_API_KEY: "re_x" })).toBe("resend");
    expect(emailMethod({})).toBeNull();
  });

  it("Hostinger: 465 con SSL por defecto; 587 con STARTTLS", () => {
    expect(smtpConfig({ SMTP_HOST: "smtp.hostinger.com", SMTP_USER: "a@b.com", SMTP_PASS: "x" })).toEqual({
      host: "smtp.hostinger.com",
      port: 465,
      secure: true,
      auth: { user: "a@b.com", pass: "x" },
    });
    expect(smtpConfig({ SMTP_HOST: "smtp.hostinger.com", SMTP_PORT: "587" })).toMatchObject({ port: 587, secure: false, requireTLS: true });
    expect(smtpConfig({ SMTP_HOST: "localhost", SMTP_PORT: "2525", SMTP_SECURE: "false" })).toEqual({ host: "localhost", port: 2525, secure: false });
    expect(smtpConfig({})).toBeNull();
  });

  it("remitente: EMAIL_FROM, o el buzón de SMTP", () => {
    expect(emailFrom({ EMAIL_FROM: "PMSE <cot@pmse.com>", SMTP_HOST: "h", SMTP_USER: "otro@pmse.com" })).toBe("PMSE <cot@pmse.com>");
    expect(emailFrom({ SMTP_HOST: "h", SMTP_USER: " cot@pmse.com " })).toBe("PMSE <cot@pmse.com>");
    expect(emailFrom({ RESEND_API_KEY: "re_x" })).toBe("PMSE <onboarding@resend.dev>");
    // El de prueba de Resend no sirve por SMTP.
    expect(emailFrom({ EMAIL_FROM: "PMSE <onboarding@resend.dev>", SMTP_HOST: "h", SMTP_USER: "cot@pmse.com" })).toBe("PMSE <cot@pmse.com>");
  });

  it("identificador del mensaje con el dominio del remitente", () => {
    expect(messageId("cotizacion-PMSE-2027-0001-equipo", "PMSE <cot@pmse.com>")).toBe("<cotizacion-PMSE-2027-0001-equipo@pmse.com>");
    expect(messageId("a b/c", "sin-arroba")).toBe("<a-b-c@pmse.local>");
  });

  it("buzón de la empresa para las respuestas: el del remitente", () => {
    const smtp = { SMTP_HOST: "smtp.hostinger.com", SMTP_USER: "Sales@pmseequipment.com" };
    expect(companyMailbox({ ...smtp, EMAIL_FROM: "PMSE <sales@pmseequipment.com>" })).toBe("sales@pmseequipment.com");
    expect(companyMailbox(smtp)).toBe("sales@pmseequipment.com");
    expect(companyMailbox({ RESEND_API_KEY: "re_x" })).toBeNull();
    expect(companyMailbox({})).toBeNull();
  });
});
