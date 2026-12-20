// Writes public/robots.txt, sitemap.xml, llms.txt and llms-full.txt from src/lib/seo-files.ts.
// Run after changing src/lib/site.ts or src/lib/service-pages.ts: bun scripts/generate-seo-files.ts
import { writeFileSync } from "node:fs";
import { join } from "node:path";

import { SEO_FILES } from "../src/lib/seo-files";

for (const [name, build] of Object.entries(SEO_FILES)) {
  writeFileSync(join(import.meta.dirname, "..", "public", name), build());
  console.log(`public/${name}`);
}
