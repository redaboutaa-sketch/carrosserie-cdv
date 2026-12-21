import { notifyOwner } from "@lovable.dev/email-js";

import { SITE } from "./site";

export type DevisEmail = { subject: string; text: string; replyTo: string; idempotencyKey: string };

const BREVO_ENDPOINT = "https://api.brevo.com/v3/smtp/email";

// Sends the quote e-mail. With BREVO_API_KEY set (self-hosted production), it goes through
// Brevo's transactional API to DEVIS_EMAIL_TO (default: the garage address in site.ts).
// Without it, it falls back to Lovable's notifyOwner, so the Lovable-hosted app keeps working.
// Returns true only when the provider accepted the message.
export async function sendDevisEmail(
  mail: DevisEmail,
  env: NodeJS.ProcessEnv = process.env,
): Promise<boolean> {
  const brevoKey = env["BREVO_API_KEY"]?.trim();
  if (!brevoKey) {
    const result = await notifyOwner(
      { subject: mail.subject, text: mail.text, replyTo: mail.replyTo },
      { apiKey: env["LOVABLE_API_KEY"], idempotencyKey: mail.idempotencyKey },
    );
    return result.sent;
  }

  const sender = env["DEVIS_EMAIL_FROM"]?.trim();
  if (!sender) {
    console.error("devis e-mail not sent: DEVIS_EMAIL_FROM is not set");
    return false;
  }
  const to = env["DEVIS_EMAIL_TO"]?.trim() || SITE.email;

  try {
    const response = await fetch(BREVO_ENDPOINT, {
      method: "POST",
      headers: {
        "api-key": brevoKey,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        sender: { email: sender, name: env["DEVIS_EMAIL_FROM_NAME"]?.trim() || SITE.name },
        to: [{ email: to }],
        replyTo: { email: mail.replyTo },
        subject: mail.subject,
        textContent: mail.text,
        headers: { "X-Devis-Id": mail.idempotencyKey },
        tags: ["devis"],
      }),
      signal: AbortSignal.timeout(15_000),
    });
    if (response.ok) return true;
    // Status and Brevo error code only: never the key or the message content.
    const body = (await response.json().catch(() => ({}))) as { code?: unknown };
    console.error(
      "devis e-mail rejected by Brevo",
      response.status,
      typeof body.code === "string" ? body.code : "",
    );
    return false;
  } catch (error) {
    console.error(
      "devis e-mail request to Brevo failed",
      error instanceof Error ? error.name : "unknown",
    );
    return false;
  }
}
