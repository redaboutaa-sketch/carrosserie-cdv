import logoFull from "@/assets/logo-full.png.asset.json";
import logoHeader from "@/assets/logo-header.png.asset.json";

// The garage's logo, with its background removed so it sits on the black page without a frame.
// "header": car and name only, readable at small sizes. "full": with the tagline and chevron.
// "full" is served as WebP (public/images, 256/384/512 px wide) with the original PNG as fallback.
// `eager`: the logo is above the fold (site header), so it must not be lazy-loaded.
export function Logo({ variant = "header", eager = false }: { variant?: "header" | "full"; eager?: boolean }) {
  if (variant === "full") {
    return (
      <picture>
        <source
          type="image/webp"
          srcSet="/images/logo-carrosserie-de-vendeville-256.webp 256w, /images/logo-carrosserie-de-vendeville-384.webp 384w, /images/logo-carrosserie-de-vendeville-512.webp 512w"
          sizes="256px"
        />
        <img
          src={logoFull.url}
          alt="Carrosserie de Vendeville"
          width={954}
          height={480}
          loading={eager ? "eager" : "lazy"}
          // Never compete with the hero photo (the LCP element) for bandwidth.
          fetchPriority="low"
          decoding="async"
          className="h-auto w-64 max-w-full"
        />
      </picture>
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
