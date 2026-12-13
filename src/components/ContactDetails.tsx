import { Clock, Mail, MapPin, Navigation, Phone } from "lucide-react";

import { SITE } from "@/lib/site";

export function ContactDetails() {
  return (
    <ul className="space-y-5 text-sm">
      <li className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
        <MapPin className="mt-0.5 size-5 shrink-0 text-primary-glow" aria-hidden="true" />
        <div className="min-w-0">
          <p className="font-semibold">Adresse</p>
          <p className="text-muted-foreground">
            {SITE.street}, {SITE.city}
          </p>
          <a
            href={SITE.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-flex items-center gap-1.5 font-semibold text-primary-glow hover:underline"
          >
            <Navigation className="size-4" aria-hidden="true" />
            Itinéraire
          </a>
        </div>
      </li>
      <li className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
        <Clock className="mt-0.5 size-5 shrink-0 text-primary-glow" aria-hidden="true" />
        <div className="min-w-0">
          <p className="font-semibold">Horaires</p>
          <p className="text-muted-foreground">{SITE.hours}</p>
        </div>
      </li>
      <li className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
        <Phone className="mt-0.5 size-5 shrink-0 text-primary-glow" aria-hidden="true" />
        <div className="min-w-0">
          <p className="font-semibold">Téléphone</p>
          <a href={SITE.phoneHref} className="text-muted-foreground hover:text-foreground">
            {SITE.phoneDisplay}
          </a>
        </div>
      </li>
      <li className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
        <Mail className="mt-0.5 size-5 shrink-0 text-primary-glow" aria-hidden="true" />
        <div className="min-w-0">
          <p className="font-semibold">E-mail</p>
          <p className="break-all text-muted-foreground">{SITE.email}</p>
        </div>
      </li>
    </ul>
  );
}
