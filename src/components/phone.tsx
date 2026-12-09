// The simulated Bipe iOS app. Sizes inside the phone are iOS points (1px = 1pt) and the
// whole phone is scaled with CSS zoom, so every value can be copied 1:1 from the SwiftUI source
// (old iOS app: TimelineItemBubbledStylerView, RoomHeaderView, MessageComposer, HomeScreenRoomCell).
import { createContext, useContext, useId, type CSSProperties, type ReactNode } from "react";
import { label, who } from "../cast";
import { chatBackground, markPath, t, type Lang } from "../shared";
import { useClock } from "./clock";
import { Icon, type IconName } from "./ui";

// iPhone 16 Pro in points: 402x874 screen, 62pt display corners. The bezel is half the real one, so the screen reads larger.
const SCREEN_W = 402, SCREEN_H = 874, SCREEN_R = 62, BEZEL = 7.5;
const BODY_W = SCREEN_W + 2 * BEZEL, BODY_H = SCREEN_H + 2 * BEZEL;

/** Apple's continuous corner (the iOS 7 rounded-rect bezier): the curve starts 1.53r from the corner, not r. */
function squircle(x: number, y: number, w: number, h: number, r: number) {
  const corners = [
    [x + w, y, 1, 0, 0, 1],
    [x + w, y + h, 0, 1, -1, 0],
    [x, y + h, -1, 0, 0, -1],
    [x, y, 0, -1, 1, 0],
  ] as const;
  const curve = [[1.52866483, 0], [1.08849296, 0], [0.86840694, 0], [0.63149399, 0.074911], [0.37282392, 0.16905899], [0.16905899, 0.37282392], [0.074911, 0.63149399], [0, 0.86840694], [0, 1.08849296], [0, 1.52866483]];
  let d = `M${+(x + 1.52866483 * r).toFixed(2)} ${y}`;
  for (const [cx, cy, ux, uy, vx, vy] of corners) {
    const pt = ([a, b]: number[]) => `${+(cx - a * r * ux + b * r * vx).toFixed(2)} ${+(cy - a * r * uy + b * r * vy).toFixed(2)}`;
    d += `L${pt(curve[0])}`;
    for (let i = 1; i < curve.length; i += 3) d += `C${pt(curve[i])} ${pt(curve[i + 1])} ${pt(curve[i + 2])}`;
  }
  return `${d}Z`;
}

const svgUrl = (w: number, h: number, paths: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${paths}</svg>`)}")`;

// The phone keeps a fixed aspect ratio, so the stretched SVGs never distort the corners.
const PHONE_SHAPE = {
  "--phone-body": svgUrl(BODY_W, BODY_H,
    `<path fill="#3a3d44" d="${squircle(0, 0, BODY_W, BODY_H, SCREEN_R + BEZEL)}"/>` +
    `<path fill="#15171b" d="${squircle(1.5, 1.5, BODY_W - 3, BODY_H - 3, SCREEN_R + BEZEL - 1.5)}"/>`),
  "--phone-screen": svgUrl(SCREEN_W, SCREEN_H, `<path d="${squircle(0, 0, SCREEN_W, SCREEN_H, SCREEN_R)}"/>`),
  "--phone-ratio": `${BODY_W} / ${BODY_H}`,
  "--phone-bezel": `${BEZEL}px`,
} as CSSProperties;

type Layout = "chat" | "list" | "form";

/**
 * The app palette of the phones inside (ADR 0213). The phone sets data-palette, so the themed --bipe-* variables
 * (accent, own bubble, chat background) take that palette, as in the app. The site around the phone stays açaí.
 */
export const PhonePalette = createContext("acai");

/**
 * The chat background of the app (ADR 0213, BipeChatBackground marca): blobs and Bipe marks on
 * --bipe-chat-background, behind the whole chat screen. Places come from bipe-shared appThemes.chatBackground.
 */
function ChatBackdrop() {
  const id = useId().replace(/:/g, "");
  const long = Math.max(SCREEN_W, SCREEN_H), short = Math.min(SCREEN_W, SCREEN_H);
  const tone = (t: string) => `var(--bipe-${t.replace(/\./g, "-").replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)})`;
  return (
    <svg className="chat-bg" viewBox={`0 0 ${SCREEN_W} ${SCREEN_H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        {chatBackground.blobs.map((b, i) => (
          <radialGradient key={i} id={`${id}b${i}`}>
            <stop offset="0" style={{ stopColor: tone(b.tone), stopOpacity: chatBackground.blobOpacity }} />
            <stop offset="1" style={{ stopColor: tone(b.tone), stopOpacity: 0 }} />
          </radialGradient>
        ))}
      </defs>
      <rect width={SCREEN_W} height={SCREEN_H} style={{ fill: "var(--bipe-chat-background)" }} />
      {chatBackground.blobs.map((b, i) => (
        <circle key={i} cx={b.x * SCREEN_W} cy={b.y * SCREEN_H} r={b.radius * long} fill={`url(#${id}b${i})`} />
      ))}
      {chatBackground.marks.map((m, i) => {
        // The mark path fills 8 to 56 of its 64-unit box.
        const k = (m.side * short) / 48;
        return <path key={i} d={markPath} transform={`translate(${m.x * SCREEN_W - 8 * k} ${m.y * SCREEN_H - 8 * k}) scale(${k})`} style={{ fill: tone(m.tone), fillOpacity: m.opacity }} />;
      })}
    </svg>
  );
}

/**
 * The one phone frame. Every simulated screen renders through it.
 * `layout`: "chat" is a room (back button, header pill, timeline from the bottom, composer).
 * "list" is a tab root (large title, rows from the top). "form" is a pushed screen (back button, inline title).
 * `head` is the header pill content, the large title or the inline title. `footer` replaces the composer.
 */
/** `composer`: keep the composer under a footer bar (identity-change and theft bars sit above it). */
export function Phone({ lang, head, children, layout = "chat", footer, composer = false }: { lang: Lang; head: ReactNode; children: ReactNode; layout?: Layout; footer?: ReactNode; composer?: boolean }) {
  const palette = useContext(PhonePalette);
  return (
    <div className="phone" style={PHONE_SHAPE} data-palette={palette === "acai" ? undefined : palette} aria-hidden="true">
      <div className="screen">
        {layout === "chat" && <ChatBackdrop />}
        <StatusBar lang={lang} />
        <NavBar layout={layout}>{head}</NavBar>
        <div className={`screen-body ${layout}`}>{children}</div>
        {footer ?? (layout === "chat" && <Composer lang={lang} />)}
        {footer && composer && <Composer lang={lang} />}
        <div className="home-indicator" />
      </div>
    </div>
  );
}

/** iOS status bar: the viewer's time, then signal, Wi-Fi and a full battery, in the iOS 27 style (solid battery, no outline). No Dynamic Island (MZ, 2 November 2026), as on the store panels. */
function StatusBar({ lang }: { lang: Lang }) {
  return (
    <div className="statusbar">
      <time className="clock" data-clock={lang}>{useClock(lang)}</time>
      <svg className="sysicons" width="77" height="14" viewBox="0 0 66 12" fill="currentColor">
        <rect x="0" y="8" width="3" height="4" rx="1" />
        <rect x="4.5" y="6" width="3" height="6" rx="1" />
        <rect x="9" y="3.5" width="3" height="8.5" rx="1" />
        <rect x="13.5" y="1" width="3" height="11" rx="1" />
        <path d="M21.21 4.41A9.6 9.6 0 0 1 34.79 4.41M23.83 7.03A5.9 5.9 0 0 1 32.17 7.03" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
        <path d="M28 11.2L25.95 9.15A2.9 2.9 0 0 1 30.05 9.15Z" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
        <rect x="40.5" y=".5" width="22" height="11" rx="3.6" />
        <rect x="63.3" y="4" width="1.7" height="4" rx=".85" />
      </svg>
    </div>
  );
}

/** iOS 26 navigation bar: glass back button, then the room header pill or an inline title. A tab root has a large title. */
function NavBar({ layout, children }: { layout: Layout; children: ReactNode }) {
  if (layout === "list") return <div className="navbar large">{children}</div>;
  return (
    <div className={`navbar ${layout}`}>
      <span className="glass round"><Icon name="back" size={22} /></span>
      {layout === "chat" ? <div className="glass header-pill">{children}</div> : <div className="nav-title">{children}</div>}
    </div>
  );
}

/** Empty composer: attachment button, text field with the placeholder, voice message button. */
function Composer({ lang }: { lang: Lang }) {
  return (
    <div className="composer">
      <span className="glass round"><Icon name="plus" size={22} /></span>
      <div className="glass field">{t(lang, "bipe_app_timeline_composer_placeholder")}</div>
      <span className="glass round"><Icon name="mic" size={22} /></span>
    </div>
  );
}

/**
 * Floating iOS 26 tab bar (ADR 0053): Conversas, Grupos, Você, and search on its own.
 * `company`: a work account (spec app-tabs) has Conversas, Trabalho, Você; Agenda opens inside Trabalho.
 */
export function TabBar({ lang, active, company = false }: { lang: Lang; active: "chats" | "work" | "you"; company?: boolean }) {
  const tabs: [string, IconName, string][] = [
    ["chats", "chat", "bipe_tab_chats"],
    company ? ["work", "briefcase", "bipe_tab_work"] : ["groups", "group", "bipe_tab_groups"],
    ["you", "person", "bipe_tab_you"],
  ];
  return (
    <div className="tabbar">
      <div className="glass tabs">
        {tabs.map(([id, icon, key]) => (
          <span key={id} className={id === active ? "on" : ""}><Icon name={icon} size={24} />{t(lang, key)}</span>
        ))}
      </div>
      <span className="glass round search"><Icon name="search" size={22} /></span>
    </div>
  );
}

/** Where a timeline item sits in a run of messages from one sender. Decides the square corners and the gap above. */
export type Run = "single" | "first" | "middle" | "last";

/** Runs for a timeline. `null` is an item that is not a message (a card), which breaks a run. */
export function runs(senders: (string | null)[]): Run[] {
  return senders.map((s, i) => {
    const prev = s !== null && senders[i - 1] === s;
    const next = s !== null && senders[i + 1] === s;
    return prev ? (next ? "middle" : "last") : next ? "first" : "single";
  });
}

/**
 * A message bubble with its time, as the app draws it (TimelineRowView): in a group room the sender's name and seal
 * sit inside the first bubble of a run, in accent ink, with no avatar. `warning` (the scam warning) sits inside the
 * bubble, under the text and before the time. `sender` is a cast id; pass it only in group rooms.
 */
export function Bubble({ lang, out = false, run = "single", sender, savedAs, mark, warning, children }: {
  lang: Lang; out?: boolean; run?: Run; sender?: string; savedAs?: string; mark?: ReactNode; warning?: ReactNode; children: ReactNode;
}) {
  const time = useClock(lang);
  const head = sender && !out && (run === "single" || run === "first");
  const e = sender ? who(sender) : null;
  return (
    <div className={`bubble-row ${out ? "out" : "in"} ${run}`}>
      <div className={`bubble ${out ? "out" : "in"} ${run}${warning ? " warned" : ""}`}>
        {head && e && <span className="sender-name">{label(e, savedAs)} {mark}</span>}
        <span className="text">{children}</span>
        {warning}
        <time className="time" data-clock={lang}>{time}</time>
      </div>
    </div>
  );
}
