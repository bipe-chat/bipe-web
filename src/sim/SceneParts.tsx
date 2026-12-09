// Parts of the phone scenes added for the feature pages (bipe#176). Text comes from the app strings
// through t(); a label the app has no string for yet is site copy in chrome[lang].sim.
import { useEffect, useState } from "react";
import { Avatar, label, who, type CastEntry } from "../cast";
import { Seal } from "../components/brand";
import { Icon, TrustCard } from "../components/ui";
import { chrome } from "../copy";
import { handleProblem, reg, t, type Lang } from "../shared";
import { reducedMotion } from "../platform";
import { FakeQr } from "./PixCard";
import { text, type Line, type Request, type RequestRow, type Text } from "./scenes";
import { TrustMark } from "./ScenePhone";
import "./PixCard.css";

const VERIFIED = ["pix", "govbr", "institution", "company"];

/** Money pause (spec scam-warning, BipeMoneyPause): "Espere 5 s" counts down inside the scam warning of a money kind; copy and links stay off until it ends. */
export function PauseLeft({ lang, seconds }: { lang: Lang; seconds: number }) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    if (reducedMotion()) return;
    if (left <= 0) return;
    const id = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(id);
  }, [left]);
  return left > 0 ? <span className="pause-left">{t(lang, "bipe_pause_countdown", String(left))}</span> : null;
}

/** A charge from a CNPJ-verified institution or company. No link: the payer pays by Pix in the bank app. */
export function ChargeCard({ lang, from, amount, description, paid }: { lang: Lang; from: CastEntry; amount: string; description: string; paid: boolean }) {
  return (
    <div className={`pixreq ${paid ? "received" : "issued"}`}>
      <div className="pixreq-head">
        <span><Icon name="pix" size={14} /> {chrome[lang].sim.charge}</span>
        <span className={`pixreq-chip${paid ? " paid" : ""}`}>{t(lang, paid ? "bipe_charge_status_paid" : "bipe_charge_status_pending")}</span>
      </div>
      <div className="pixreq-main">
        <div>
          <strong className="pixreq-amount">{amount}</strong>
          <div className="pixreq-desc">{description}</div>
          <div className="pixreq-to">{from.name} <TrustMark lang={lang} trust={from.trust} size={13} /></div>
        </div>
        {!paid && <FakeQr seed={`${from.id}${amount}`} />}
      </div>
      <p className="pixreq-bank">CNPJ {from.cnpj}</p>
      {!paid && <div className="pixreq-action">{t(lang, "bipe_pix_card_copy")}</div>}
    </div>
  );
}

export function PollCard({ lang, line, from }: { lang: Lang; line: Extract<Line, { card: "poll" }>; from?: CastEntry }) {
  const c = chrome[lang].sim;
  const total = line.options.reduce((n, o) => n + o.votes, 0);
  // A company's question (spec question-card, ADR 0081): the seal and "Pergunta de <name>", big options, then the answer.
  if (line.ask) {
    const mine = line.mine !== undefined ? text(line.options[line.mine].label, lang) : null;
    return (
      <div className="poll question">
        <div className="poll-head">{from && <TrustMark lang={lang} trust={from.trust} size={14} />} {t(lang, "bipe_app_question_from", from ? label(from) : "")}</div>
        <strong>{text(line.question, lang)}</strong>
        {line.options.map((o, i) => (
          <div className={`poll-option${i === line.mine ? " mine" : ""}`} key={i}>
            <div className="poll-row"><span>{text(o.label, lang)}</span>{i === line.mine && <Icon name="check" size={14} />}</div>
          </div>
        ))}
        {mine && <span className="sub">{t(lang, "bipe_app_question_your_answer", mine)}</span>}
        {mine && <span className="sub">{t(lang, "bipe_app_question_change_hint")}</span>}
      </div>
    );
  }
  return (
    <div className="poll">
      <div className="poll-head"><Icon name="check" size={14} /> {c.poll}</div>
      <strong>{text(line.question, lang)}</strong>
      {line.options.map((o, i) => (
        <div className={`poll-option${i === line.mine ? " mine" : ""}`} key={i}>
          <div className="poll-row"><span>{text(o.label, lang)}</span><span>{o.votes}</span></div>
          <div className="bar"><div style={{ width: `${(o.votes / total) * 100}%` }} /></div>
        </div>
      ))}
      <div className="sub">{c.votes(total)}</div>
    </div>
  );
}

/** A request to join a verified-only group. A verified person can be approved; without a seal the request does not go in. */
export function JoinCard({ lang, id }: { lang: Lang; id: string }) {
  const c = chrome[lang].sim;
  const e = who(id);
  const verified = VERIFIED.includes(e.trust);
  return (
    <div className="join">
      <div className="join-who">
        <Avatar id={id} size={32} />
        <div>
          <div className="name">{label(e)} <TrustMark lang={lang} trust={e.trust} size={14} /></div>
          <div className="sub">{c.joinTitle}</div>
        </div>
      </div>
      {verified ? (
        <TrustCard level="verified" icon="check" title={t(lang, "bipe_badge_verified_name", e.name ?? "")}>
          <div className="buttons"><span>{c.approve}</span><span>{c.decline}</span></div>
        </TrustCard>
      ) : (
        <TrustCard level="caution" icon="warning" title={c.joinNoSealTitle}>{c.joinNoSeal}</TrustCard>
      )}
    </div>
  );
}

/** Message requests above the chats: who asks, how new the account is, accept or ignore. */
/**
 * The Pedidos row (spec chat-requests, iOS ChatRequestsRow): one list row at the top of Conversas with the count.
 * A request never shows in the chat list and carries no message text, so the row shows no preview and no name.
 */
export function Requests({ lang, rows }: { lang: Lang; rows: RequestRow[] }) {
  return (
    <div className="requests-row msg">
      <span className="req-icon"><Icon name="person" size={26} /></span>
      <div className="inbox-main">
        <div className="inbox-top"><span className="name">{t(lang, "bipe_requests_title")}</span></div>
        <div className="inbox-bottom"><span className="preview">{t(lang, "bipe_requests_row_body")}</span><span className="unread">{rows.length}</span></div>
      </div>
    </div>
  );
}

/** New chat by @: every typed handle runs through the reference handle rules. */
/**
 * The impostor's side of reserved names and lookalikes (spec handle-pick): someone tries to take a bank's @ in
 * "Nome de usuário", and each attempt, disguised letters included, is refused by the reference rules.
 */
export function Lookup({ lang, typed, beat }: { lang: Lang; typed: string[]; beat: number }) {
  return (
    <>
      {typed.slice(0, beat).map((h) => {
        const problem = handleProblem(h, reg);
        return (
          <div className="msg lookup" key={h}>
            <div className="handle-field mono">@{h}</div>
            {problem === "reserved"
              ? <TrustCard level="caution" icon="warning" title={t(lang, "bipe_handle_reserved")} />
              : <TrustCard level="verified" title={t(lang, "bipe_handle_available")} />}
          </div>
        );
      })}
    </>
  );
}

/** Scan a profile QR code: the viewfinder, then the profile, then the chat opens (beat 3 is drawn by ScenePhone). */
export function Scan({ lang, id, beat }: { lang: Lang; id: string; beat: number }) {
  const e = who(id);
  return (
    <>
      <div className="viewfinder msg"><FakeQr seed={`@${e.handle}`} size={150} /></div>
      <p className="sub scan-hint">{chrome[lang].sim.scanHint}</p>
      {beat >= 2 && (
        <div className="card msg scan-profile">
          <Avatar id={id} size={56} />
          <div>
            <strong>{e.name} <TrustMark lang={lang} trust={e.trust} size={14} /></strong>
            <div className="mono sub">bipe.chat/@{e.handle}</div>
          </div>
          <span className="pill">{t(lang, "bipe_invites_chat")}</span>
        </div>
      )}
    </>
  );
}

/** Verification by Pix: the step, the R$ 0,01 Pix from the person's own bank, then the seal with the bank's name. */
export function VerifyPix({ lang, me, beat }: { lang: Lang; me: string; beat: number }) {
  const e = who(me);
  const name = e.name ?? "";
  return (
    <>
      <div className="ladder-me msg"><Avatar id={me} size={56} /><div><strong>{beat >= 3 ? name : e.short}</strong> {beat >= 3 && <Seal size={14} label={t(lang, "bipe_badge_verified")} />}<div className="sub">@{e.handle}</div></div></div>
      {beat >= 1 && <div className="msg"><TrustCard level="neutral" icon="pix" title={t(lang, "bipe_trust_step_pix")}>{t(lang, "bipe_trust_step_pix_body")}</TrustCard></div>}
      {beat >= 2 && (
        <div className="msg bank-sheet">
          <div className="sub">{chrome[lang].pix.bankApp}</div>
          <strong>R$ 0,01</strong>
          <div>{chrome[lang].sim.bankFrom(name)}</div>
        </div>
      )}
      {beat >= 3 && <div className="msg"><TrustCard level="verified" icon="check" title={t(lang, "bipe_badge_verified")}>{t(lang, "bipe_badge_verified_name", name)}</TrustCard></div>}
    </>
  );
}

/**
 * gov.br verification (spec govbr-verify, iOS GovbrVerifyView): sign a short Bipe document in the gov.br app.
 * Two numbered buttons in sequence (the next step is the prominent one), the safety line, then the verified name.
 */
export function VerifyGovbr({ lang, me, beat }: { lang: Lang; me: string; beat: number }) {
  const e = who(me);
  const name = e.name ?? "";
  const done = beat >= 3;
  return (
    <div className="govbr">
      <p className="form-card msg">{t(lang, "bipe_govbr_intro")}</p>
      <span className="sub msg">{t(lang, "bipe_govbr_needs_level")}</span>
      <div className="form-card msg">
        {done ? (
          <TrustCard level="verified" icon="check">{t(lang, "bipe_govbr_verified", name)}</TrustCard>
        ) : beat === 2 ? (
          <span className="sub">{t(lang, "bipe_govbr_checking")}</span>
        ) : (
          <>
            <span className="step-btn next"><b>1</b>{t(lang, "bipe_govbr_download")}</span>
            <span className="step-btn"><b>2</b>{t(lang, "bipe_govbr_upload")}</span>
          </>
        )}
      </div>
      <span className="sub msg">{t(lang, "bipe_govbr_safety")}</span>
    </div>
  );
}

/** Contacts already on Bipe: name and @ only, never the number. Then the switch to be found by number. */
export function Contacts({ lang, found, beat }: { lang: Lang; found: string[]; beat: number }) {
  return (
    <>
      <p className="sub msg">{t(lang, "bipe_contacts_intro")}</p>
      {found.slice(0, beat).map((id) => {
        const e = who(id);
        return (
          <div className="contact-row msg" key={id}>
            <Avatar id={id} size={40} />
            <div className="contact-main">
              <span className="name">{label(e)} <TrustMark lang={lang} trust={e.trust} size={14} /></span>
              {e.handle && <span className="sub">@{e.handle}</span>}
            </div>
            <span className="pill">{t(lang, "bipe_invites_chat")}</span>
          </div>
        );
      })}
      {beat > found.length && (
        <>
          {/* The switch to be found by number lives in Privacidade, not here (spec contacts). */}
          <div className="contact-row msg"><span className="link">{t(lang, "bipe_contacts_invite")}</span></div>
        </>
      )}
    </>
  );
}

// Text stickers, the kind people trade in Brazil. No emoji: they look different on every phone (linguagem.md).
export const STICKERS = ["Bom dia", "Valeu", "Kkkkk", "Amém", "Saudade", "Bora", "Fechou", "Boa noite"];

/** The sticker picker in place of the composer: your packs and the room's packs. */
export function StickerPicker({ lang }: { lang: Lang }) {
  return (
    <div className="stickers-panel">
      <div className="stickers-tabs"><span className="on">{t(lang, "bipe_stickers_pack_personal")}</span><span>{t(lang, "bipe_stickers_pack_room")}</span></div>
      <div className="stickers-grid">{STICKERS.map((s, i) => <span className={`sticker-art s${i % 4}`} key={s}>{s}</span>)}</div>
    </div>
  );
}

/** In an announcements room only admins post: a note in place of the composer. */
export function ReadOnlyBar({ lang }: { lang: Lang }) {
  return <div className="composer readonly">{chrome[lang].sim.readOnly}</div>;
}

/** The call line in the timeline (ADR 0186): kind of call and its length, or a missed call. */
export function CallLine({ lang, line }: { lang: Lang; line: Extract<Line, { card: "call" }> }) {
  const kind = t(lang, line.video ? "bipe_call_video" : "bipe_call_voice");
  return (
    <div className="call-line">
      <Icon name={line.video ? "video" : "call"} size={16} />
      <span>{line.missed ? t(lang, "bipe_call_missed") : `${kind}, ${t(lang, "bipe_call_duration", String(line.minutes ?? 1))}`}</span>
    </div>
  );
}

/** A voice message: play button, waveform, length, and the sender's transcript under it (ADR 0023). */
export function VoiceBody({ lang, length, transcript }: { lang: Lang; length: string; transcript: string }) {
  const bars = [6, 10, 14, 9, 16, 12, 7, 13, 18, 11, 8, 15, 10, 6, 12, 9, 14, 7];
  return (
    <span className="voice">
      <span className="voice-player">
        <span className="voice-play" title={t(lang, "bipe_app_voice_play")}>▶</span>
        <span className="voice-wave">{bars.map((h, i) => <i key={i} style={{ height: h }} />)}</span>
        <span className="voice-length">{length}</span>
      </span>
      <span className="voice-transcript"><strong>{t(lang, "bipe_voice_transcript_title")}</strong> {transcript}</span>
    </span>
  );
}

/** A shared location: a map from Bipe's own map server (ADR 0131), drawn here as a sketch, with its label. */
export function LocationBody({ lang, place, until }: { lang: Lang; place: string; until?: string }) {
  return (
    <span className="location">
      <svg className="location-map" viewBox="0 0 220 120" role="img" aria-label={place}>
        <rect width="220" height="120" className="map-land" />
        <circle cx="120" cy="58" r="30" className="map-park" />
        <path d="M0 40h220M0 92h220M60 0v120M170 0v120M0 120 220 0" className="map-road" />
        <path d="M120 64c-7-9-11-15-11-20a11 11 0 0 1 22 0c0 5-4 11-11 20Z" className="map-pin" />
        <circle cx="120" cy="44" r="4" className="map-pin-dot" />
        <text x="214" y="114" textAnchor="end" className="map-credit">© OpenStreetMap</text>
      </svg>
      <span className="location-label">
        <strong>{until ? t(lang, "bipe_app_location_live_title") : t(lang, "bipe_app_location_pinned")}</strong>
        <span className="sub">{until ? `${place} · ${t(lang, "bipe_app_location_live_until", until)}` : place}</span>
      </span>
    </span>
  );
}

type SettingsRow = { key: string; title: string; footer?: string; kind: string; planned?: unknown; flag?: unknown };
type SettingsGroup = { key: string; title: string; sections: { key: string; title?: string; footer?: string; rows: SettingsRow[] }[] };

/** Settings sections as the app draws them, from the one settings registry (bipe-shared registries/settings.json). */
export function SettingsList({ lang, groups, group, sections, on = [], beat }: { lang: Lang; groups: SettingsGroup[]; group: string; sections: string[]; on?: string[]; beat: number }) {
  const g = groups.find((x) => x.key === group);
  if (!g) throw new Error(`settings group ${group} is not in bipe-shared registries/settings.json`);
  return (
    <>
      {sections.slice(0, Math.max(1, beat)).map((key) => {
        const s = g.sections.find((x) => x.key === key);
        if (!s) throw new Error(`settings section ${group}.${key} is not in bipe-shared registries/settings.json`);
        const rows = s.rows.filter((r) => !r.planned && !r.flag);
        return (
          <div className="settings-section msg" key={key}>
            {s.title && <div className="settings-head">{t(lang, s.title)}</div>}
            <div className="settings-rows">
              {/* A row title with a placeholder names the phone's biometric: the sample phone is an iPhone with Face ID. */}
              {rows.map((r) => (
                <div className={`settings-row kind-${r.kind}`} key={r.key}>
                  <span>{t(lang, r.title, "Face ID")}</span>
                  {r.kind === "switch" && <span className={`switch${on.includes(r.key) ? " on" : ""}`} />}
                  {(r.kind === "link" || r.kind === "url") && <span className="chevron">›</span>}
                </div>
              ))}
            </div>
            {(s.footer || rows.find((r) => r.footer)) && <p className="sub settings-foot">{t(lang, s.footer ?? rows.find((r) => r.footer)!.footer!)}</p>}
          </div>
        );
      })}
    </>
  );
}

/** The app lock (ADR 0137): the 8 PIN dots fill in. */
export function AppLockScreen({ lang, beat }: { lang: Lang; beat: number }) {
  const filled = beat >= 1 ? 8 : 0;
  return (
    <div className="app-lock">
      <Icon name="lock" size={40} />
      <strong>{t(lang, "bipe_app_lock_title")}</strong>
      <span className="pin-dots">{Array.from({ length: 8 }, (_, i) => <i key={i} className={i < filled ? "on" : ""} />)}</span>
      <span className="sub">{t(lang, "bipe_app_lock_biometric", "Face ID")}</span>
    </div>
  );
}

/** The account switcher (ADR 0086, ADR 0135): each account on this phone, the first one active, then add one. */
export function AccountSwitcher({ lang, ids, beat }: { lang: Lang; ids: string[]; beat: number }) {
  return (
    <>
      {ids.slice(0, Math.max(1, beat)).map((id, i) => {
        const e = who(id);
        return (
          // A work account sits indented under its owner, with "Conta de trabalho" under its name (spec account-switcher).
          <div className={`contact-row msg${e.trust === "company" ? " indent" : ""}`} key={id}>
            <Avatar id={id} size={40} />
            <div className="contact-main">
              <span className="name">{label(e)} <TrustMark lang={lang} trust={e.trust} size={14} /></span>
              <span className="sub">{e.trust === "company" ? t(lang, "bipe_account_work_line") : e.handle ? `@${e.handle}` : ""}</span>
            </div>
            {i === 0 && <Icon name="check" size={18} />}
          </div>
        );
      })}
      {beat > ids.length && <div className="contact-row msg"><span className="link">{t(lang, "bipe_app_account_new")}</span></div>}
    </>
  );
}

/** Quem atende (ADR 0251, ADR 0252): the person in charge, the people who answer, then what they share. */
export function TeamList({ lang, attendants, beat }: { lang: Lang; attendants: string[]; beat: number }) {
  return (
    <>
      <div className="contact-row msg">
        <div className="contact-main">
          <span className="name">{t(lang, "bipe_team_you")}</span>
          <span className="sub">{t(lang, "bipe_team_role_owner")}</span>
        </div>
      </div>
      {attendants.slice(0, Math.max(0, beat - 1)).map((id) => {
        const e = who(id);
        return (
          <div className="contact-row msg" key={id}>
            <Avatar id={id} size={40} />
            <div className="contact-main">
              <span className="name">{label(e)}</span>
              <span className="sub">{t(lang, "bipe_team_role_attendant")}</span>
            </div>
          </div>
        );
      })}
      {beat > attendants.length + 1 && (
        <div className="contact-row msg">
          <div className="contact-main">
            <span className="name">{t(lang, "bipe_team_shared_title")}</span>
            <span className="sub">{t(lang, "bipe_team_shared_read")}</span>
          </div>
        </div>
      )}
    </>
  );
}

/** Theft protection (ADR 0044): the guardians you chose, and the people who chose you, with the mark action. */
export function Guardians({ lang, guardians, guarding, beat }: { lang: Lang; guardians: string[]; guarding: string[]; beat: number }) {
  const row = (id: string, action?: string) => {
    const e = who(id);
    return (
      <div className="contact-row msg" key={id}>
        <Avatar id={id} size={40} />
        <div className="contact-main"><span className="name">{label(e)} <TrustMark lang={lang} trust={e.trust} size={14} /></span></div>
        {action && <span className="danger-text">{action}</span>}
      </div>
    );
  };
  return (
    <>
      <p className="sub msg">{t(lang, "bipe_theft_intro")}</p>
      <div className="settings-head msg">{t(lang, "bipe_theft_guardians_section")}</div>
      {guardians.map((id) => row(id))}
      <div className="contact-row msg"><span className="link">{t(lang, "bipe_theft_add_guardian")}</span></div>
      <p className="sub msg">{t(lang, "bipe_theft_guardians_footer")}</p>
      {beat >= 2 && (
        <>
          <div className="settings-head msg">{t(lang, "bipe_theft_guarding_section")}</div>
          {guarding.map((id) => row(id, t(lang, "bipe_theft_mark_action")))}
        </>
      )}
      {/* The phone's own theft protection, last section of Proteção contra roubo (iOS OsTheftProtectionSection). */}
      <div className="form-card msg">
        <strong>{t(lang, "bipe_os_theft_row_title")}</strong>
        <span className="sub">{t(lang, "bipe_os_theft_row_body")}</span>
        <span className="link">{t(lang, "bipe_os_theft_action")}</span>
      </div>
    </>
  );
}

/**
 * One chat request (spec chat-request, iOS ChatRequestView): the initial (photos hidden by default), name, @, the
 * profile facts, the trust block and the caution lines, then the four actions. No message text before accept.
 */
export function RequestScreen({ lang, id, savedAs, request }: { lang: Lang; id: string; savedAs?: string; request: Request }) {
  const e = who(id);
  const verified = e.trust === "pix" || e.trust === "govbr";
  const name = e.name ?? "";
  const arg = (a: Text) => text(a, lang);
  // BipeRelationshipNames: a saved full name that differs is a mismatch; a family label or nickname asks.
  const nameWarning = verified && savedAs ? (savedAs.includes(" ") ? "mismatch" : "confirm") : "none";
  return (
    <div className="req-screen">
      <Avatar id={id} size={52} photo={false} />
      <strong className="request-name">{name}</strong>
      {e.handle && <span className="sub">@{e.handle}</span>}
      {request.facts?.map(([key, ...args]) => <span className="sub request-fact" key={key}>{t(lang, key, ...args.map(arg))}</span>)}
      <div className={`request-trust ${verified ? "verified" : "caution"}`}>
        {verified ? <span>{t(lang, "bipe_badge_verified_name_via", e.trust === "govbr" ? "gov.br" : "Pix", name)}</span>
          : e.trust === "external" ? <span>{t(lang, "bipe_banner_external")}</span>
          : <><strong>{t(lang, "bipe_banner_unverified_title")}</strong><span>{t(lang, "bipe_request_unverified_body")}</span></>}
      </div>
      {request.notContact && <TrustCard level="caution" icon="warning">{t(lang, "bipe_warning_not_your_contact", request.notContact)}</TrustCard>}
      {request.photoMatch && <TrustCard level="caution" icon="warning">{t(lang, "bipe_warning_photo_match", request.photoMatch)}</TrustCard>}
      {nameWarning === "mismatch" && <TrustCard level="danger" icon="warning">{t(lang, "bipe_warning_name_mismatch", name)}</TrustCard>}
      {nameWarning === "confirm" && (
        <TrustCard level="caution" title={t(lang, "bipe_warning_nickname_confirm_title")}>
          {t(lang, "bipe_warning_nickname_confirm_body", savedAs ?? "", name)}
          <div className="buttons"><span>{t(lang, "bipe_action_nickname_confirm_yes")}</span><span>{t(lang, "bipe_action_nickname_confirm_unsure")}</span></div>
        </TrustCard>
      )}
      <div className="request-actions">
        <span className="btn primary">{t(lang, "bipe_app_request_accept")}</span>
        <span className="btn">{t(lang, "bipe_app_request_decline")}</span>
        <span className="btn danger">{t(lang, "bipe_app_request_decline_block")}</span>
        <span className="btn danger">{t(lang, "bipe_dm_report")}</span>
      </div>
    </div>
  );
}

/** Spec identity-change: the bar above the composer when a verified person is no longer verified (new phone without the old one). */
export function IdentityChangeBar({ lang, name }: { lang: Lang; name: string }) {
  return (
    <div className="chat-bar caution">
      <TrustCard level="caution" icon="shield">{t(lang, "bipe_identity_change_verified_body", name)}
        <div className="buttons"><span>{t(lang, "bipe_identity_change_ok")}</span><span>{t(lang, "bipe_identity_change_learn_more")}</span></div>
      </TrustCard>
    </div>
  );
}

/** Spec chat-timeline: the red theft banner above the composer once a guardian marked the account as stolen (ADR 0044). */
export function TheftBar({ lang, name }: { lang: Lang; name: string }) {
  return <div className="chat-bar danger"><TrustCard level="danger" icon="warning" title={t(lang, "bipe_theft_banner_title")}>{t(lang, "bipe_theft_banner_body", name)}</TrustCard></div>;
}

/** The theft marker under a message sent near the time of the theft (TheftMarkChecks): a small red icon and line. */
export function TheftMarker({ lang }: { lang: Lang }) {
  return <span className="theft-marker"><Icon name="warning" size={12} />{t(lang, "bipe_theft_message_marker")}</span>;
}
