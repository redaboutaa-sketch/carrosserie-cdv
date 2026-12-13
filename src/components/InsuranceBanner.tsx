import { ShieldCheck } from "lucide-react";

import { INSURANCE } from "@/lib/site";

export function InsuranceBanner() {
  return (
    <section aria-labelledby="sinistre-titre" className="border-y border-primary/40 bg-primary/10">
      <div className="mx-auto grid max-w-7xl grid-cols-[auto_minmax(0,1fr)] items-center gap-4 px-4 py-6 sm:px-6">
        <ShieldCheck className="size-10 shrink-0 text-primary-glow" aria-hidden="true" />
        <div className="min-w-0">
          <h2 id="sinistre-titre" className="text-2xl font-bold sm:text-3xl">
            {INSURANCE.title}
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">{INSURANCE.text}</p>
        </div>
      </div>
    </section>
  );
}
