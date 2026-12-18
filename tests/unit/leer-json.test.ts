import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

describe("readJsonBody", () => {
  it("lee un cuerpo JSON normal", async () => {
    const { readJsonBody } = await import("@/lib/leer-json");
    const r = await readJsonBody(new Request("http://x", { method: "POST", body: JSON.stringify({ a: 1 }) }));
    expect(r).toEqual({ ok: true, body: { a: 1 } });
  });

  it("rechaza un cuerpo demasiado grande aunque no declare su tamaño", async () => {
    const { readJsonBody } = await import("@/lib/leer-json");
    const big = new ReadableStream({
      start(c) {
        c.enqueue(new TextEncoder().encode(`"${"x".repeat(40_000)}"`));
        c.close();
      },
    });
    const r = await readJsonBody(new Request("http://x", { method: "POST", body: big, duplex: "half" } as RequestInit));
    expect(r).toEqual({ ok: false, status: 413 });
  });

  it("rechaza JSON inválido", async () => {
    const { readJsonBody } = await import("@/lib/leer-json");
    const r = await readJsonBody(new Request("http://x", { method: "POST", body: "{no" }));
    expect(r).toEqual({ ok: false, status: 400 });
  });
});
