import { describe, expect, it } from "vitest";

import { buildDevisSubject, buildDevisText, devisSchema, validatePhotos, matchesPhotoType, MAX_PHOTO_BYTES } from "@/lib/devis";

const valid = {
  id: "3f0c8a52-6d0b-4c1e-9a55-2f1f6f0f9b11",
  fullName: "Jean Dupont",
  phone: "06 12 34 56 78",
  email: "jean@example.com",
  service: "Pare-brise",
  description: "Impact sur le pare-brise.",
  vehicle: "",
  registration: "",
  trap: "",
};

describe("demande de devis", () => {
  it("permet un devis sans photos", () => {
    expect(validatePhotos([])).toBeNull();
  });

  it("accepte jusqu’à cinq photos JPG, PNG ou WebP de 5 Mo", () => {
    const photos = ["image/jpeg", "image/png", "image/webp", "image/jpeg", "image/png"].map((type) => ({ type, size: MAX_PHOTO_BYTES }));
    expect(validatePhotos(photos)).toBeNull();
    expect(validatePhotos([...photos, photos[0]!])).not.toBeNull();
  });

  it("refuse les photos vides ou trop volumineuses", () => {
    expect(validatePhotos([{ type: "image/jpeg", size: 0 }])).not.toBeNull();
    expect(validatePhotos([{ type: "image/jpeg", size: MAX_PHOTO_BYTES + 1 }])).not.toBeNull();
  });

  it("refuse les autres formats", () => {
    expect(validatePhotos([{ type: "application/pdf", size: 100 }])).not.toBeNull();
    expect(validatePhotos([{ type: "image/svg+xml", size: 100 }])).not.toBeNull();
  });

  it("vérifie que le contenu correspond au format déclaré", () => {
    expect(matchesPhotoType(new Uint8Array([255, 216, 255]), "image/jpeg")).toBe(true);
    expect(matchesPhotoType(new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), "image/png")).toBe(true);
    expect(matchesPhotoType(new Uint8Array([82, 73, 70, 70, 0, 0, 0, 0, 87, 69, 66, 80]), "image/webp")).toBe(true);
    expect(matchesPhotoType(new Uint8Array([60, 115, 118, 103]), "image/jpeg")).toBe(false);
    expect(matchesPhotoType(new Uint8Array([255, 216, 255]), "image/png")).toBe(false);
  });

  it("accepte une demande sans véhicule ni immatriculation", () => {
    expect(devisSchema.safeParse(valid).success).toBe(true);
  });

  it.each(["fullName", "phone", "email", "service", "description"] as const)(
    "refuse une demande sans %s",
    (field) => {
      expect(devisSchema.safeParse({ ...valid, [field]: "" }).success).toBe(false);
    },
  );

  it("n'accepte que les prestations proposées", () => {
    for (const s of ["Carrosserie", "Mécanique", "Service rapide", "Pare-brise", "Autre"]) {
      expect(devisSchema.safeParse({ ...valid, service: s }).success).toBe(true);
    }
    expect(devisSchema.safeParse({ ...valid, service: "Peinture" }).success).toBe(false);
  });

  it("compose l'objet « Nouvelle demande de devis – [Prestation] – [Nom du client] »", () => {
    expect(buildDevisSubject({ service: "Pare-brise", fullName: "Jean Dupont" })).toBe(
      "Nouvelle demande de devis – Pare-brise – Jean Dupont",
    );
  });

  it("met tous les champs remplis dans le message", () => {
    const text = buildDevisText({
      ...devisSchema.parse({ ...valid, vehicle: "Peugeot 208", registration: "AB-123-CD" }),
    });
    for (const part of [
      "Jean Dupont",
      "06 12 34 56 78",
      "jean@example.com",
      "Pare-brise",
      "Peugeot 208",
      "AB-123-CD",
      "Impact sur le pare-brise.",
    ]) {
      expect(text).toContain(part);
    }
  });
});
