// Builds the static site into dist/: client bundle for the islands, server bundle, then one
// prerendered index.html and index.md per route, plus llms.txt, llms-full.txt, sitemap.xml and robots.txt.
// dist/ is copied over the Caddy site directory by scripts/deploy.sh; pages it does not own
// (.well-known, icone.png) stay in bipe-infra.
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "vite";
import { writeIcons } from "./icon.mjs";
import { writeOgCard } from "./og.mjs";
import { brandTone, tone } from "./lib/backdrop.mjs";
import { checkCodeLinks } from "./check-code-links.mjs";
import { writeBrandAssets } from "./brand.mjs";
import { writeBrandImages } from "./brand-images.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const ssrOut = join(root, ".ssr");

const marks = JSON.parse(readFileSync(join(root, "src/components/marks.json"), "utf8"));
writeIcons(join(root, "public"), marks.paths[marks.chosen]);

// Store panels and social posts for /sobre/marca/, before the bundles: src/store.ts reads their manifests.
await writeBrandImages(root, join(root, ".brand-images"));

rmSync(dist, { recursive: true, force: true });
await build({
  root, logLevel: "warn",
  build: { outDir: dist, manifest: true, emptyOutDir: true, rollupOptions: { input: join(root, "src/islands.tsx") } },
});
await build({
  root, logLevel: "warn",
  build: { ssr: join(root, "src/entry-server.tsx"), outDir: ssrOut, emptyOutDir: true },
  ssr: { noExternal: true },
});

const manifest = JSON.parse(readFileSync(join(dist, ".vite/manifest.json"), "utf8"));
const entry = manifest["src/islands.tsx"];
const css = (entry.css ?? []).map((f) => `<link rel="stylesheet" href="/${f}">`).join("\n");
const js = `<script type="module" src="/${entry.file}"></script>`;
const fonts = Object.values(manifest).flatMap((m) => m.assets ?? []).filter((f) => /allo-(round|text).*\.woff2$/.test(f));
const preload = fonts.map((f) => `<link rel="preload" href="/${f}" as="font" type="font/woff2" crossorigin>`).join("\n");

const ssr = await import(pathToFileURL(join(ssrOut, "entry-server.js")).href);
ssr.selfTest();
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const site = "https://bipe.chat";
mkdirSync(join(dist, "og"), { recursive: true });
// Logo downloads for /sobre/marca/ (scripts/brand.mjs).
await writeBrandAssets(join(dist, "brand"), marks.paths[marks.chosen], JSON.parse(readFileSync(join(root, "src/components/brand-assets.json"), "utf8")).assets);

// Link-preview image: every route gets its own 1200x630 card (scripts/og.mjs).
// The card shows the title without the " · Bipe" suffix: the wordmark is on the card.
const cardTitle = (title) => title.replace(/^Bipe · /, "").replace(/ · Bipe$/, "");
async function ogImageTags(route) {
  const name = ssr.ogImageName(route);
  // The card tone rotates by route, as the store panels rotate by panel (scripts/lib/backdrop.mjs).
  // Home and download take açaí (ssr.ogAcai); the link ticket takes açaí in og.mjs.
  await writeOgCard({ outPath: join(dist, "og", `${name}.jpg`), markPath: marks.paths[marks.chosen], title: route.og?.title ?? cardTitle(route.title), description: route.og?.description ?? route.description, illustration: ssr.ogIllustration(route), tone: ssr.ogAcai(route) ? tone("acai") : brandTone(ssr.routes.indexOf(route)) });
  return [
    `<meta property="og:image" content="${site}/og/${name}.jpg">`,
    '<meta property="og:image:type" content="image/jpeg">',
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="${esc(route.title)}">`,
    '<meta name="twitter:card" content="summary_large_image">',
  ].join("\n");
}

// Internal links per page, for the orphan check below.
const linkedFrom = new Map();
for (const route of ssr.routes) {
  const body = ssr.renderBody(route);
  for (const [, href] of body.matchAll(/href="(\/[^"#?]*)/g)) if (href !== route.path && !route.noindex) linkedFrom.set(href, route.path);
  const htmlLang = route.lang === "pt" ? "pt-BR" : "en";
  const alternates = route.alt
    ? [[route.lang, route.path], [route.lang === "pt" ? "en" : "pt", route.alt]]
        .map(([l, p]) => `<link rel="alternate" hreflang="${l === "pt" ? "pt-BR" : "en"}" href="${site}${p}">`).join("\n")
    : "";
  const html = `<!doctype html>
<html lang="${htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(route.title)}</title>
<meta name="description" content="${esc(route.description)}">
${route.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${site}${route.path}">`}
${route.noReferrer ? '<meta name="referrer" content="no-referrer">' : ""}
${alternates}
${route.noindex ? "" : `<link rel="alternate" type="text/markdown" href="${route.path}index.md">`}
<meta property="og:title" content="${esc(route.title)}">
<meta property="og:description" content="${esc(route.description)}">
<meta property="og:url" content="${site}${route.path}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Bipe">
<meta property="og:locale" content="${route.lang === "pt" ? "pt_BR" : "en_US"}">
${await ogImageTags(route)}
${ssr.renderJsonLd(route)}
<meta name="theme-color" content="#80307B" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#101317" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/brand/app-icon.png">
${preload}
${css}
${ssr.analyticsTags(route)}
</head>
<body>
${body}
${js}
</body>
</html>
`;
  const dir = join(dist, route.path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), html.replace(/\n{2,}/g, "\n"));
  if (!route.noindex) writeFileSync(join(dir, "index.md"), ssr.renderMarkdown(route));
}

// Every indexed page is linked from another indexed page, not only listed in the sitemap.
const orphans = ssr.routes.filter((r) => !r.noindex && r.path !== "/" && !linkedFrom.has(r.path)).map((r) => r.path);
if (orphans.length) throw new Error(`orphan pages (no link from another page): ${orphans.join(", ")}`);

// Old paths keep working: a static page that sends the browser on (Caddy needs no change).
for (const [from, to] of Object.entries(ssr.redirects)) {
  if (ssr.routes.some((r) => r.path === from)) throw new Error(`redirect ${from} shadows a page`);
  if (!ssr.routes.some((r) => r.path === to.split("#")[0])) throw new Error(`redirect ${from} points to missing page ${to}`);
  mkdirSync(join(dist, from), { recursive: true });
  writeFileSync(join(dist, from, "index.html"), `<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><link rel="canonical" href="${site}${to}"><meta http-equiv="refresh" content="0; url=${to}"><script>location.replace("${to}" + (${JSON.stringify(to.includes("#"))} ? "" : location.hash))</script><a href="${to}">${site}${to}</a>\n`);
}

// Store panels and social posts for /sobre/marca/ (scripts/brand-images.mjs): the files each manifest lists.
for (const set of ssr.storeSets) {
  mkdirSync(join(dist, set.href), { recursive: true });
  for (const e of set.exports) copyFileSync(join(root, "src", set.dir, e.file), join(dist, set.href, e.file));
}

// The price rules and the estimator's presets and pt-BR copy, for the simulator slide of the deck at /proposta/deck/
// (bipe-infra). One source: pricing in bipe-shared product.json (ADR 0206).
{
  const pricing = JSON.parse(readFileSync(join(root, "../bipe-shared/product/product.json"), "utf8")).pricing;
  writeFileSync(join(dist, "precos.json"), JSON.stringify({ proposal: pricing.proposal, presets: pricing.calculatorPresets, copy: pricing.pt.calculator, govPresets: pricing.govCalculatorPresets, govCopy: pricing.pt.govCalculator }));
}
// The changelog JSON next to /versoes/ and /en/versions/: the app's native Histórico de versões screen reads it
// (bipe-shared registries/settings.json, url versionsData; spec version-history).
for (const dir of ["versoes", "en/versions"]) {
  mkdirSync(join(dist, dir), { recursive: true });
  copyFileSync(join(root, ".generated/changelog.json"), join(dist, dir, "changelog.json"));
}
// Site header, footer and head links for the pages bipe-api renders on bipe.chat (public feed, ADR 0280).
// bipe-api fetches this file and puts its content between `before` and `after`. No script and no analytics:
// those pages set no cookie and run no script (bipe-api AGENTS.md, public feed).
{
  const c = ssr.renderChrome();
  const head = [
    '<meta name="theme-color" content="#80307B" media="(prefers-color-scheme: light)">',
    '<meta name="theme-color" content="#101317" media="(prefers-color-scheme: dark)">',
    '<link rel="icon" href="/favicon.svg" type="image/svg+xml">',
    '<link rel="apple-touch-icon" href="/brand/app-icon.png">',
    preload, css,
  ].filter(Boolean).join("\n");
  writeFileSync(join(dist, "site-chrome.json"), JSON.stringify({ v: 1, head, before: c.before, after: c.after, companySeal: c.companySeal }));
}
writeFileSync(join(dist, "llms.txt"), ssr.llmsTxt());
writeFileSync(join(dist, "llms-full.txt"), ssr.llmsFullTxt());
writeFileSync(join(dist, "sitemap.xml"), ssr.sitemap());
writeFileSync(join(dist, "robots.txt"), `User-agent: *\nDisallow: /elenco/\nDisallow: /convite/\nDisallow: /g/\nDisallow: /s/\nDisallow: /confirmar-email/\nDisallow: /recuperar/\nSitemap: ${site}/sitemap.xml\n# For AI agents: ${site}/llms.txt (index) and ${site}/llms-full.txt (full text)\n`);
rmSync(join(dist, ".vite"), { recursive: true, force: true });
rmSync(ssrOut, { recursive: true, force: true });
checkCodeLinks(dist, JSON.parse(readFileSync(join(root, "../bipe-shared/product/distribution.json"), "utf8")));
console.log(`built ${ssr.routes.length} pages into dist/`);
