// Tests for the JSON-LD check (bipe-chat/bipe#1629 step 4). Run: node --test scripts/check-structured-data.test.mjs
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { checkDist, checkHtml, routeOf } from "./check-structured-data.mjs";

const script = (o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`;
const org = { "@context": "https://schema.org", "@type": "Organization", name: "Bipe", url: "https://bipe.chat/", logo: "https://bipe.chat/brand/app-icon.png" };
const site = { "@context": "https://schema.org", "@type": "WebSite", name: "Bipe", url: "https://bipe.chat/", inLanguage: "pt-BR" };
const app = {
  "@context": "https://schema.org", "@type": "SoftwareApplication", name: "Bipe", url: "https://bipe.chat/baixar/",
  operatingSystem: "iOS, Android", applicationCategory: "CommunicationApplication",
  offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
};
const article = {
  "@context": "https://schema.org", "@type": "Article", headline: "h", description: "d", url: "https://bipe.chat/golpes-no-brasil/",
  datePublished: "2026-10-12", dateModified: "2026-11-11", author: { "@type": "Organization", name: "Bipe" }, publisher: { "@type": "Organization", name: "Bipe" },
};
const crumbs = {
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Bipe", item: "https://bipe.chat/" },
    { "@type": "ListItem", position: 2, name: "Golpes", item: "https://bipe.chat/golpes-no-brasil/" },
  ],
};

test("routeOf turns a file into its route", () => {
  assert.equal(routeOf("/d/dist/index.html", "/d/dist"), "/");
  assert.equal(routeOf("/d/dist/ajuda/index.html", "/d/dist"), "/ajuda/");
  assert.equal(routeOf("/d/dist/en/scams-in-brazil/index.html", "/d/dist"), "/en/scams-in-brazil/");
});

test("the home page with its three types passes", () => {
  const { problems, types } = checkHtml("/", [script(org), script(site), script(app)].join("\n"));
  assert.deepEqual(problems, []);
  assert.deepEqual([...types].sort(), ["Organization", "SoftwareApplication", "WebSite"]);
});

test("the home page without one of its types fails", () => {
  assert.deepEqual(checkHtml("/", [script(org), script(site)].join("\n")).problems, ["/: has no SoftwareApplication"]);
  assert.deepEqual(checkHtml("/en/", script(org)).problems, ["/en/: has no WebSite", "/en/: has no SoftwareApplication"]);
});

test("a scams page without its Article fails, and one with it passes", () => {
  assert.deepEqual(checkHtml("/golpes-no-brasil/", "").problems, ["/golpes-no-brasil/: has no Article"]);
  assert.deepEqual(checkHtml("/golpes-no-brasil/golpe-da-ameaca/", script(article)).problems, []);
  assert.deepEqual(checkHtml("/en/scams-in-brazil/", script(article)).problems, []);
  assert.deepEqual(checkHtml("/ajuda/", "").problems, [], "a page that needs no type passes");
});

test("JSON that does not parse, or has no schema.org context, fails", () => {
  assert.match(checkHtml("/x/", '<script type="application/ld+json">{oops}</script>').problems[0], /^\/x\/: JSON-LD does not parse/);
  assert.deepEqual(checkHtml("/x/", script({ ...org, "@context": "https://example.org" })).problems, ["/x/: Organization has no schema.org @context"]);
});

test("an unknown type fails", () => {
  assert.deepEqual(checkHtml("/x/", script({ "@context": "https://schema.org", "@type": "Recipe" })).problems, ["/x/: unknown JSON-LD type Recipe"]);
});

test("a missing field fails and names the field", () => {
  assert.deepEqual(checkHtml("/x/", script({ ...org, logo: undefined })).problems, ["/x/: Organization lacks logo.url"]);
  assert.deepEqual(checkHtml("/x/", script({ ...site, inLanguage: undefined })).problems, ["/x/: WebSite lacks inLanguage"]);
  assert.deepEqual(checkHtml("/x/", script({ ...app, offers: { price: "free", priceCurrency: "BRL" } })).problems, ["/x/: SoftwareApplication lacks offers[0].price is not a number"]);
  assert.deepEqual(checkHtml("/x/", script({ ...article, author: {} })).problems, ["/x/: Article lacks author.name"]);
});

test("a breadcrumb list must start at Bipe, number its items and link https", () => {
  assert.deepEqual(checkHtml("/x/", script(crumbs)).problems, []);
  const wrong = { ...crumbs, itemListElement: [{ ...crumbs.itemListElement[0], name: "Home" }, { ...crumbs.itemListElement[1], position: 3, item: "http://bipe.chat/golpes-no-brasil/" }] };
  assert.deepEqual(checkHtml("/x/", script(wrong)).problems, [
    '/x/: BreadcrumbList lacks itemListElement[0].name is "Home", not "Bipe"',
    "/x/: BreadcrumbList lacks itemListElement[1].position is 3, not 2",
    "/x/: BreadcrumbList lacks itemListElement[1].item is not an https URL",
  ]);
  assert.deepEqual(checkHtml("/x/", script({ ...crumbs, itemListElement: [] })).problems, ["/x/: BreadcrumbList lacks itemListElement"]);
});

test("checkDist reads every page of a folder and counts the types", () => {
  const dist = mkdtempSync(path.join(tmpdir(), "bipe-jsonld-"));
  mkdirSync(path.join(dist, "en"), { recursive: true });
  mkdirSync(path.join(dist, "golpes-no-brasil"), { recursive: true });
  writeFileSync(path.join(dist, "index.html"), [script(org), script(site), script(app)].join("\n"));
  writeFileSync(path.join(dist, "en", "index.html"), [script(org), script(site), script(app)].join("\n"));
  writeFileSync(path.join(dist, "golpes-no-brasil", "index.html"), [script(article), script(crumbs)].join("\n"));
  const { problems, counts } = checkDist(dist);
  assert.deepEqual(problems, []);
  assert.deepEqual(counts, { Organization: 2, WebSite: 2, SoftwareApplication: 2, Article: 1, BreadcrumbList: 1 });
  writeFileSync(path.join(dist, "en", "index.html"), script(org));
  assert.deepEqual(checkDist(dist).problems, ["/en/: has no WebSite", "/en/: has no SoftwareApplication"]);
});
