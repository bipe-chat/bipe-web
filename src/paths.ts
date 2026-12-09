import { accessibilityRegister, privacyRegister, product, type Lang, type Tentpole } from "./shared";

/**
 * Features that keep a page of their own (MZ, 9 December 2026: prune the long tail). Every other feature is a
 * section on its host page: the tentpole that lists it, else the organisations page (the business tools).
 */
export const FEATURE_PAGES: readonly string[] = ["scam-alerts", "requests", "pix-check", "money-pause", "verified-badge", "cnpj-badge", "theft-protection", "stickers"];
type FeatureRef = { id: string; slug: { pt: string; en: string } };
/** The page that holds a feature as a section. */
function featureHost(lang: Lang, f: FeatureRef): string {
  const tp = product.tentpoles.find((t) => t.features.includes(f.id));
  return tp ? paths.tentpole(lang, tp) : paths.organisations(lang);
}

export const base = (lang: Lang) => (lang === "pt" ? "/" : "/en/");
export const paths = {
  home: base,
  tentpole: (lang: Lang, tp: Tentpole) => `${base(lang)}${tp.slug[lang]}/`,
  parity: (lang: Lang) => `${base(lang)}${lang === "pt" ? "plataformas" : "platforms"}/`,
  /** The URL of a feature's own page, kept or retired (src/retired.ts sends a retired one on). */
  featurePage: (lang: Lang, f: { slug: { pt: string; en: string } }) => `${base(lang)}${lang === "pt" ? "recursos" : "features"}/${f.slug[lang]}/`,
  /** Where to link a feature: its page, or its section on the host page. */
  feature: (lang: Lang, f: FeatureRef): string => (FEATURE_PAGES.includes(f.id) ? paths.featurePage(lang, f) : `${featureHost(lang, f)}#${f.id}`),
  withWhatsApp: (lang: Lang) => (lang === "pt" ? "/bipe-e-whatsapp/" : "/en/bipe-and-whatsapp/"),
  download: (lang: Lang) => `${base(lang)}${lang === "pt" ? "baixar" : "download"}/`,
  pricing: (lang: Lang) => `${base(lang)}${lang === "pt" ? "precos" : "pricing"}/`,
  technology: (lang: Lang) => `${base(lang)}${lang === "pt" ? "tecnologia" : "technology"}/`,
  scams: (lang: Lang) => (lang === "pt" ? "/golpes-no-brasil/" : "/en/scams-in-brazil/"),
  scamType: (lang: Lang, t: { slug: { pt: string; en: string } }) => `${lang === "pt" ? "/golpes-no-brasil/" : "/en/scams-in-brazil/"}${t.slug[lang]}/`,
  organisations: (lang: Lang) => `${base(lang)}${lang === "pt" ? "organizacoes" : "organisations"}/`,
  /** The organisation form with its kind preselected (`?tipo=`) and the page that links it (`?de=`), read by OrganisationForm (bipe#792). */
  organisationForm: (lang: Lang, kind?: string, from?: string) => {
    const q = new URLSearchParams({ ...(kind ? { tipo: kind } : {}), ...(from ? { de: from } : {}) }).toString();
    return `${base(lang)}${lang === "pt" ? "organizacoes" : "organisations"}/${q ? `?${q}` : ""}#form`;
  },
  about: (lang: Lang) => `${base(lang)}${lang === "pt" ? "sobre" : "about"}/`,
  help: (lang: Lang) => `${base(lang)}${lang === "pt" ? "ajuda" : "help"}/`,
  brand: (lang: Lang) => `${base(lang)}${lang === "pt" ? "sobre/marca" : "about/brand"}/`,
  privacy: (lang: Lang) => (lang === "pt" ? "/privacidade/" : "/en/privacy/"),
  lgpd: (lang: Lang) => `${base(lang)}lgpd/`,
  whoCanRead: (lang: Lang) => `${base(lang)}${privacyRegister.slug[lang]}/`,
  accessibility: (lang: Lang) => `${base(lang)}${accessibilityRegister.slug[lang]}/`,
  versions: (lang: Lang) => `${base(lang)}${lang === "pt" ? "versoes" : "versions"}/`,
  terms: (lang: Lang) => (lang === "pt" ? "/termos/" : "/en/terms/"),
  feedRules: (lang: Lang) => (lang === "pt" ? "/regras-dos-feeds/" : "/en/feed-rules/"),
  positions: (lang: Lang) => (lang === "pt" ? "/posicoes/" : "/en/positions/"),
  /** Brand mark invite link (bipe ADR 0162). The app makes PUBLIC_SITE_URL/marca/#<code>; the code stays in the fragment. */
  brandMark: (lang: Lang) => (lang === "pt" ? "/marca/" : "/en/brand-mark/"),
  docs: (lang: Lang, slug = "") => `${base(lang)}docs/${slug ? `${slug}/` : ""}`,
};

