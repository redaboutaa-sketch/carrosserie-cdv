import { useRef, useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { CircleAlert, CircleCheck, Loader2, MessageCircle, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { prepareAnalysisImages } from "@/lib/damage-images";
import { DAMAGE_DESCRIPTION_MAX, PRESTATIONS, PHOTO_TYPES, VIDEO_TYPES, buildDevisWhatsAppUrl, devisSchema, validatePhotos, validateVideos } from "@/lib/devis";
import { describeDamage, submitDevis } from "@/lib/devis.functions";
import { cn } from "@/lib/utils";

const EMPTY = {
  fullName: "",
  phone: "",
  email: "",
  service: "",
  description: "",
  vehicle: "",
  registration: "",
  trap: "",
  damageDescription: "",
};
type Fields = typeof EMPTY;
type FieldName = keyof Fields;

const SUCCESS = "Votre demande a bien été envoyée. Notre équipe vous recontactera.";
const FAILURE = "L’envoi a échoué. Réessayez ou appelez-nous au 06 87 09 40 03.";

const DRAFT_FAILURE = "La description n’a pas pu être rédigée. Vous pouvez l’écrire vous-même ou réessayer.";
const DRAFT_NOTHING = "Vos photos et vidéos n’ont pas pu être lues par ce navigateur. Vous pouvez écrire la description vous-même.";
const DRAFT_SKIPPED = "Un fichier n’a pas pu être lu par ce navigateur : il n’a pas été analysé, mais il sera bien joint à votre demande.";

const fieldClass = "h-11 bg-background text-base md:text-base";

export function DevisForm() {
  const send = useServerFn(submitDevis);
  const mutation = useMutation({ mutationFn: send });
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const photoInput = useRef<HTMLInputElement>(null);
  const [videos, setVideos] = useState<File[]>([]);
  const [videoError, setVideoError] = useState<string | null>(null);
  const videoInput = useRef<HTMLInputElement>(null);
  const draft = useServerFn(describeDamage);
  const draftMutation = useMutation({ mutationFn: draft });
  const [drafting, setDrafting] = useState(false);
  const [draftNote, setDraftNote] = useState<{ error: boolean; text: string } | null>(null);
  const [values, setValues] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  // One id per request, kept across retries so a repeat is never sent twice.
  const requestId = useRef<string | null>(null);
  const busy = useRef(false);

  const set = (name: FieldName) => (value: string) => {
    setValues((v) => ({ ...v, [name]: value }));
    if (status === "sent") setStatus("idle");
  };

  async function onDraft() {
    if (drafting || photos.length + videos.length === 0) return;
    setDrafting(true);
    setDraftNote(null);
    try {
      const { images, skipped } = await prepareAnalysisImages(photos, videos);
      if (images.length === 0) {
        setDraftNote({ error: true, text: DRAFT_NOTHING });
        return;
      }
      const payload = new FormData();
      payload.set("vehicle", values.vehicle);
      payload.set("trap", values.trap);
      images.forEach((image, index) => payload.append("images", image, `image-${index}.jpg`));
      const result = await draftMutation.mutateAsync({ data: payload });
      if (result.ok) {
        set("damageDescription")(result.text);
        setDraftNote(skipped > 0 ? { error: false, text: DRAFT_SKIPPED } : null);
      } else {
        setDraftNote({ error: true, text: DRAFT_FAILURE });
      }
    } catch {
      setDraftNote({ error: true, text: DRAFT_FAILURE });
    } finally {
      setDrafting(false);
    }
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy.current) return;
    requestId.current ??= crypto.randomUUID();
    const parsed = devisSchema.safeParse({ id: requestId.current, ...values });
    const invalidPhotos = validatePhotos(photos);
    setPhotoError(invalidPhotos);
    const invalidVideos = validateVideos(videos);
    setVideoError(invalidVideos);
    if (!parsed.success) {
      const next: Partial<Record<FieldName, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === "string" && key in EMPTY) next[key as FieldName] ??= issue.message;
      }
      setErrors(next);
      setStatus("idle");
      return;
    }
    if (invalidPhotos || invalidVideos) return;
    setErrors({});
    busy.current = true;
    setStatus("sending");
    try {
      const payload = new FormData();
      for (const [key, value] of Object.entries(parsed.data)) payload.set(key, value);
      for (const photo of photos) payload.append("photos", photo);
      for (const video of videos) payload.append("videos", video);
      const result = await mutation.mutateAsync({ data: payload });
      if (result.ok) {
        requestId.current = null;
        setValues(EMPTY);
        setPhotos([]);
        if (photoInput.current) photoInput.current.value = "";
        setVideos([]);
        setVideoError(null);
        if (videoInput.current) videoInput.current.value = "";
        setDraftNote(null);
        setStatus("sent");
      } else {
        setStatus("failed");
      }
    } catch {
      setStatus("failed");
    } finally {
      busy.current = false;
    }
  }

  const err = (name: FieldName) =>
    errors[name] ? (
      <p id={`${name}-erreur`} className="mt-1.5 text-sm text-destructive">
        {errors[name]}
      </p>
    ) : null;
  const aria = (name: FieldName) =>
    errors[name] ? { "aria-invalid": true, "aria-describedby": `${name}-erreur` } : {};

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <p className="text-sm text-muted-foreground">
        Les champs marqués d’un <span className="text-primary-glow">*</span> sont obligatoires.
      </p>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Label htmlFor="fullName">
            Nom et prénom <span className="text-primary-glow">*</span>
          </Label>
          <Input
            id="fullName"
            autoComplete="name"
            maxLength={100}
            className={cn(fieldClass, "mt-2")}
            value={values.fullName}
            onChange={(e) => set("fullName")(e.target.value)}
            {...aria("fullName")}
          />
          {err("fullName")}
        </div>
        <div>
          <Label htmlFor="phone">
            Téléphone <span className="text-primary-glow">*</span>
          </Label>
          <Input
            id="phone"
            type="tel"
            autoComplete="tel"
            maxLength={20}
            className={cn(fieldClass, "mt-2")}
            value={values.phone}
            onChange={(e) => set("phone")(e.target.value)}
            {...aria("phone")}
          />
          {err("phone")}
        </div>
        <div>
          <Label htmlFor="email">
            E-mail <span className="text-primary-glow">*</span>
          </Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            maxLength={255}
            className={cn(fieldClass, "mt-2")}
            value={values.email}
            onChange={(e) => set("email")(e.target.value)}
            {...aria("email")}
          />
          {err("email")}
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="service">
            Prestation souhaitée <span className="text-primary-glow">*</span>
          </Label>
          <select
            id="service"
            className={cn(
              "mt-2 block h-11 w-full rounded-md border border-input bg-background px-3 text-base focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-hidden",
            )}
            value={values.service}
            onChange={(e) => set("service")(e.target.value)}
            {...aria("service")}
          >
            <option value="">Choisir une prestation</option>
            {PRESTATIONS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          {err("service")}
        </div>
        <div>
          <Label htmlFor="vehicle">Marque et modèle du véhicule</Label>
          <Input
            id="vehicle"
            maxLength={100}
            className={cn(fieldClass, "mt-2")}
            value={values.vehicle}
            onChange={(e) => set("vehicle")(e.target.value)}
            {...aria("vehicle")}
          />
          {err("vehicle")}
        </div>
        <div>
          <Label htmlFor="registration">Immatriculation</Label>
          <Input
            id="registration"
            maxLength={20}
            className={cn(fieldClass, "mt-2 uppercase")}
            value={values.registration}
            onChange={(e) => set("registration")(e.target.value)}
            {...aria("registration")}
          />
          {err("registration")}
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="description">
            Description de la demande <span className="text-primary-glow">*</span>
          </Label>
          <Textarea
            id="description"
            rows={6}
            maxLength={2000}
            className="mt-2 bg-background text-base md:text-base"
            value={values.description}
            onChange={(e) => set("description")(e.target.value)}
            {...aria("description")}
          />
          {err("description")}
        </div>
      </div>

      <div>
        <Label htmlFor="photos">Photos du véhicule (facultatif)</Label>
        <p id="photos-aide" className="mt-2 text-sm text-muted-foreground">
          Jusqu’à 5 photos, 5 Mo par photo. Formats JPG, PNG ou WebP.
          Les photos restent privées et accompagnent votre demande.
        </p>
        <Input
          ref={photoInput}
          id="photos"
          type="file"
          accept={PHOTO_TYPES.join(",")}
          multiple
          disabled={status === "sending"}
          aria-describedby={photoError ? "photos-aide photos-erreur" : "photos-aide"}
          aria-invalid={!!photoError}
          className="mt-3 h-auto min-h-11 cursor-pointer bg-background py-3 text-sm"
          onChange={(e) => {
            const next = [...photos, ...Array.from(e.target.files ?? [])];
            const error = validatePhotos(next);
            setPhotoError(error);
            if (!error) {
              setPhotos(next);
              if (status === "sent") setStatus("idle");
            }
            e.target.value = "";
          }}
        />
        {photoError ? <p id="photos-erreur" role="alert" className="mt-2 text-sm text-destructive">{photoError}</p> : null}
        {photos.length > 0 ? (
          <ul aria-label="Photos sélectionnées" className="mt-3 space-y-2">
            {photos.map((photo, index) => (
              <li key={`${photo.name}-${index}`} className="flex items-center gap-3 rounded-md border border-border p-3">
                <span className="min-w-0 flex-1 break-all text-sm">{photo.name} <span className="text-muted-foreground">({(photo.size / 1024 / 1024).toFixed(1)} Mo)</span></span>
                <Button type="button" variant="outline" size="sm" disabled={status === "sending"}
                  aria-label={`Retirer ${photo.name}`}
                  onClick={() => { setPhotos((current) => current.filter((_, i) => i !== index)); setPhotoError(null); }}>
                  Retirer
                </Button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div>
        <Label htmlFor="videos">Vidéos du véhicule (facultatif)</Label>
        <p id="videos-aide" className="mt-2 text-sm text-muted-foreground">
          Jusqu’à 2 vidéos, 20 Mo par vidéo. Formats MP4 ou MOV.
          Les vidéos restent privées et accompagnent votre demande par des liens valables 7 jours.
          L’envoi peut prendre plus de temps selon votre connexion.
        </p>
        <Input
          ref={videoInput}
          id="videos"
          type="file"
          accept={`${VIDEO_TYPES.join(",")},.mp4,.mov`}
          multiple
          disabled={status === "sending"}
          aria-describedby={videoError ? "videos-aide videos-erreur" : "videos-aide"}
          aria-invalid={!!videoError}
          className="mt-3 h-auto min-h-11 cursor-pointer bg-background py-3 text-sm"
          onChange={(e) => {
            const next = [...videos, ...Array.from(e.target.files ?? [])];
            const error = validateVideos(next);
            setVideoError(error);
            if (!error) {
              setVideos(next);
              if (status === "sent") setStatus("idle");
            }
            e.target.value = "";
          }}
        />
        {videoError ? <p id="videos-erreur" role="alert" className="mt-2 text-sm text-destructive">{videoError}</p> : null}
        {videos.length > 0 ? (
          <ul aria-label="Vidéos sélectionnées" className="mt-3 space-y-2">
            {videos.map((video, index) => (
              <li key={`${video.name}-${index}`} className="flex items-center gap-3 rounded-md border border-border p-3">
                <span className="min-w-0 flex-1 break-all text-sm">{video.name} <span className="text-muted-foreground">({(video.size / 1024 / 1024).toFixed(1)} Mo)</span></span>
                <Button type="button" variant="outline" size="sm" disabled={status === "sending"}
                  aria-label={`Retirer ${video.name}`}
                  onClick={() => { setVideos((current) => current.filter((_, i) => i !== index)); setVideoError(null); }}>
                  Retirer
                </Button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="rounded-md border border-border p-4">
        <Label htmlFor="damageDescription">Description des dommages (facultatif)</Label>
        <p id="damageDescription-aide" className="mt-2 text-sm text-muted-foreground">
          Ajoutez des photos ou des vidéos, puis laissez-nous rédiger une description des dommages visibles.
          Vos images sont analysées automatiquement par une intelligence artificielle. Relisez le texte et corrigez-le
          avant l’envoi : il sera joint à votre demande.
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-3 h-auto min-h-11 w-full py-2 whitespace-normal sm:w-auto"
          disabled={drafting || status === "sending" || photos.length + videos.length === 0}
          onClick={onDraft}
        >
          {drafting ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Sparkles aria-hidden="true" />}
          {drafting
            ? "Analyse de vos images en cours…"
            : values.damageDescription
              ? "Rédiger à nouveau la description"
              : "Rédiger la description des dommages"}
        </Button>
        <div aria-live="polite">
          {draftNote ? (
            <p role={draftNote.error ? "alert" : undefined} className={cn("mt-2 text-sm", draftNote.error ? "text-destructive" : "text-muted-foreground")}>
              {draftNote.text}
            </p>
          ) : null}
        </div>
        <Textarea
          id="damageDescription"
          rows={5}
          maxLength={DAMAGE_DESCRIPTION_MAX}
          disabled={drafting}
          className="mt-3 bg-background text-base md:text-base"
          value={values.damageDescription}
          onChange={(e) => set("damageDescription")(e.target.value)}
          aria-describedby={errors.damageDescription ? "damageDescription-aide damageDescription-erreur" : "damageDescription-aide"}
          aria-invalid={!!errors.damageDescription}
        />
        {err("damageDescription")}
      </div>

      {/* Hidden from people; bots that fill it are stored but never e-mailed. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="site-web">Site web</label>
        <input
          id="site-web"
          tabIndex={-1}
          autoComplete="off"
          value={values.trap}
          onChange={(e) => set("trap")(e.target.value)}
        />
      </div>

      <Button type="submit" size="lg" className="h-12 w-full text-base" disabled={status === "sending" || drafting}>
        {status === "sending" ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
        Envoyer ma demande de devis
      </Button>

      <div className="space-y-2">
        <Button asChild variant="outline" size="lg" className="h-auto min-h-12 w-full whitespace-normal py-3 text-base">
          <a href={buildDevisWhatsAppUrl(values)} target="_blank" rel="noopener noreferrer" aria-describedby="whatsapp-aide">
            <MessageCircle aria-hidden="true" />
            Envoyer mon devis par WhatsApp
          </a>
        </Button>
        <p id="whatsapp-aide" className="text-sm text-muted-foreground">
          WhatsApp s’ouvre avec les informations saisies et la description des dommages.
          Vérifiez le message puis appuyez sur Envoyer dans WhatsApp.
          Les photos et vidéos sélectionnées ici ne sont pas transférées : ajoutez-les directement dans la conversation.
          Ce lien n’envoie pas le formulaire par e-mail.
        </p>
      </div>

      <div aria-live="polite">
        {status === "sent" ? (
          <p className="flex items-start gap-2 rounded-md border border-success/50 bg-success/10 p-4 text-sm">
            <CircleCheck className="mt-0.5 size-5 shrink-0 text-success" aria-hidden="true" />
            {SUCCESS}
          </p>
        ) : null}
        {status === "failed" ? (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-md border border-destructive/50 bg-destructive/10 p-4 text-sm"
          >
            <CircleAlert className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
            {FAILURE}
          </p>
        ) : null}
      </div>
    </form>
  );
}
