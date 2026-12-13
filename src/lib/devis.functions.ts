import { createServerFn } from "@tanstack/react-start";
import { notifyOwner } from "@lovable.dev/email-js";

import { buildDevisSubject, buildDevisText, devisSchema } from "./devis";

// Stores the quote request, then e-mails it. `ok` is true only when the e-mail
// service accepted the message (or the same request was already sent).
export const submitDevis = createServerFn({ method: "POST" })
  .inputValidator((d) => devisSchema.parse(d))
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const spam = data.trap.length > 0;
    const row = {
      full_name: data.fullName,
      phone: data.phone,
      email: data.email,
      service: data.service,
      description: data.description,
      vehicle: data.vehicle || null,
      registration: data.registration || null,
    };

    let isRetry = false;
    const { error } = await supabaseAdmin
      .from("quote_requests")
      .insert({ id: data.id, flagged_spam: spam, ...row });
    if (error) {
      if (error.code !== "23505") {
        console.error("quote request insert failed", error.code);
        return { ok: false };
      }
      // Same request id again: a double send, or a retry after a failed e-mail.
      const existing = await supabaseAdmin
        .from("quote_requests")
        .select("email_sent, flagged_spam")
        .eq("id", data.id)
        .maybeSingle();
      if (!existing.data) return { ok: false };
      if (existing.data.email_sent || existing.data.flagged_spam) return { ok: true };
      await supabaseAdmin.from("quote_requests").update(row).eq("id", data.id);
      isRetry = true;
    }

    if (spam) return { ok: true }; // a bot: stored, not e-mailed

    const result = await notifyOwner(
      { subject: buildDevisSubject(data), text: buildDevisText(data), replyTo: data.email },
      {
        apiKey: process.env["LOVABLE_API_KEY"],
        idempotencyKey: isRetry ? `devis-${data.id}-r${Date.now()}` : `devis-${data.id}`,
      },
    );
    console.log("owner notification", JSON.stringify(result));
    if (!result.sent) return { ok: false };

    await supabaseAdmin.from("quote_requests").update({ email_sent: true }).eq("id", data.id);
    return { ok: true };
  });
