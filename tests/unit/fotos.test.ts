import { describe, expect, it } from "vitest";
import { imageContentType, imageFileName, isSafeImagePath, isUploadFolder, localImageUrl } from "@/lib/fotos-rutas";

describe("rutas de fotos", () => {
  it("acepta las rutas que guarda el catálogo", () => {
    expect(isSafeImagePath("productos/max-life/versa-cutter-1.webp")).toBe(true);
    expect(isSafeImagePath("carrusel/1734400000000-portada.webp")).toBe(true);
    expect(isSafeImagePath("marcas/vactor.webp")).toBe(true);
  });

  it("rechaza salir de la carpeta y rutas raras", () => {
    for (const bad of ["../.env.local", "productos/../../.env.local", "/etc/passwd", "C:/Windows/win.ini", "productos//x.webp", "productos/./x.webp", ".env", "fotos\\..\\x", "", "a/" + "b".repeat(400)]) {
      expect(isSafeImagePath(bad), bad).toBe(false);
    }
  });

  it("nombre nuevo: fecha + nombre limpio + .webp", () => {
    expect(imageFileName("Frente Camión.JPG", 1734400000000)).toBe("1734400000000-frente-camion.webp");
    expect(imageFileName("¡¡!!.png", 1)).toBe("1-foto.webp");
    expect(imageFileName("../../malo.php.jpg", 1)).toBe("1-malo-php.webp");
    expect(isSafeImagePath(`carrusel/${imageFileName("x".repeat(200) + ".png")}`)).toBe(true);
  });

  it("solo se sube a la carpeta de un producto o del carrusel", () => {
    expect(isUploadFolder("carrusel")).toBe(true);
    expect(isUploadFolder("productos/3f1c2a4e-1b2c-4d3e-8f9a-0b1c2d3e4f5a")).toBe(true);
    expect(isUploadFolder("productos/max-life")).toBe(false);
    expect(isUploadFolder("sitio")).toBe(false);
    expect(isUploadFolder("productos/3f1c2a4e-1b2c-4d3e-8f9a-0b1c2d3e4f5a/../..")).toBe(false);
  });

  it("URL pública y tipo de archivo", () => {
    expect(localImageUrl("productos/a b/ñ.webp")).toBe("/fotos/productos/a%20b/%C3%B1.webp");
    expect(imageContentType("x.webp")).toBe("image/webp");
    expect(imageContentType("x.JPG")).toBe("image/jpeg");
    expect(imageContentType("x.svg")).toBeNull();
    expect(imageContentType("x.html")).toBeNull();
  });
});
