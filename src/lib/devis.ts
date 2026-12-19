import { z } from "zod";

export const PRESTATIONS = ["Carrosserie", "Mécanique", "Service rapide", "Pare-brise", "Autre"] as const;

export const MAX_PHOTOS = 5;
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export function validatePhotos(photos: readonly { size: number; type: string }[]): string | null {
  if (photos.length > MAX_PHOTOS) return "Vous pouvez joindre 5 photos maximum.";
  for (const photo of photos) {
    if (!PHOTO_TYPES.some((type) => type === photo.type)) return "Choisissez des photos JPG, PNG ou WebP.";
    if (photo.size <= 0 || photo.size > MAX_PHOTO_BYTES) return "Chaque photo doit faire entre 1 octet et 5 Mo.";
  }
  return null;
}

export function matchesPhotoType(bytes: Uint8Array, type: string): boolean {
  if (type === "image/jpeg") return bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  if (type === "image/png") return [137, 80, 78, 71, 13, 10, 26, 10].every((value, i) => bytes[i] === value);
  if (type === "image/webp") {
    return [82, 73, 70, 70].every((value, i) => bytes[i] === value)
      && [87, 69, 66, 80].every((value, i) => bytes[i + 8] === value);
  }
  return false;
}

export function parseDevisForm(d: unknown) {
  if (!(d instanceof FormData)) throw new Error("Formulaire invalide.");
  const fields = devisSchema.parse(Object.fromEntries(d.entries()));
  const photos = d.getAll("photos").filter((p): p is File => p instanceof File && p.name !== "");
  if (d.getAll("photos").some((p) => !(p instanceof File))) throw new Error("Photo invalide.");
  const error = validatePhotos(photos);
  if (error) throw new Error(error);
  return { ...fields, photos };
}

// Single-line text: no line breaks or control characters (these values go into an e-mail subject).
// eslint-disable-next-line no-control-regex
const NO_CONTROL = /^[^\u0000-\u001f\u007f]*$/;

export const devisSchema = z.object({
  id: z.uuid(),
  fullName: z
    .string()
    .trim()
    .min(2, "Indiquez votre nom et prénom.")
    .max(100, "100 caractères maximum.")
    .regex(NO_CONTROL, "Caractères non autorisés."),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9][0-9 .()-]{7,19}$/, "Indiquez un numéro de téléphone valide."),
  email: z.email("Indiquez une adresse e-mail valide.").max(255, "255 caractères maximum."),
  service: z.enum(PRESTATIONS, "Choisissez une prestation."),
  description: z
    .string()
    .trim()
    .min(1, "Décrivez votre demande.")
    .max(2000, "2000 caractères maximum."),
  vehicle: z.string().trim().max(100, "100 caractères maximum.").regex(NO_CONTROL),
  registration: z.string().trim().max(20, "20 caractères maximum.").regex(NO_CONTROL),
  // Hidden field a person leaves empty.
  trap: z.string().max(200),
});

export type DevisInput = z.infer<typeof devisSchema>;

export function buildDevisSubject(d: Pick<DevisInput, "service" | "fullName">): string {
  return `Nouvelle demande de devis – ${d.service} – ${d.fullName}`;
}

export function buildDevisText(d: DevisInput): string {
  const lines = [
    `Nom et prénom : ${d.fullName}`,
    `Téléphone : ${d.phone}`,
    `E-mail : ${d.email}`,
    `Prestation souhaitée : ${d.service}`,
  ];
  if (d.vehicle) lines.push(`Marque et modèle : ${d.vehicle}`);
  if (d.registration) lines.push(`Immatriculation : ${d.registration}`);
  lines.push("", "Description de la demande :", d.description);
  return lines.join("\n");
}
