import { afterEach, describe, expect, it, vi } from "vitest";

const streamResponse = vi.fn();
vi.mock("@lovable.dev/ai-gateway", () => ({
  GatewayError: class GatewayError extends Error {},
  streamResponse: (...args: unknown[]) => streamResponse(...args),
}));

import { draftDamageDescription } from "@/lib/damage.server";

// jsdom's File has no arrayBuffer(); the server only needs that method.
const image = {
  arrayBuffer: async () => new Uint8Array([0xff, 0xd8, 0xff, 0xe0]).buffer,
} as unknown as File;
const env = { DEEPSEEK_API_KEY: "sk-test" } as NodeJS.ProcessEnv;

function completion(content: string | null, finish_reason = "stop") {
  return new Response(JSON.stringify({ choices: [{ finish_reason, message: { content } }] }), {
    status: 200,
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  streamResponse.mockReset();
});

describe("description IA des dommages", () => {
  it("appelle DeepSeek avec les images et sans raisonnement", async () => {
    const fetchMock = vi.fn().mockResolvedValue(completion("  Rayure sur l'aile avant gauche.  "));
    vi.stubGlobal("fetch", fetchMock);
    expect(await draftDamageDescription([image], "Clio 4", env)).toEqual({
      ok: true,
      text: "Rayure sur l'aile avant gauche.",
    });
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe("https://api.deepseek.com/chat/completions");
    expect(init.headers.authorization).toBe("Bearer sk-test");
    const body = JSON.parse(init.body);
    expect(body.model).toBe("deepseek-flash");
    expect(body.thinking).toEqual({ type: "disabled" });
    expect(body.messages[0].role).toBe("system");
    const parts = body.messages[1].content;
    expect(parts[0].text).toContain("Clio 4");
    expect(parts[1].image_url.url).toMatch(/^data:image\/jpeg;base64,/);
    expect(streamResponse).not.toHaveBeenCalled();
  });

  it("respecte DEEPSEEK_MODEL", async () => {
    const fetchMock = vi.fn().mockResolvedValue(completion("Texte"));
    vi.stubGlobal("fetch", fetchMock);
    await draftDamageDescription([image], "", {
      ...env,
      DEEPSEEK_MODEL: "autre-modele",
    } as NodeJS.ProcessEnv);
    expect(JSON.parse(fetchMock.mock.calls[0]![1].body).model).toBe("autre-modele");
  });

  it("indisponible si DeepSeek répond en erreur, sans journaliser la clé", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response('{"error":{"type":"invalid_request_error"}}', { status: 400 }),
        ),
    );
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await draftDamageDescription([image], "", env)).toEqual({
      ok: false,
      reason: "unavailable",
    });
    expect(JSON.stringify(log.mock.calls)).not.toContain("sk-test");
  });

  it("indisponible si le réseau échoue", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fetch failed")));
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await draftDamageDescription([image], "", env)).toEqual({
      ok: false,
      reason: "unavailable",
    });
  });

  it("refus si la réponse est vide ou filtrée", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(completion(""))
        .mockResolvedValueOnce(completion("x", "content_filter")),
    );
    expect(await draftDamageDescription([image], "", env)).toEqual({
      ok: false,
      reason: "refused",
    });
    expect(await draftDamageDescription([image], "", env)).toEqual({
      ok: false,
      reason: "refused",
    });
  });

  it("utilise la passerelle Lovable sans clé DeepSeek", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    streamResponse.mockResolvedValue(
      (async function* () {
        yield { type: "response.output_text.delta", delta: "Éclat" };
      })(),
    );
    expect(await draftDamageDescription([image], "", {} as NodeJS.ProcessEnv)).toEqual({
      ok: true,
      text: "Éclat",
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
