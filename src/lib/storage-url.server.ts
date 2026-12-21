// Signed Storage links are built from SUPABASE_URL. When the server reaches Supabase on a
// private address (self-hosted), SUPABASE_PUBLIC_URL gives the public origin to put in the
// e-mailed links instead. Without it, or for a link on another origin, the link is unchanged.
export function publicStorageUrl(signedUrl: string, env: NodeJS.ProcessEnv = process.env): string {
  const internal = env["SUPABASE_URL"]?.trim().replace(/\/+$/, "");
  const external = env["SUPABASE_PUBLIC_URL"]?.trim().replace(/\/+$/, "");
  if (!internal || !external || !signedUrl.startsWith(`${internal}/`)) return signedUrl;
  return external + signedUrl.slice(internal.length);
}
