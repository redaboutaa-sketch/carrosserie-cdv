import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { SERVICE_PAGES } from "@/lib/service-pages";

const root = join(__dirname, "..", "..");
const read = (path: string) => readFileSync(join(root, path), "utf8");

describe("Performance guards", () => {
  it("serves Montserrat locally, without Google Fonts", () => {
    const head = read("src/routes/__root.tsx");
    const css = read("src/styles.css");
    expect(head + css).not.toMatch(/fonts\.(googleapis|gstatic)\.com/);
    for (const file of ["montserrat-latin.woff2", "montserrat-latin-ext.woff2", "OFL.txt"]) {
      expect(existsSync(join(root, "public", "fonts", file))).toBe(true);
    }
    expect(head).toContain('href: "/fonts/montserrat-latin.woff2"');
    expect(css).toContain("font-display: swap");
  });

  it("keeps supabase-js out of the browser bundle (no client auth middleware)", () => {
    expect(read("src/start.ts")).not.toMatch(/integrations\/supabase/);
  });

  it("has every image referenced by srcset on disk", () => {
    const sources = read("src/routes/index.tsx") + read("src/components/Logo.tsx");
    const paths = [...sources.matchAll(/\/images\/[\w.-]+\.webp/g)].map((m) => m[0]);
    expect(paths.length).toBeGreaterThan(4);
    for (const p of paths) expect(existsSync(join(root, "public", p))).toBe(true);
  });

  it("gives every service page a short home summary", () => {
    for (const p of SERVICE_PAGES) expect(p.summary.length).toBeGreaterThan(20);
  });
});
