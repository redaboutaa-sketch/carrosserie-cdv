import { readFileSync } from "node:fs";
import { join } from "node:path";

import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";
import { businessJsonLd, indexablePaths, pageHead } from "@/lib/seo";
import { SEO_FILES } from "@/lib/seo-files";
import { getServicePage, SERVICE_PAGES } from "@/lib/service-pages";
import { SERVICES, SITE } from "@/lib/site";

const publicFile = (name: string) =>
  readFileSync(join(__dirname, "..", "..", "public", name), "utf8");

describe("SEO files in public/", () => {
  it.each(Object.keys(SEO_FILES))(
    "%s matches its generator (run bun scripts/generate-seo-files.ts)",
    (name) => {
      expect(publicFile(name)).toBe(SEO_FILES[name]?.());
    },
  );

  it("lists every indexable page in the sitemap, with absolute canonical URLs only", () => {
    const sitemap = publicFile("sitemap.xml");
    const locs = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1] ?? "");
    expect(locs).toEqual(
      indexablePaths(SERVICE_PAGES).map((p) => (p === "/" ? `${SITE.url}/` : SITE.url + p)),
    );
    expect(locs.every((l) => l.startsWith("https://carrosserie-cdv.fr/"))).toBe(true);
  });

  it("references the sitemap from robots.txt and blocks no crawler", () => {
    const robots = publicFile("robots.txt");
    expect(robots).toContain("Sitemap: https://carrosserie-cdv.fr/sitemap.xml");
    expect(robots).not.toMatch(/Disallow:\s*\//);
  });

  it("links llms.txt only to pages that exist", () => {
    const links = [...publicFile("llms.txt").matchAll(/\]\((https:[^)]+)\)/g)].map((m) => m[1]);
    const known = [...indexablePaths(SERVICE_PAGES), "/llms-full.txt"].map((p) =>
      p === "/" ? `${SITE.url}/` : SITE.url + p,
    );
    expect(links.length).toBeGreaterThan(5);
    for (const link of links) expect(known).toContain(link);
    expect(publicFile("llms.txt")).toContain(SITE.phoneDisplay);
  });
});

describe("Indexable pages", () => {
  const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

  it.each(indexablePaths(SERVICE_PAGES))("%s matches a route", (path) => {
    const last = router.matchRoutes(path).at(-1);
    expect(last?.routeId).not.toBe(rootRouteId);
  });

  it("has a detailed page for each service that announces one", () => {
    for (const s of SERVICES) if (s.page) expect(getServicePage(s.page)).toBeDefined();
    expect(getServicePage("inconnu")).toBeUndefined();
  });

  it("gives every service page a unique title and description, and valid related links", () => {
    expect(new Set(SERVICE_PAGES.map((p) => p.title)).size).toBe(SERVICE_PAGES.length);
    expect(new Set(SERVICE_PAGES.map((p) => p.description)).size).toBe(SERVICE_PAGES.length);
    for (const p of SERVICE_PAGES)
      for (const r of p.related) expect(getServicePage(r)).toBeDefined();
  });
});

describe("Head tags", () => {
  it("sets an absolute canonical URL and Open Graph URL", () => {
    const head = pageHead({ path: "/contact", title: "T", description: "D" });
    expect(head.links).toEqual([{ rel: "canonical", href: "https://carrosserie-cdv.fr/contact" }]);
    expect(head.meta).toContainEqual({
      property: "og:url",
      content: "https://carrosserie-cdv.fr/contact",
    });
  });

  it("describes the business with the facts published on the site only", () => {
    const b = businessJsonLd();
    expect(b["@type"]).toBe("AutoBodyShop");
    expect(b["@id"]).toBe("https://carrosserie-cdv.fr/#entreprise");
    expect(b["telephone"]).toBe(SITE.phoneE164);
    expect(b).not.toHaveProperty("aggregateRating");
    expect(b).not.toHaveProperty("review");
  });
});
