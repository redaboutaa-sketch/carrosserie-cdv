import { z } from "zod";

export const PRESTATIONS = ["Carrosserie", "Mécanique", "Service rapide", "Pare-brise", "Autre"] as const;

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
