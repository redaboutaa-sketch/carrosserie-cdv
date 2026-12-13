import { ShieldCheck } from "lucide-react";

import { INSURANCE } from "@/lib/site";

export function InsuranceBanner() {
  const separator = INSURANCE.text.indexOf(" Nous");
  return (
    <section aria-labelledby="sinistre-titre" className="insurance-banner bg-insurance">
      <div className="mx-auto grid max-w-7xl grid-cols-[auto_minmax(0,1fr)] items-center gap-5 px-5 py-5 sm:gap-8 sm:px-20">
        <ShieldCheck className="size-14 shrink-0 text-primary sm:size-24" strokeWidth={1.8} aria-hidden="true" />
        <div className="min-w-0">
          <h2 id="sinistre-titre" className="text-2xl font-bold sm:text-4xl">
            {INSURANCE.title}
          </h2>
          <p className="mt-1 text-lg font-bold text-insurance-highlight sm:text-2xl">{INSURANCE.text.slice(0, separator)}</p>
          <p className="mt-0.5 text-base font-medium sm:text-xl">{INSURANCE.text.slice(separator).trim()}</p>
        </div>
      </div>
    </section>
  );
}
