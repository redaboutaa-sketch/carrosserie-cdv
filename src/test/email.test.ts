import { afterEach, describe, expect, it, vi } from "vitest";

const notifyOwner = vi.fn();
vi.mock("@lovable.dev/email-js", () => ({
  notifyOwner: (...args: unknown[]) => notifyOwner(...args),
}));

import { sendDevisEmail } from "@/lib/email.server";

const mail = {
  subject: "Nouvelle demande",
  text: "Bonjour",
  replyTo: "client@example.com",
  idempotencyKey: "devis-1",
};
const brevoEnv = {
  BREVO_API_KEY: "xkeysib-test",
  DEVIS_EMAIL_FROM: "devis@carrosserie-cdv.fr",
} as NodeJS.ProcessEnv;

afterEach(() => {
  vi.unstubAllGlobals();
  notifyOwner.mockReset();
});

describe("envoi de l'e-mail de devis", () => {
  it("envoie par Brevo au garage avec réponse au client", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('{"messageId":"m"}', { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);

    expect(await sendDevisEmail(mail, brevoEnv)).toBe(true);

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe("https://api.brevo.com/v3/smtp/email");
    expect(init.headers["api-key"]).toBe("xkeysib-test");
    const body = JSON.parse(init.body);
    expect(body.to).toEqual([{ email: "contact.carrosserie.cdv@gmail.com" }]);
    expect(body.sender.email).toBe("devis@carrosserie-cdv.fr");
    expect(body.replyTo).toEqual({ email: "client@example.com" });
    expect(body.subject).toBe("Nouvelle demande");
    expect(body.textContent).toBe("Bonjour");
    expect(notifyOwner).not.toHaveBeenCalled();
  });

  it("respecte le destinataire configuré", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);
    await sendDevisEmail(mail, { ...brevoEnv, DEVIS_EMAIL_TO: "atelier@example.com" });
    expect(JSON.parse(fetchMock.mock.calls[0]![1].body).to).toEqual([
      { email: "atelier@example.com" },
    ]);
  });

  it("n'annonce pas d'envoi quand Brevo refuse ou est injoignable", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response('{"code":"unauthorized"}', { status: 401 })),
    );
    expect(await sendDevisEmail(mail, brevoEnv)).toBe(false);
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("network")));
    expect(await sendDevisEmail(mail, brevoEnv)).toBe(false);
  });

  it("refuse d'envoyer sans expéditeur configuré", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    expect(await sendDevisEmail(mail, { BREVO_API_KEY: "k" } as NodeJS.ProcessEnv)).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("utilise Lovable quand Brevo n'est pas configuré", async () => {
    notifyOwner.mockResolvedValue({ sent: true });
    expect(await sendDevisEmail(mail, { LOVABLE_API_KEY: "lov" } as NodeJS.ProcessEnv)).toBe(true);
    expect(notifyOwner).toHaveBeenCalledWith(
      { subject: "Nouvelle demande", text: "Bonjour", replyTo: "client@example.com" },
      { apiKey: "lov", idempotencyKey: "devis-1" },
    );
  });
});
