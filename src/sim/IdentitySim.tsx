import { TrustCard } from "../components/ui";
import { Phone } from "../components/phone";
import { normalize, reg, t, type Lang } from "../shared";
import { Stage } from "./Stage";

/** The reserved-name category of a display name after normalisation and homoglyph folding, or null. */
export function reservedCategory(name: string): string | null {
  const n = normalize(name, reg.homoglyphs.map);
  for (const [cat, names] of Object.entries(reg.reserved.categories)) if (names.includes(n)) return cat;
  return null;
}

// Display names an impostor tries in Seu perfil (spec profile-edit), one after another. The reserved-name
// result is computed live by the reference logic. "Itаú" uses a Cyrillic "а"; "Bradesc0" ends in a zero.
// The last one is an ordinary name, so the demo also shows that normal names pass.
const NAMES = ["Itаú", "Bradesc0", "gov.br", "Caixa Econômica Federal", "Ana Souza"];
const hold = (beat: number) => (beat === 0 ? 700 : beat >= NAMES.length ? 4200 : 2000);

export function IdentitySim({ lang, caption }: { lang: Lang; caption: string }) {
  return (
    <Stage lang={lang} caption={caption} steps={NAMES.length} holdMs={hold}>
      {(beat) => {
        const name = NAMES[Math.max(0, Math.min(beat, NAMES.length) - 1)];
        const reserved = beat > 0 && reservedCategory(name);
        return (
          <Phone lang={lang} layout="form" head={t(lang, "bipe_settings_profile")}>
            <p className="small muted handle-footer">{t(lang, "bipe_profile_display_name")}</p>
            <div className="handle-field">{beat === 0 ? "" : name}</div>
            <div className="msg" key={beat}>
              {beat > 0 && (reserved
                ? <TrustCard level="caution" icon="warning" title={t(lang, "bipe_app_profile_name_reserved")} />
                : <span className="save-pill">{t(lang, "bipe_app_save")}</span>)}
            </div>
            <p className="small muted handle-footer">{t(lang, "bipe_profile_display_name_footer")}</p>
          </Phone>
        );
      }}
    </Stage>
  );
}
