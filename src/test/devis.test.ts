import { describe, expect, it } from "vitest";

import { buildDevisWhatsAppUrl, buildDevisSubject, buildDevisText, devisSchema, validatePhotos, matchesPhotoType, MAX_PHOTO_BYTES, validateVideos, MAX_VIDEO_BYTES, validateAnalysisImages, MAX_ANALYSIS_IMAGES, MAX_ANALYSIS_IMAGE_BYTES, matchesVideoType, parseDevisForm } from "@/lib/devis";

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
  damageDescription: "",
};

describe("demande de devis", () => {
  it("prépare le devis et les dommages dans un lien WhatsApp sans exposer le champ anti-spam", () => {
    const fields = { ...valid, description: "Choc & rayures à l’avant", damageDescription: "Aile abîmée", trap: "secret-antispam" };
    const url = new URL(buildDevisWhatsAppUrl(fields));
    expect(url.origin).toBe("https://wa.me");
    expect(url.pathname).toBe("/33687094003");
    const text = url.searchParams.get("text");
    expect(text).toContain("Jean Dupont");
    expect(text).toContain("Choc & rayures à l’avant");
    expect(text).toContain("Aile abîmée");
    expect(text).not.toContain("secret-antispam");
  });

  it("permet un devis sans vidéos", () => {
    expect(validateVideos([])).toBeNull();
  });

  it("accepte deux vidéos MP4 ou MOV de 20 Mo chacune", () => {
    expect(validateVideos([{ type: "video/mp4", size: MAX_VIDEO_BYTES }, { type: "video/quicktime", size: MAX_VIDEO_BYTES }])).toBeNull();
  });

  it("refuse une troisième vidéo", () => {
    expect(validateVideos(Array.from({ length: 3 }, () => ({ type: "video/mp4", size: 100 })))).toBe("Vous pouvez joindre 2 vidéos maximum.");
  });

  it("refuse les vidéos vides ou dépassant 20 Mo", () => {
    expect(validateVideos([{ type: "video/mp4", size: 0 }])).not.toBeNull();
    expect(validateVideos([{ type: "video/mp4", size: MAX_VIDEO_BYTES + 1 }])).not.toBeNull();
  });

  it("refuse les formats vidéo autres que MP4 et MOV", () => {
    expect(validateVideos([{ type: "video/webm", size: 100 }])).not.toBeNull();
    expect(validateVideos([{ type: "application/pdf", size: 100 }])).not.toBeNull();
  });

  it("contrôle les signatures MP4 et MOV et refuse les fichiers déguisés", () => {
    const header = (brand: string) => new Uint8Array([0, 0, 0, 20, ...Array.from(`ftyp${brand}`, (c) => c.charCodeAt(0)), 0, 0, 0, 0, ...Array.from(brand, (c) => c.charCodeAt(0))]);
    expect(matchesVideoType(header("isom"), "video/mp4")).toBe(true);
    expect(matchesVideoType(header("qt  "), "video/quicktime")).toBe(true);
    expect(matchesVideoType(header("qt  "), "video/mp4")).toBe(false);
    expect(matchesVideoType(header("isom"), "video/quicktime")).toBe(false);
    expect(matchesVideoType(header("avif"), "video/mp4")).toBe(false);
    expect(matchesVideoType(new Uint8Array([60, 115, 118, 103]), "video/mp4")).toBe(false);
  });

  it("valide les limites vidéo aussi lors de la réception du formulaire", () => {
    const data = new FormData();
    for (const [key, value] of Object.entries(valid)) data.set(key, value);
    expect(parseDevisForm(data).videos).toEqual([]);
    data.append("videos", "pas un fichier");
    expect(() => parseDevisForm(data)).toThrow("Vidéo invalide.");
  });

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

  it("joint la description des dommages au message quand elle existe", () => {
    const text = buildDevisText({ ...devisSchema.parse(valid), damageDescription: "Rayure sur l’aile avant gauche." });
    expect(text).toContain("Description des dommages");
    expect(text).toContain("Rayure sur l’aile avant gauche.");
    expect(buildDevisText(devisSchema.parse(valid))).not.toContain("Description des dommages");
  });

  it("limite la description des dommages à 1500 caractères", () => {
    expect(devisSchema.safeParse({ ...valid, damageDescription: "a".repeat(1500) }).success).toBe(true);
    expect(devisSchema.safeParse({ ...valid, damageDescription: "a".repeat(1501) }).success).toBe(false);
  });

  it("n’analyse que des images JPEG réduites, de 1 à 11", () => {
    const image = { type: "image/jpeg", size: 1000 };
    expect(validateAnalysisImages([])).not.toBeNull();
    expect(validateAnalysisImages(Array.from({ length: MAX_ANALYSIS_IMAGES }, () => image))).toBeNull();
    expect(validateAnalysisImages(Array.from({ length: MAX_ANALYSIS_IMAGES + 1 }, () => image))).not.toBeNull();
    expect(validateAnalysisImages([{ type: "image/png", size: 1000 }])).not.toBeNull();
    expect(validateAnalysisImages([{ type: "image/jpeg", size: MAX_ANALYSIS_IMAGE_BYTES + 1 }])).not.toBeNull();
  });
});
