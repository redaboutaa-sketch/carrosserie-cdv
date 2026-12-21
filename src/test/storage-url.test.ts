import { describe, expect, it } from "vitest";

import { publicStorageUrl } from "@/lib/storage-url.server";

const signed = "http://supabase-gateway:8000/storage/v1/object/sign/devis-photos/abc/0.jpg?token=t";

describe("liens publics des photos et vidéos", () => {
  it("remplace l'adresse interne par l'adresse publique", () => {
    const env = {
      SUPABASE_URL: "http://supabase-gateway:8000/",
      SUPABASE_PUBLIC_URL: "https://carrosserie-cdv.fr",
    } as NodeJS.ProcessEnv;
    expect(publicStorageUrl(signed, env)).toBe(
      "https://carrosserie-cdv.fr/storage/v1/object/sign/devis-photos/abc/0.jpg?token=t",
    );
  });

  it("laisse le lien inchangé sans adresse publique configurée", () => {
    const env = { SUPABASE_URL: "http://supabase-gateway:8000" } as NodeJS.ProcessEnv;
    expect(publicStorageUrl(signed, env)).toBe(signed);
  });

  it("ne touche pas un lien d'une autre origine", () => {
    const env = {
      SUPABASE_URL: "http://supabase-gateway:8000",
      SUPABASE_PUBLIC_URL: "https://carrosserie-cdv.fr",
    } as NodeJS.ProcessEnv;
    const other = "http://supabase-gateway:80001/storage/v1/object/sign/x";
    expect(publicStorageUrl(other, env)).toBe(other);
  });
});
