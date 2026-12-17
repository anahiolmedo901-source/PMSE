import { describe, expect, it } from "vitest";
import { canChangeRole } from "@/lib/admin/usuarios";

describe("canChangeRole", () => {
  it("nadie cambia su propio perfil", () => {
    expect(canChangeRole({ actorId: "a", targetId: "a", targetRole: "admin", newRole: "manager", adminCount: 3 })).toBe("self");
  });

  it("no se puede quitar al último administrador", () => {
    expect(canChangeRole({ actorId: "a", targetId: "b", targetRole: "admin", newRole: null, adminCount: 1 })).toBe("lastAdmin");
    expect(canChangeRole({ actorId: "a", targetId: "b", targetRole: "admin", newRole: "manager", adminCount: 1 })).toBe("lastAdmin");
  });

  it("con otro administrador, sí", () => {
    expect(canChangeRole({ actorId: "a", targetId: "b", targetRole: "admin", newRole: "manager", adminCount: 2 })).toBeNull();
  });

  it("gerentes y usuarios sin acceso se cambian libremente", () => {
    expect(canChangeRole({ actorId: "a", targetId: "b", targetRole: "manager", newRole: null, adminCount: 1 })).toBeNull();
    expect(canChangeRole({ actorId: "a", targetId: "b", targetRole: null, newRole: "admin", adminCount: 1 })).toBeNull();
  });
});
