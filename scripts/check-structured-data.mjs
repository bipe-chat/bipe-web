// The JSON-LD check (bipe-chat/bipe#1629 step 4): every <script type="application/ld+json"> in dist/ parses
// and has the fields its type needs, and the pages that must carry a type do. Google's Rich Results Test
// cannot run in CI; this checks what it would read first. Runs after scripts/build.mjs, on the exported HTML.
// Ported from septena/site scripts/check-structured-data.mjs; the types and the pages are Bipe's.
// Usage: node scripts/check-structured-data.mjs [<dist>]
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DIST = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "dist");

const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const file = path.join(dir, name);
  return statSync(file).isDirectory() ? walk(file) : file.endsWith(".html") ? [file] : [];
});

/** "/ajuda/index.html" -> "/ajuda/", "index.html" -> "/". */
export const routeOf = (file, dist) => {
  const rel = path.relative(dist, file).replace(/(^|\/)index\.html$/, "").replace(/\.html$/, "");
  return rel === "" ? "/" : `/${rel.replace(/\/?$/, "/")}`;
};

const has = (o, key) => o[key] !== undefined && o[key] !== null && o[key] !== "";
const missing = (o, keys) => keys.filter((k) => !has(o, k));

/** The fields each type needs. A function returns the names of the missing ones. */
export const REQUIRED = {
  Organization: (o) => [
    ...missing(o, ["name", "url"]),
    ...(typeof o.logo === "string" ? (has(o, "logo") ? [] : ["logo"]) : !has(o.logo ?? {}, "url") ? ["logo.url"] : []),
  ],
  WebSite: (o) => missing(o, ["name", "url", "inLanguage"]),
  SoftwareApplication: (o) => {
    const out = missing(o, ["name", "url", "operatingSystem", "applicationCategory", "offers"]);
    if (!has(o, "offers")) return out;
    const offers = Array.isArray(o.offers) ? o.offers : [o.offers];
    if (!offers.length) return [...out, "offers (empty)"];
    offers.forEach((offer, i) => {
      out.push(...missing(offer, ["price", "priceCurrency"]).map((k) => `offers[${i}].${k}`));
      if (has(offer, "price") && Number.isNaN(Number(offer.price))) out.push(`offers[${i}].price is not a number`);
    });
    return out;
  },
  Article: (o) => [
    ...missing(o, ["headline", "description", "url", "datePublished", "dateModified"]),
    ...(has(o.author ?? {}, "name") ? [] : ["author.name"]),
    ...(has(o.publisher ?? {}, "name") ? [] : ["publisher.name"]),
  ],
  BreadcrumbList: (o) => {
    if (!Array.isArray(o.itemListElement) || !o.itemListElement.length) return ["itemListElement"];
    const out = [];
    if (o.itemListElement[0]?.name !== "Bipe") out.push(`itemListElement[0].name is ${JSON.stringify(o.itemListElement[0]?.name)}, not "Bipe"`);
    o.itemListElement.forEach((item, i) => {
      if (item.position !== i + 1) out.push(`itemListElement[${i}].position is ${item.position}, not ${i + 1}`);
      if (!has(item, "name")) out.push(`itemListElement[${i}].name`);
      if (!/^https:\/\//.test(item.item ?? "")) out.push(`itemListElement[${i}].item is not an https URL`);
    });
    return out;
  },
};

// Pages that must carry a type. A top-level page has no breadcrumb trail, so it carries no BreadcrumbList.
export const MUST = [
  [(r) => r === "/" || r === "/en/", "Organization"],
  [(r) => r === "/" || r === "/en/", "WebSite"],
  [(r) => r === "/" || r === "/en/", "SoftwareApplication"],
  [(r) => r === "/golpes-no-brasil/" || r === "/en/scams-in-brazil/" || /^\/(golpes-no-brasil|en\/scams-in-brazil)\/[^/]+\/$/.test(r), "Article"],
];

const SCRIPT = /<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g;

/** The problems of one page, and the types it carries. */
export function checkHtml(route, html) {
  const problems = [];
  const types = new Set();
  for (const [, text] of html.matchAll(SCRIPT)) {
    let data;
    try {
      data = JSON.parse(text);
    } catch (err) {
      problems.push(`${route}: JSON-LD does not parse (${err.message})`);
      continue;
    }
    const type = data["@type"];
    if (data["@context"] !== "https://schema.org") problems.push(`${route}: ${type} has no schema.org @context`);
    const check = REQUIRED[type];
    if (!check) {
      problems.push(`${route}: unknown JSON-LD type ${type}`);
      continue;
    }
    for (const name of check(data)) problems.push(`${route}: ${type} lacks ${name}`);
    types.add(type);
  }
  for (const [match, type] of MUST) if (match(route) && !types.has(type)) problems.push(`${route}: has no ${type}`);
  return { problems, types };
}

/** The problems of every page in `dist`, and how many of each type they carry. */
export function checkDist(dist) {
  const problems = [];
  const counts = {};
  for (const file of walk(dist)) {
    const { problems: pageProblems, types } = checkHtml(routeOf(file, dist), readFileSync(file, "utf8"));
    problems.push(...pageProblems);
    for (const type of types) counts[type] = (counts[type] ?? 0) + 1;
  }
  return { problems, counts };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dist = path.resolve(process.argv[2] ?? DIST);
  if (!existsSync(dist)) {
    console.error("check-structured-data: no dist/; run the build first.");
    process.exit(1);
  }
  const { problems, counts } = checkDist(dist);
  if (problems.length) {
    console.error(`check-structured-data: ${problems.length} problem(s):\n  ${problems.join("\n  ")}`);
    process.exit(1);
  }
  console.log(`check-structured-data: ok (${Object.entries(counts).map(([t, n]) => `${n} ${t}`).join(", ")}).`);
}
