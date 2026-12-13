import { describe, expect, it } from "vitest";

import { buildDevisSubject, buildDevisText, devisSchema } from "@/lib/devis";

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
