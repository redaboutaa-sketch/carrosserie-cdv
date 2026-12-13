import { useRef, useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CircleAlert, CircleCheck, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PRESTATIONS, devisSchema } from "@/lib/devis";
import { submitDevis } from "@/lib/devis.functions";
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
};
type Fields = typeof EMPTY;
type FieldName = keyof Fields;

const SUCCESS = "Votre demande a bien été envoyée. Notre équipe vous recontactera.";
const FAILURE = "L’envoi a échoué. Réessayez ou appelez-nous au 06 87 09 40 03.";

const fieldClass = "h-11 bg-background text-base md:text-base";

export function DevisForm() {
  const send = useServerFn(submitDevis);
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

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy.current) return;
    requestId.current ??= crypto.randomUUID();
    const parsed = devisSchema.safeParse({ id: requestId.current, ...values });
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
    setErrors({});
    busy.current = true;
    setStatus("sending");
    try {
      const result = await send({ data: parsed.data });
      if (result.ok) {
        requestId.current = null;
        setValues(EMPTY);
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

      <Button type="submit" size="lg" className="h-12 w-full text-base" disabled={status === "sending"}>
        {status === "sending" ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
        Envoyer ma demande de devis
      </Button>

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
