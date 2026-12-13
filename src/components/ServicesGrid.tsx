import { Car, Timer, Wrench } from "lucide-react";

import { SERVICES, type ServiceKey } from "@/lib/site";

function WindshieldIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M5.5 6.5c4.2-1.3 8.8-1.3 13 0l2.5 9c-6 1.6-12 1.6-18 0z" />
      <path d="M12 17.5l3-6" />
      <path d="M8 13l1.5-3" />
    </svg>
  );
}

function ServiceIcon({ name }: { name: ServiceKey }) {
  const cls = "service-icon size-9 text-primary";
  if (name === "carrosserie") return <Car className={cls} aria-hidden="true" />;
  if (name === "mecanique") return <Wrench className={cls} aria-hidden="true" />;
  if (name === "rapide") return <Timer className={cls} aria-hidden="true" />;
  return <WindshieldIcon className={cls} />;
}

export function ServicesGrid({ compact = false }: { compact?: boolean }) {
  return (
    <ul className={compact ? "compact-services grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-4" : "grid gap-4 sm:grid-cols-2 lg:grid-cols-4"}>
      {SERVICES.map((s) => (
        <li
          key={s.key}
          className={compact ? "flex flex-col items-center text-center" : "rounded-lg border border-border bg-card p-6 transition-colors hover:border-primary/60"}
        >
          <ServiceIcon name={s.key} />
          <h3 className={compact ? "mt-2 text-lg font-bold sm:text-2xl" : "mt-5 text-2xl font-bold"}>{s.title}</h3>
          {!compact && <p className="mt-2 text-sm text-muted-foreground">{s.text}</p>}
        </li>
      ))}
    </ul>
  );
}
