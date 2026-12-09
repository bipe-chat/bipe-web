// Pages the site no longer renders and where each one now lives (MZ, 9 December 2026: prune the long tail,
// lead with the Digital Peace strategy). Computed from the registries, so a retired feature page always
// points at its section. Hand-kept old paths stay in `redirects` in bipe-shared product.json.
import { FEATURE_PAGES, paths } from "./paths";
import { product, type Lang } from "./shared";

const LANGS: Lang[] = ["pt", "en"];
const base = (lang: Lang) => (lang === "pt" ? "/" : "/en/");

/** The audience pages (/para/, /for/) and where their reader now starts. */
const AUDIENCES: Record<string, { pt: string; en: string; to: (lang: Lang) => string }> = {
  builders: { pt: "devs-e-criativos", en: "builders", to: (l) => paths.docs(l) },
  families: { pt: "familias", en: "families", to: (l) => paths.scams(l) },
  abroad: { pt: "brasileiros-no-exterior", en: "brazilians-abroad", to: (l) => paths.home(l) },
  groups: { pt: "grupos-e-comunidades", en: "groups-and-communities", to: (l) => paths.tentpole(l, product.tentpoles.find((t) => t.id === "calm")!) },
  professionals: { pt: "profissionais", en: "professionals", to: (l) => paths.organisations(l) },
};
/** The organisation audience pages (/organizacoes/<slug>/). */
const ORG_AUDIENCES = [{ pt: "governo", en: "government" }, { pt: "instituicoes", en: "institutions" }, { pt: "financeiro", en: "finance" }, { pt: "parceiros", en: "partners" }];
/** The comparison pages (/compare/<app>/). */
const COMPARE_APPS = ["whatsapp", "signal", "telegram", "imessage", "rcs"];

export function retiredRedirects(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const lang of LANGS) {
    const trust = paths.tentpole(lang, product.tentpoles.find((t) => t.id === "trust")!);
    out[`${base(lang)}${lang === "pt" ? "recursos" : "features"}/`] = trust;
    for (const f of product.features) if (!FEATURE_PAGES.includes(f.id)) out[paths.featurePage(lang, f)] = paths.feature(lang, f);
    out[`${base(lang)}${lang === "pt" ? "para" : "for"}/`] = paths.home(lang);
    for (const a of Object.values(AUDIENCES)) out[`${base(lang)}${lang === "pt" ? "para" : "for"}/${a[lang]}/`] = a.to(lang);
    for (const a of ORG_AUDIENCES) out[`${paths.organisations(lang)}${a[lang]}/`] = paths.organisations(lang);
    out[`${base(lang)}compare/`] = paths.withWhatsApp(lang);
    for (const app of COMPARE_APPS) out[`${base(lang)}compare/${app}/`] = paths.withWhatsApp(lang);
  }
  return out;
}
