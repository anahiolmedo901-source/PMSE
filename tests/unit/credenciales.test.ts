import { describe, expect, it } from "vitest";
import { hashPassword, newToken, tokenHash, verifyPassword } from "@/lib/admin/credenciales";

describe("contraseñas del panel", () => {
  it("guarda una huella scrypt, nunca la contraseña", async () => {
    const stored = await hashPassword("Bomba-Vactor-2027");
    expect(stored).toMatch(/^scrypt\$16384\$8\$1\$[\w-]+\$[\w-]+$/);
    expect(stored).not.toContain("Bomba");
  });

  it("acepta la contraseña correcta y rechaza las demás", async () => {
    const stored = await hashPassword("Bomba-Vactor-2027");
    expect(await verifyPassword("Bomba-Vactor-2027", stored)).toBe(true);
    expect(await verifyPassword("bomba-vactor-2027", stored)).toBe(false);
    expect(await verifyPassword("", stored)).toBe(false);
  });

  it("la misma contraseña da huellas distintas (sal al azar)", async () => {
    expect(await hashPassword("misma-clave-123")).not.toBe(await hashPassword("misma-clave-123"));
  });

  it("acentos: la misma palabra escrita de dos formas vale igual", async () => {
    const stored = await hashPassword("contraseña-única");
    expect(await verifyPassword("contrase\u006e\u0303a-u\u0301nica", stored)).toBe(true);
  });

  it("sin contraseña guardada o con formato raro no deja entrar", async () => {
    expect(await verifyPassword("lo-que-sea-123", null)).toBe(false);
    expect(await verifyPassword("lo-que-sea-123", "")).toBe(false);
    expect(await verifyPassword("lo-que-sea-123", "$2b$10$bcryptviejo")).toBe(false);
  });
});

describe("códigos de sesión y enlaces", () => {
  it("son largos, al azar y aptos para URL", () => {
    const a = newToken();
    expect(a).toMatch(/^[\w-]{43}$/);
    expect(newToken()).not.toBe(a);
  });

  it("la base guarda la huella SHA-256 (64 caracteres), siempre igual para el mismo código", () => {
    const t = newToken();
    expect(tokenHash(t)).toMatch(/^[0-9a-f]{64}$/);
    expect(tokenHash(t)).toBe(tokenHash(t));
    expect(tokenHash(t)).not.toBe(tokenHash(newToken()));
  });
});

describe("límite de intentos del login", () => {
  it("solo bloquea tras los fallidos", async () => {
    const { recordFailure, tooManyFailures } = await import("@/lib/rate-limit");
    const key = `prueba-${Math.random()}`;
    for (let i = 0; i < 9; i++) recordFailure(key);
    expect(tooManyFailures(key, 10, 60_000)).toBe(false);
    recordFailure(key);
    expect(tooManyFailures(key, 10, 60_000)).toBe(true);
    expect(tooManyFailures(`${key}-otra-ip`, 10, 60_000)).toBe(false);
  });
});

describe("IP del visitante", () => {
  it("usa la dirección que agrega el proxy, no la que escribe el visitante", async () => {
    const { clientIp } = await import("@/lib/rate-limit");
    expect(clientIp(new Headers({ "x-forwarded-for": "1.2.3.4, 203.0.113.9" }))).toBe("203.0.113.9");
    expect(clientIp(new Headers({ "x-forwarded-for": "203.0.113.9" }))).toBe("203.0.113.9");
    expect(clientIp(new Headers({ "x-real-ip": "198.51.100.7" }))).toBe("198.51.100.7");
    expect(clientIp(new Headers())).toBe("local");
  });
});
