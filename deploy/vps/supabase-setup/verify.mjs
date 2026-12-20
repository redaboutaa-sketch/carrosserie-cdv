// Vérifie de bout en bout, avec la clé service de runtime.env, ce que fait submitDevis :
// insertion, envoi photo, lien signé, refus d'accès anonyme. Supprime ensuite ses données de test.
// Lancé dans l'image de production : voir verify.sh
import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const anonKey = process.env.SUPABASE_ANON_KEY;
if (!url || !key) { console.error("SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY manquants"); process.exit(1); }

const isNew = (k) => k.startsWith("sb_publishable_") || k.startsWith("sb_secret_");
const mk = (k) => createClient(url, k, {
  auth: { persistSession: false, autoRefreshToken: false },
  global: { fetch: (i, init = {}) => { const h = new Headers(init.headers); if (isNew(k) && h.get("Authorization") === `Bearer ${k}`) h.delete("Authorization"); h.set("apikey", k); return fetch(i, { ...init, headers: h }); } },
});
const admin = mk(key);
const id = crypto.randomUUID();
let fail = 0;
const check = (ok, msg) => { console.log(`  ${ok ? "OK" : "KO"}  ${msg}`); if (!ok) fail = 1; };

try {
  const ins = await admin.from("quote_requests").insert({ id, full_name: "TEST DEPLOIEMENT", phone: "0000000000", email: "test@example.invalid", service: "test", description: "Ligne de test supprimée automatiquement", flagged_spam: true });
  check(!ins.error, `insertion quote_requests ${ins.error ? ins.error.message : ""}`);

  // PNG 1x1 valide
  const png = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="), (c) => c.charCodeAt(0));
  const up = await admin.storage.from("devis-photos").upload(`${id}/0.png`, new Blob([png], { type: "image/png" }), { contentType: "image/png", upsert: true });
  check(!up.error, `envoi photo devis-photos ${up.error ? up.error.message : ""}`);

  const upd = await admin.from("quote_requests").update({ photo_paths: [`${id}/0.png`] }).eq("id", id);
  check(!upd.error, `mise à jour photo_paths ${upd.error ? upd.error.message : ""}`);

  const signed = await admin.storage.from("devis-photos").createSignedUrl(`${id}/0.png`, 60);
  check(!signed.error && !!signed.data, "création lien signé");
  if (signed.data) {
    const r = await fetch(signed.data.signedUrl);
    check(r.ok, `téléchargement via lien signé interne (${r.status})`);
    const pub = process.env.SUPABASE_PUBLIC_URL;
    if (pub) {
      const publicUrl = pub.replace(/\/+$/, "") + signed.data.signedUrl.slice(url.replace(/\/+$/, "").length);
      const p = await fetch(publicUrl);
      const bytes = new Uint8Array(await p.arrayBuffer());
      check(p.ok && bytes.length === png.length, `téléchargement via lien signé PUBLIC ${new URL(publicUrl).origin} (${p.status})`);
      const noToken = await fetch(publicUrl.split("?")[0]);
      check(noToken.status >= 400, `lien public sans jeton refusé (${noToken.status})`);
      const listing = await fetch(pub.replace(/\/+$/, "") + "/storage/v1/bucket");
      check(listing.status === 404 || listing.status >= 400, `API de stockage non exposée publiquement (${listing.status})`);
      const rest = await fetch(pub.replace(/\/+$/, "") + "/rest/v1/quote_requests");
      check(!(rest.headers.get("content-type") ?? "").includes("json"), `API REST non exposée publiquement (${rest.status})`);
    }
  }

  const vb = await admin.storage.getBucket("devis-videos");
  check(!vb.error && vb.data && vb.data.public === false, "bucket devis-videos présent et privé");

  if (anonKey) {
    const anon = mk(anonKey);
    const a1 = await anon.from("quote_requests").select("id").limit(1);
    check(!a1.error ? (a1.data ?? []).length === 0 : true, "lecture anonyme de quote_requests refusée");
    const a2 = await anon.storage.from("devis-photos").download(`${id}/0.png`);
    check(!!a2.error, "téléchargement anonyme de photo refusé");
  } else {
    console.log("  ..  SUPABASE_ANON_KEY absent : tests d'accès anonyme non faits");
  }
} finally {
  await admin.storage.from("devis-photos").remove([`${id}/0.png`]);
  const del = await admin.from("quote_requests").delete().eq("id", id).eq("full_name", "TEST DEPLOIEMENT");
  console.log(`  ..  nettoyage des données de test ${del.error ? "KO : " + del.error.message : "OK"}`);
}
console.log(fail ? "RESULTAT : KO" : "RESULTAT : OK");
process.exit(fail);
