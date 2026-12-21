import { createServerFn } from "@tanstack/react-start";
import { draftDamageDescription, type DamageDraft } from "./damage.server";
import { buildDevisSubject, buildDevisText, matchesPhotoType, matchesVideoType, parseDamageForm, parseDevisForm } from "./devis";

// Drafts a damage description from reduced copies of the customer's photos and video frames.
// Nothing is stored here: the customer reviews the text, then sends it with the quote request.
export const describeDamage = createServerFn({ method: "POST" })
  .inputValidator(parseDamageForm)
  .handler(async ({ data }): Promise<DamageDraft> => {
    if (data.trap.length > 0) return { ok: false, reason: "unavailable" };
    for (const image of data.images) {
      if (!matchesPhotoType(new Uint8Array(await image.slice(0, 12).arrayBuffer()), "image/jpeg")) {
        return { ok: false, reason: "unavailable" };
      }
    }
    return draftDamageDescription(data.images, data.vehicle);
  });

// Stores the quote request, then e-mails it. `ok` is true only when the e-mail
// service accepted the message (or the same request was already sent).
export const submitDevis = createServerFn({ method: "POST" })
  .inputValidator(parseDevisForm)
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { publicStorageUrl } = await import("./storage-url.server");
    const spam = data.trap.length > 0;
    const row = {
      full_name: data.fullName,
      phone: data.phone,
      email: data.email,
      service: data.service,
      description: data.description,
      vehicle: data.vehicle || null,
      registration: data.registration || null,
      damage_description: data.damageDescription || null,
    };

    // Check the real file signature, not only the browser's declared MIME type.
    for (const photo of data.photos) {
      if (!matchesPhotoType(new Uint8Array(await photo.slice(0, 12).arrayBuffer()), photo.type)) return { ok: false };
    }
    for (const video of data.videos) {
      if (!matchesVideoType(new Uint8Array(await video.slice(0, 64).arrayBuffer()), video.type)) return { ok: false };
    }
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
      const updated = await supabaseAdmin.from("quote_requests").update(row).eq("id", data.id);
      if (updated.error) return { ok: false };
    }

    if (spam) return { ok: true }; // a bot: stored, not e-mailed

    const paths: string[] = [];
    for (const [index, photo] of data.photos.entries()) {
      const extension = photo.type === "image/jpeg" ? "jpg" : photo.type === "image/png" ? "png" : "webp";
      const path = `${data.id}/${index}.${extension}`;
      const upload = await supabaseAdmin.storage.from("devis-photos").upload(path, photo, { contentType: photo.type, upsert: true });
      if (upload.error) return { ok: false };
      paths.push(path);
    }
    const saved = await supabaseAdmin.from("quote_requests").update({ photo_paths: paths }).eq("id", data.id);
    if (saved.error) return { ok: false };
    const photoLines: string[] = [];
    for (const [index, path] of paths.entries()) {
      const link = await supabaseAdmin.storage.from("devis-photos").createSignedUrl(path, 7 * 24 * 60 * 60);
      if (link.error || !link.data) return { ok: false };
      photoLines.push(`Photo ${index + 1} : ${publicStorageUrl(link.data.signedUrl)}`);
    }
    const videoPaths: string[] = [];
    for (const [index, video] of data.videos.entries()) {
      const path = `${data.id}/${index}.${video.type === "video/mp4" ? "mp4" : "mov"}`;
      const upload = await supabaseAdmin.storage.from("devis-videos").upload(path, video, { contentType: video.type, upsert: true });
      if (upload.error) return { ok: false };
      videoPaths.push(path);
    }
    const savedVideos = await supabaseAdmin.from("quote_requests").update({ video_paths: videoPaths }).eq("id", data.id);
    if (savedVideos.error) return { ok: false };
    const videoLines: string[] = [];
    for (const [index, path] of videoPaths.entries()) {
      const link = await supabaseAdmin.storage.from("devis-videos").createSignedUrl(path, 7 * 24 * 60 * 60);
      if (link.error || !link.data) return { ok: false };
      videoLines.push(`Vidéo ${index + 1} : ${publicStorageUrl(link.data.signedUrl)}`);
    }
    const text = [buildDevisText(data), ...(photoLines.length ? ["", "Photos du véhicule (liens privés valables 7 jours) :", ...photoLines] : []), ...(videoLines.length ? ["", "Vidéos du véhicule (liens privés valables 7 jours) :", ...videoLines] : [])].join("\n");
    const { sendDevisEmail } = await import("./email.server");
    const sent = await sendDevisEmail({
      subject: buildDevisSubject(data),
      text,
      replyTo: data.email,
      idempotencyKey: `devis-${data.id}`,
    });
    if (!sent) return { ok: false };

    await supabaseAdmin.from("quote_requests").update({ email_sent: true }).eq("id", data.id);
    return { ok: true };
  });
