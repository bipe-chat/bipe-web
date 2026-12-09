// Agenda scenes (bipe/docs/scheduling.md, ADRs 0099 to 0103; built, parity.json). Labels come from the app strings
// (bipe_agenda_*) through t(); sample data is agendaDemo in scenes.ts; sample values are chrome[lang].sim.agenda.
import type { ReactNode } from "react";
import { Avatar, label, who } from "../cast";
import { Mark } from "../components/brand";
import { useClock } from "../components/clock";
import { Bubble, Phone, TabBar } from "../components/phone";
import { Icon } from "../components/ui";
import { chrome } from "../copy";
import { t, type Lang } from "../shared";
import { ChatHead, TrustMark } from "./ScenePhone";
import { agendaDemo as demo, text } from "./scenes";
import "./Agenda.css";

const picked = {
  service: demo.services[demo.pick.service],
  agenda: demo.agendas[demo.pick.agenda],
  time: demo.times[demo.pick.time],
};

/** The booking card, drawn by the app from the API and pinned above the chat with the business (ADR 0102). */
export function BookingCard({ lang }: { lang: Lang }) {
  const a = chrome[lang].sim.agenda;
  return (
    <div className="booking">
      <div className="booking-head">
        <span><Icon name="calendar" size={14} /> {t(lang, "bipe_agenda_card_title")}</span>
        <span className="booking-chip">{t(lang, "bipe_agenda_status_confirmed")}</span>
      </div>
      <strong>{text(picked.service.name, lang)}</strong>
      <div className="booking-line">{t(lang, "bipe_agenda_with", picked.agenda)} · {text(demo.date, lang)}, {a.hour(picked.time)}</div>
      <div className="booking-line muted">{demo.address}</div>
      <div className="booking-actions">
        <span>{t(lang, "bipe_agenda_add_to_calendar")}</span>
        <span>{t(lang, "bipe_agenda_reschedule")}</span>
        <span>{t(lang, "bipe_agenda_cancel")}</span>
      </div>
    </div>
  );
}

function Rows({ items, on }: { items: { title: string; sub?: string; lead?: ReactNode }[]; on: number }) {
  return (
    <div className="agenda-rows">
      {items.map((x, i) => (
        <div className={`agenda-row msg${i === on ? " on" : ""}`} key={x.title}>
          {x.lead}
          <div className="agenda-row-main"><strong>{x.title}</strong>{x.sub && <span className="sub">{x.sub}</span>}</div>
          {i === on && <Icon name="check" size={18} />}
        </div>
      ))}
    </div>
  );
}

/** Customer flow: profile, service, person, time, review, then the chat with the card. Beat 1 to 6. */
export function BookFlow({ lang, id, beat }: { lang: Lang; id: string; beat: number }) {
  const biz = who(id);
  const a = chrome[lang].sim.agenda;
  const step = Math.min(Math.max(beat, 1), 6);
  const head = <span className="agenda-nav">{label(biz)}</span>;
  if (step === 1) {
    return (
      <Phone lang={lang} layout="form" head={head}>
        <div className="msg link-page agenda-profile">
          <Avatar id={biz.id} size={72} />
          <strong>{label(biz)} <TrustMark lang={lang} trust={biz.trust} size={20} /></strong>
          <p className="sub">@{biz.handle}</p>
          <p className="sub">{t(lang, biz.trust === "institution" ? "bipe_badge_institution" : "bipe_badge_company")} · CNPJ {biz.cnpj}</p>
          <span className="pill wide"><Icon name="calendar" size={16} /> {t(lang, "bipe_agenda_book")}</span>
        </div>
      </Phone>
    );
  }
  if (step === 2) {
    return (
      <Phone lang={lang} layout="form" head={head}>
        <h3 className="agenda-title">{t(lang, "bipe_agenda_pick_service")}</h3>
        <Rows on={demo.pick.service} items={demo.services.map((s) => ({ title: text(s.name, lang), sub: `${t(lang, "bipe_agenda_duration", String(s.minutes))} · ${s.price}` }))} />
      </Phone>
    );
  }
  if (step === 3) {
    const people = [...demo.agendas.map((n) => ({ title: n, lead: <span className="agenda-initial">{n.charAt(0)}</span> })), { title: t(lang, "bipe_agenda_anyone"), lead: <span className="agenda-initial"><Icon name="group" size={16} /></span> }];
    return (
      <Phone lang={lang} layout="form" head={head}>
        <h3 className="agenda-title">{t(lang, "bipe_agenda_pick_person")}</h3>
        <Rows on={demo.pick.agenda} items={people} />
      </Phone>
    );
  }
  if (step === 4) {
    return (
      <Phone lang={lang} layout="form" head={head}>
        <h3 className="agenda-title">{t(lang, "bipe_agenda_pick_time")}</h3>
        <div className="agenda-week">
          {demo.week.map((d, i) => (
            <span key={d.n} className={`${i === demo.pick.day ? "on" : ""}${"full" in d ? " full" : ""}`}><small>{text(d.day, lang)}</small>{d.n}</span>
          ))}
        </div>
        <div className="agenda-times msg">
          {demo.times.map((x, i) => <span key={x} className={i === demo.pick.time ? "on" : ""}>{x}</span>)}
        </div>
      </Phone>
    );
  }
  if (step === 5) {
    return (
      <Phone lang={lang} layout="form" head={head}>
        <h3 className="agenda-title">{t(lang, "bipe_agenda_review_title")}</h3>
        <div className="agenda-review msg">
          <strong>{text(picked.service.name, lang)}</strong>
          <span>{t(lang, "bipe_agenda_with", picked.agenda)}</span>
          <span><Icon name="calendar" size={14} /> {text(demo.date, lang)}, {a.hour(picked.time)}</span>
          <span><Icon name="clock" size={14} /> {t(lang, "bipe_agenda_duration", String(picked.service.minutes))} · {picked.service.price}</span>
          <span className="sub">{demo.address}</span>
        </div>
        <p className="sub">{t(lang, "bipe_agenda_cancel_policy", a.hours(demo.cancelHours))}</p>
        <span className="pill wide agenda-confirm">{t(lang, "bipe_agenda_confirm")}</span>
        <p className="sub">{t(lang, "bipe_agenda_hold", a.minutes(demo.holdMinutes))}</p>
      </Phone>
    );
  }
  return (
    <Phone lang={lang} head={<ChatHead lang={lang} id={biz.id} trust={biz.trust} />}>
      <div className="booking-pin msg"><BookingCard lang={lang} /></div>
      <div className="msg"><Bubble lang={lang} out>{text(demo.note, lang)}</Bubble></div>
      <div className="msg"><Bubble lang={lang}>{text(demo.reply, lang)}</Bubble></div>
    </Phone>
  );
}

/**
 * Owner side (iOS AgendaOwnerView), opened from the Trabalho tab: the day bar, the person chips, "Publicada no
 * perfil", then one row per booking (time, customer, service · person, status) with the red "Agora" line.
 * Beat 1 the day, 2 the customer's booking arrives, 3 an Encaixe (walk-in) row.
 */
export function AgendaDay({ lang, beat }: { lang: Lang; beat: number }) {
  const a = chrome[lang].sim.agenda;
  const hhmm = (h: number) => `${String(Math.floor(h)).padStart(2, "0")}:${h % 1 ? "30" : "00"}`;
  const rows = demo.bookings
    .filter((b) => !b.fresh || beat >= 2)
    .map((b) => ({ ...b, walkIn: false }))
    .concat(beat >= 3 ? [{ ...demo.walkIn, walkIn: true }] : [])
    .sort((x, y) => x.start - y.start);
  const nowAt = rows.findIndex((r) => r.start > demo.now);
  return (
    <Phone lang={lang} layout="form" head={t(lang, "bipe_tab_agenda")} footer={<TabBar lang={lang} active="work" company />}>
      <div className="agenda-daybar msg"><Icon name="back" size={16} /><strong>{t(lang, "bipe_agenda_today")} · {text(demo.week[demo.pick.day].day, lang)} {demo.week[demo.pick.day].n}</strong><span className="flip"><Icon name="back" size={16} /></span></div>
      <div className="agenda-chips msg">
        <span className="on">{t(lang, "bipe_agenda_all_people")}</span>
        {demo.agendas.map((n) => <span key={n}>{n}</span>)}
      </div>
      <p className="sub msg">{t(lang, "bipe_agenda_published")}</p>
      <div className="agenda-rows">
        {rows.map((r, i) => (
          <div key={`${r.agenda}${r.start}`}>
            {i === nowAt && <div className="agenda-nowline"><span>{t(lang, "bipe_agenda_now")}</span></div>}
            <div className={`agenda-row msg${r.fresh || r.walkIn ? " on" : ""}`}>
              <span className="agenda-time">{a.hour(hhmm(r.start))}</span>
              <div className="agenda-row-main">
                <strong>{r.walkIn ? `${label(who(r.who))} · ${t(lang, "bipe_agenda_walk_in")}` : label(who(r.who))}</strong>
                <span className="sub">{text(demo.services[r.service].name, lang)} · {demo.agendas[r.agenda]}</span>
              </div>
              <span className="sub">{t(lang, "bipe_agenda_status_confirmed")}</span>
            </div>
          </div>
        ))}
      </div>
    </Phone>
  );
}

/**
 * A Bipe push (bipe-api business-pushes.ts): content-free, so the phone shows fixed text from the app strings.
 * No business name, service or time ever shows on the lock screen.
 */
export function Push({ lang, title, body }: { lang: Lang; title?: string; body: string }) {
  return (
    <div className="push msg">
      <div className="push-head"><span className="push-icon"><Mark size={14} /></span> Bipe <span className="sub">{chrome[lang].sim.agenda.now}</span></div>
      {title && <strong>{title}</strong>}
      <p>{body}</p>
    </div>
  );
}

/** The reminder: a content-free push on the lock screen, then a tap opens the chat with the booking card. */
export function AgendaReminder({ lang, id, beat }: { lang: Lang; id: string; beat: number }) {
  const a = chrome[lang].sim.agenda;
  const biz = who(id);
  if (beat >= 2) {
    return (
      <Phone lang={lang} head={<ChatHead lang={lang} id={biz.id} trust={biz.trust} />}>
        <div className="booking-pin msg"><BookingCard lang={lang} /></div>
        {beat >= 3 && <div className="msg"><Bubble lang={lang} out>{text(demo.note, lang)}</Bubble></div>}
      </Phone>
    );
  }
  return (
    <Phone lang={lang} layout="list" head="">
      <div className="lock">
        <span className="lock-day">{a.lockDay}</span>
        <time className="lock-time" data-clock={lang}>{useClock(lang)}</time>
      </div>
      {beat >= 1 && <Push lang={lang} title={t(lang, "bipe_push_booking_tomorrow_title")} body={t(lang, "bipe_push_booking_tomorrow_body")} />}
    </Phone>
  );
}
