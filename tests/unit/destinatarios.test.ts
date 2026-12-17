import { describe, expect, it } from "vitest";
import { mergeRecipients } from "@/lib/email/destinatarios";

describe("mergeRecipients", () => {
  it("une cuentas y correos extra sin repetir, sin importar mayúsculas", () => {
    expect(mergeRecipients(["Ana@X.com"], ["ana@x.com", "b@y.com"])).toEqual(["ana@x.com", "b@y.com"]);
  });

  it("ignora vacíos y espacios", () => {
    expect(mergeRecipients(["  ", "c@z.com "], [""])).toEqual(["c@z.com"]);
  });

  it("sin nadie, lista vacía", () => {
    expect(mergeRecipients([], [])).toEqual([]);
  });
});
