import { z } from "zod";
import { SITE } from "./site";

export const PRESTATIONS = ["Carrosserie", "Mécanique", "Service rapide", "Pare-brise", "Autre"] as const;

export const MAX_PHOTOS = 5;
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export const MAX_VIDEOS = 2;
export const MAX_VIDEO_BYTES = 20 * 1024 * 1024;
export const VIDEO_TYPES = ["video/mp4", "video/quicktime"] as const;

// The damage description is drafted from reduced JPEG copies made in the browser:
// one per photo and a few still frames per video.
export const FRAMES_PER_VIDEO = 3;
export const MAX_ANALYSIS_IMAGES = MAX_PHOTOS + MAX_VIDEOS * FRAMES_PER_VIDEO;
export const MAX_ANALYSIS_IMAGE_BYTES = 700 * 1024;
export const DAMAGE_DESCRIPTION_MAX = 1500;

export function validateAnalysisImages(images: readonly { size: number; type: string }[]): string | null {
  if (images.length === 0) return "Ajoutez au moins une photo ou une vidéo.";
  if (images.length > MAX_ANALYSIS_IMAGES) return "Trop d’images à analyser.";
  for (const image of images) {
    if (image.type !== "image/jpeg" || image.size <= 0 || image.size > MAX_ANALYSIS_IMAGE_BYTES) return "Image à analyser invalide.";
  }
  return null;
}

export function parseDamageForm(d: unknown) {
  if (!(d instanceof FormData)) throw new Error("Formulaire invalide.");
  const entries = d.getAll("images");
  if (entries.some((p) => !(p instanceof File))) throw new Error("Image invalide.");
  const images = entries.filter((p): p is File => p instanceof File);
  const error = validateAnalysisImages(images);
  if (error) throw new Error(error);
  const fields = damageFieldsSchema.parse({ vehicle: d.get("vehicle") ?? "", trap: d.get("trap") ?? "" });
  return { ...fields, images };
}

export function validateVideos(videos: readonly { size: number; type: string }[]): string | null {
  if (videos.length > MAX_VIDEOS) return "Vous pouvez joindre 2 vidéos maximum.";
  for (const video of videos) {
    if (!VIDEO_TYPES.some((type) => type === video.type)) return "Choisissez des vidéos MP4 ou MOV.";
    if (video.size <= 0 || video.size > MAX_VIDEO_BYTES) return "Chaque vidéo doit faire entre 1 octet et 20 Mo.";
  }
  return null;
}

export function matchesVideoType(bytes: Uint8Array, type: string): boolean {
  if (bytes.length < 16) return false;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const boxSize = view.getUint32(0);
  const text = (start: number) => String.fromCharCode(...bytes.slice(start, start + 4));
  if (text(4) !== "ftyp" || boxSize < 16 || boxSize % 4 !== 0) return false;
  const brands = [text(8)];
  for (let i = 16; i + 4 <= Math.min(boxSize, bytes.length); i += 4) brands.push(text(i));
  if (type === "video/quicktime") return brands.includes("qt  ");
  if (type === "video/mp4") return brands.some((brand) => ["isom", "iso2", "iso4", "iso5", "iso6", "mp41", "mp42", "avc1", "M4V "].includes(brand));
  return false;
}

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
  const videos = d.getAll("videos").filter((p): p is File => p instanceof File && p.name !== "");
  if (d.getAll("videos").some((p) => !(p instanceof File))) throw new Error("Vidéo invalide.");
  const videoError = validateVideos(videos);
  if (videoError) throw new Error(videoError);
  return { ...fields, photos, videos };
}

// Single-line text: no line breaks or control characters (these values go into an e-mail subject).
// eslint-disable-next-line no-control-regex
const NO_CONTROL = /^[^\u0000-\u001f\u007f]*$/;

const damageFieldsSchema = z.object({
  vehicle: z.string().trim().max(100).regex(NO_CONTROL),
  trap: z.string().max(200),
});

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
  // Drafted by a model from the customer's photos and videos, then reviewed by the customer.
  damageDescription: z.string().trim().max(DAMAGE_DESCRIPTION_MAX, "1500 caractères maximum."),
  // Hidden field a person leaves empty.
  trap: z.string().max(200),
});

export type DevisInput = z.infer<typeof devisSchema>;

type DevisMessageInput = Omit<DevisInput, "id" | "trap" | "service"> & { service: string };

export function buildDevisWhatsAppUrl(d: DevisMessageInput): string {
  const text = `Bonjour, je souhaite un devis pour mon véhicule.\n\n${buildDevisText(d)}`;
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

export function buildDevisSubject(d: Pick<DevisInput, "service" | "fullName">): string {
  return `Nouvelle demande de devis – ${d.service} – ${d.fullName}`;
}

export function buildDevisText(d: DevisMessageInput): string {
  const lines = [
    `Nom et prénom : ${d.fullName}`,
    `Téléphone : ${d.phone}`,
    `E-mail : ${d.email}`,
    `Prestation souhaitée : ${d.service}`,
  ];
  if (d.vehicle) lines.push(`Marque et modèle : ${d.vehicle}`);
  if (d.registration) lines.push(`Immatriculation : ${d.registration}`);
  lines.push("", "Description de la demande :", d.description);
  if (d.damageDescription) {
    lines.push(
      "",
      "Description des dommages (rédigée automatiquement d’après les photos et vidéos, relue par le client) :",
      d.damageDescription,
    );
  }
  return lines.join("\n");
}
