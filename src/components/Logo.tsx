import logoFull from "@/assets/logo-full.png.asset.json";
import logoHeader from "@/assets/logo-header.png.asset.json";

// The garage's logo, with its background removed so it sits on the black page without a frame.
// "header": car and name only, readable at small sizes. "full": with the tagline and chevron.
export function Logo({ variant = "header" }: { variant?: "header" | "full" }) {
  if (variant === "full") {
    return (
      <img
        src={logoFull.url}
        alt="Carrosserie de Vendeville"
        width={954}
        height={480}
        loading="lazy"
        className="h-auto w-64 max-w-full"
      />
    );
  }
  return (
    <img
      src={logoHeader.url}
      alt="Carrosserie de Vendeville"
      width={584}
      height={200}
      className="h-14 w-auto sm:h-16"
    />
  );
}
