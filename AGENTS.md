<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Business facts (phone, address, hours, service list) live in `src/lib/site.ts`; pages read them from there. Why: one place to change them.
- The quote form's schema and e-mail text live in `src/lib/devis.ts`, shared by the form and `submitDevis`. Why: client and server validate identically.
- `submitDevis` stores the request first, then e-mails; it returns `ok: true` only when the e-mail service accepted the message. Why: the owner requires the success message to mean a real send.
- Quote e-mails go through `sendDevisEmail` (`src/lib/email.server.ts`): Brevo's transactional API when `BREVO_API_KEY` is set (self-hosted production, sender `DEVIS_EMAIL_FROM`, recipient `DEVIS_EMAIL_TO` or `SITE.email`), Lovable's `notifyOwner` otherwise. Why: the production VPS has no `LOVABLE_API_KEY`; the Lovable-hosted app keeps working unchanged.
- E-mailed photo/video links pass through `publicStorageUrl` (`src/lib/storage-url.server.ts`): with `SUPABASE_PUBLIC_URL` set, the private `SUPABASE_URL` origin is replaced by the public one. Why: the self-hosted server reaches Supabase on an internal address that the garage cannot open.
- The AI damage description (`draftDamageDescription`, `src/lib/damage.server.ts`) calls DeepSeek's Chat Completions API when `DEEPSEEK_API_KEY` is set (model `DEEPSEEK_MODEL`, default `deepseek-flash`, the only DeepSeek model that accepts images; thinking disabled), the Lovable AI gateway otherwise. Why: the production VPS has no `LOVABLE_API_KEY`; the Lovable-hosted app keeps working unchanged.
- The client sends one request id per form fill and reuses it on retry. Why: a repeat or double click must not create a second request or e-mail.
- Semantic color tokens only (`src/styles.css`); headings use `--font-display`. Why: single dark theme (black, white, vivid blue, taupe).
- The home page uses compact service and footer presentations; other pages keep detailed versions. Why: reproduce the supplied mockup without removing useful information elsewhere.
- Quote photos use a private Storage bucket, server-side file validation and expiring email links; no public access policies. Why: vehicle photos must remain confidential.
- The damage description is drafted in `src/lib/damage.server.ts` through `@lovable.dev/ai-gateway`, from reduced JPEG copies and video still frames the browser prepares (`src/lib/damage-images.ts`); the customer reviews the text before it is sent. Why: the default text model reads images only, and full-size media would exhaust server memory.
