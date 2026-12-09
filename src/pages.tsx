import { chrome } from "./copy";
import { CodeList } from "./components/code";
import { AppIcon, Mark } from "./components/brand";
import brandAssets from "./components/brand-assets.json";
import officialAccounts from "@shared/registries/official-accounts.json";
import { DownloadButtons, FeatureIcon, Icon, MoreLink, PlatformStatus } from "./components/ui";
import { Island } from "./island-registry";
import { FEATURE_PAGES, paths } from "./paths";
import { assignScript, HEADLINE } from "./experiment";
import { BusinessFigure } from "./sim/BusinessFigure";
import { WorkAccountFigure, WorkAccountTerms } from "./sim/WorkAccountFigure";
import { Figure } from "./sim/Figure";
import { NoAdsFigure } from "./sim/NoAdsFigure";
import { ScenePhone, TrustMark } from "./sim/ScenePhone";
import { scenes, SIMS, type SceneId } from "./sim/scenes";
import { Avatar, cast, label } from "./cast";
import { WhoCanReadSummary } from "./pages/PrivacyPage";
import { storeSets } from "./store";
import { codeLinks, distribution, paletteColours, t, privacyRegister, product, publicRepo, publicRepos, type Feature, type Lang, type LevelId, type Tentpole } from "./shared";

function Demo({ lang, tp, index, tone }: { lang: Lang; tp: Tentpole; index: number; tone?: string }) {
  const id = tp.demos[index];
  if (!id) return <NoAdsFigure lang={lang} />;
  return <Figure lang={lang} id={id} caption={tp[lang].demos[index]?.caption ?? ""} tone={tone} />;
}

function Points({ items }: { items: string[] }) {
  return <ul className="points">{items.map((p) => <li key={p}><Icon name="check" />{p}</li>)}</ul>;
}

function TentpoleSection({ lang, tp, flip, headingLevel = 2, tone }: { lang: Lang; tp: Tentpole; flip?: boolean; headingLevel?: 1 | 2; tone?: string }) {
  const H = headingLevel === 1 ? "h1" : "h2";
  return (
    <div className={`split${flip ? " flip" : ""}`}>
      <div>
        <H>{tp[lang].title}</H>
        <p className="lede">{tp[lang].summary}</p>
        <Points items={tp[lang].points} />
        {headingLevel === 2 && <p style={{ marginTop: 24 }}><MoreLink href={paths.tentpole(lang, tp)}>{chrome[lang].more}</MoreLink></p>}
      </div>
      <Demo lang={lang} tp={tp} index={0} tone={tone} />
    </div>
  );
}


export function HomePage({ lang }: { lang: Lang }) {
  const c = chrome[lang];
  const lead = product.tentpoles[0];
  const calm = product.tentpoles.find((tp) => tp.id === "calm")!;
  const byId = (id: string) => product.features.find((f) => f.id === id)!;
  // The company section (MZ, 2 November 2026): optional until bipe-shared main has home.business.
  const biz = product.home.business;
  return (
    <>
      <section className="wrap hero">
        <div>
          <h1 id="hero-title">{product.promise[lang].title}</h1>
          {lang === "pt" && HEADLINE.active && <script dangerouslySetInnerHTML={{ __html: assignScript() }} />}
          <p className="lede">{product.promise[lang].lede}</p>
          <p className="hero-actions">
            <a className="button primary" href={paths.download(lang)}>{c.home.try}</a>
            <a className="button secondary" href={paths.withWhatsApp(lang)}>{product.withWhatsApp[lang].nav}</a>
          </p>
          <p className="small muted" style={{ marginTop: 14 }}>{c.home.testing}</p>
        </div>
        <Demo lang={lang} tp={lead} index={0} tone="acai" />
      </section>
      <section className="wrap">
        <ul className="proof">
          {product.home.proof.map((id) => {
            const f = byId(id);
            return <li key={id}><a href={paths.feature(lang, f)}><FeatureIcon f={f} /><span><strong>{f[lang].name}</strong><span className="small muted">{f[lang].body}</span></span></a></li>;
          })}
        </ul>
      </section>
      <section className="wrap section"><TentpoleSection lang={lang} tp={calm} flip tone="jenipapo" /></section>
      <section className="wrap section">
        <h2>{c.home.featuresTitle}</h2>
        <div className="grid" style={{ marginTop: 24 }}>
          {product.home.features.map((id) => <FeatureCard lang={lang} f={byId(id)} key={id} />)}
        </div>
        <p className="more-links"><MoreLink href={paths.tentpole(lang, lead)}>{lead[lang].name}</MoreLink><MoreLink href={paths.scams(lang)}>{c.scams}</MoreLink></p>
      </section>
      {biz && (
        <section className="wrap section" id="empresas">
          <div className="band tone-goiaba">
            <h2>{biz[lang].title}</h2>
            <p className="lede">{biz[lang].line}</p>
            <div className="grid" style={{ marginTop: 24 }}>
              {biz.features.map((id) => <FeatureCard lang={lang} f={byId(id)} key={id} />)}
            </div>
            <p className="more-links"><MoreLink href={paths.organisations(lang)}>{product.organisations[lang].nav}</MoreLink></p>
          </div>
        </section>
      )}
      <section className="wrap section" id="convite">
        <div className="closing">
          <div>
            <h2>{c.home.joinTitle}</h2>
            <p className="muted">{c.waitlist.heroLead}</p>
            <Island name="WaitlistForm" props={{ lang, platform: "auto", source: paths.home(lang) }} />
            <p className="closing-links"><a className="button secondary compact" href={paths.download(lang)}>{c.home.hasInvite}</a><a className="small" href={paths.help(lang)}>{c.home.help}</a></p>
          </div>
          <div className="closing-origin">
            <span style={{ color: "var(--acai)" }}><Mark size={40} /></span>
            <h3>{product.origin[lang].title}</h3>
            <p className="muted small">{product.origin[lang].body}</p>
            <MoreLink href={paths.about(lang)}>{c.about}</MoreLink>
          </div>
        </div>
      </section>
    </>
  );
}

export function TentpolePage({ lang, tp }: { lang: Lang; tp: Tentpole }) {
  const all = tp.features.map((id) => product.features.find((f) => f.id === id)!).filter(Boolean);
  const features = all.filter((f) => !isPlanned(f));
  return (
    <>
      <section className="wrap section"><TentpoleSection lang={lang} tp={tp} headingLevel={1} /></section>
      {tp.id === privacyRegister.tentpole && <WhoCanReadSummary lang={lang} />}
      {tp.demos.slice(1).map((id, i) => (
        <section className="wrap section" key={id}>
          <h2>{tp[lang].demos[i + 1]?.title}</h2>
          <Demo lang={lang} tp={tp} index={i + 1} />
        </section>
      ))}
      <section className="wrap section">
        <div className="grid">
          {features.map((f) => <FeatureCard lang={lang} f={f} key={f.id} section />)}
        </div>
        <Planned lang={lang} features={all.filter(isPlanned)} />
        <p className="more-links">
          {tp.id === "trust" && <MoreLink href={paths.scams(lang)}>{chrome[lang].scams}</MoreLink>}
          <MoreLink href={paths.withWhatsApp(lang)}>{product.withWhatsApp[lang].nav}</MoreLink>
          {product.tentpoles.filter((x) => x.id !== tp.id).map((x) => <MoreLink href={paths.tentpole(lang, x)} key={x.id}>{x[lang].name}</MoreLink>)}
          <MoreLink href={paths.parity(lang)}>{chrome[lang].parity.title}</MoreLink>
        </p>
      </section>
    </>
  );
}

const isPlanned = (f: Feature) => f.status.ios === "planned" && f.status.android === "planned";

/** Planned features of a host page, under their own "Em breve" heading: a card shows no status, so a planned one must not sit with the shipped ones (ADR 0253 point 2). */
function Planned({ lang, features }: { lang: Lang; features: Feature[] }) {
  if (!features.length) return null;
  return (
    <>
      <h2 className="sub" style={{ marginTop: 40 }}>{chrome[lang].status.planned}</h2>
      <div className="grid" style={{ marginTop: 16 }}>{features.map((f) => <FeatureCard lang={lang} f={f} key={f.id} section />)}</div>
    </>
  );
}

/**
 * One building block as a card. A feature with its own page (FEATURE_PAGES) opens it. Any other feature is a
 * section of its host page: `section` renders it there with its id, so paths.feature links land on it.
 * No status on the card: the feature page and /plataformas/ show it (identity.md, Icons).
 */
function FeatureCard({ lang, f, section }: { lang: Lang; f: Feature; section?: boolean }) {
  const own = FEATURE_PAGES.includes(f.id);
  const body = (
    <>
      <FeatureIcon f={f} />
      <h3>{f[lang].name}</h3>
      <p>{f[lang].body}</p>
    </>
  );
  if (own) return <a className="card feature" href={paths.feature(lang, f)} id={section ? f.id : undefined}>{body}</a>;
  if (section) return <div className="card feature" id={f.id}>{body}</div>;
  return <a className="card feature" href={paths.feature(lang, f)}>{body}</a>;
}

/** Caption under a feature figure: the status per platform first, so a planned feature never looks shipped. */
function figureCaption(lang: Lang, f: Feature): string {
  const c = chrome[lang];
  if (f.status.ios === "policy" && f.status.android === "policy") return c.sceneCaption;
  return `${c.figureStatus(c.status[f.status.ios], c.status[f.status.android])} ${c.sceneCaption}`;
}

/** One building block on its own page: what it does, how it works in practice, its status, and where it belongs. */
export function FeaturePage({ lang, f }: { lang: Lang; f: Feature }) {
  const c = chrome[lang];
  const area = product.areas.find((a) => a.id === f.area)!;
  const tentpoles = product.tentpoles.filter((t) => t.features.includes(f.id));
  const related = product.features.filter((x) => x.area === f.area && x.id !== f.id && !isPlanned(x));
  const [lead, ...more] = f.figures ?? [];
  const caption = figureCaption(lang, f);
  const text = (
    <div>
      <h1>{f[lang].name}</h1>
      <p className="lede">{f[lang].body}</p>
      <PlatformStatus lang={lang} f={f} />
      <h2 style={{ marginTop: 40 }}>{c.howItWorks}</h2>
      <ul>{f[lang].points.map((x) => <li key={x}>{x}</li>)}</ul>
      {tentpoles.length > 0 && (
        <p style={{ marginTop: 24 }}>{c.partOf} {tentpoles.map((t, i) => <span key={t.id}>{i > 0 && ", "}<a href={paths.tentpole(lang, t)}>{t[lang].name}</a></span>)}</p>
      )}
      <CodeList lang={lang} ids={f.code} />
    </div>
  );
  return (
    <>
      {lead ? (
        <section className="wrap section"><div className="split">{text}<Figure lang={lang} id={lead} caption={caption} /></div></section>
      ) : (
        <section className="wrap narrow section">{text}</section>
      )}
      {f.id === privacyRegister.feature && <WhoCanReadSummary lang={lang} />}
      {more.length > 0 && (
        <section className="wrap section">
          <h2>{c.figuresTitle}</h2>
          <div className="figure-grid">{more.map((id) => <Figure lang={lang} id={id} caption={caption} key={id} />)}</div>
        </section>
      )}
      {related.length > 0 && (
        <section className="wrap section">
          <h2>{c.alsoIn(area[lang])}</h2>
          <div className="grid">{related.map((x) => <FeatureCard lang={lang} f={x} key={x.id} />)}</div>
        </section>
      )}
    </>
  );
}

export function DownloadPage({ lang }: { lang: Lang }) {
  const c = chrome[lang];
  const { ios, android, macos } = distribution;
  return (
    <>
      <section className="wrap section">
        <h1>{c.downloadTitle}</h1>
        <p className="lede">{c.downloadLede}</p>
        <h2 className="sub" style={{ marginTop: 40 }}>{c.onboarding.title}</h2>
        <ol className="step-cards">{c.onboarding.steps.map((step, i) => <li className="card" key={step}><span className="step-n display">{i + 1}</span>{step}</li>)}</ol>
        <p className="small muted" style={{ marginTop: 12 }}>{c.onboarding.codeNote}</p>
      </section>
      <section className="wrap">
        <div className="download-grid">
          <div className="card platform">
            <h2 className="sub">{c.iosTitle}</h2>
            <p className="muted">{ios[lang].note} {c.needs} {ios.minOS}.</p>
            <ol className="muted">{c.testflightSteps.map((s) => <li key={s}>{s}</li>)}</ol>
            {ios.url && <a className="button primary" href={ios.url}><Icon name="apple" />{ios[lang].label}</a>}
          </div>
          <div className="card platform" id="android">
            <h2 className="sub">{c.androidTitle}</h2>
            <p className="muted">{android[lang].note}</p>
            {android.status === "available" && android.url
              ? <a className="button primary" href={android.url}><Icon name="android" />{android[lang].label}</a>
              : <Island name="WaitlistForm" props={{ lang, platform: "android", source: paths.download(lang) }} />}
          </div>
          {macos.status === "available" && macos.url && <div className="card platform" id="mac">
            <h2 className="sub">{c.macTitle}</h2>
            <p className="muted">{macos[lang].note} {c.needs} {macos.minOS}.</p>
            <ol className="muted">{macos[lang].steps.map(step => <li key={step}>{step}</li>)}</ol>
            <a className="button primary" href={macos.url}><Icon name="apple" />{macos[lang].label}</a>
            <p className="small muted">{macos[lang].signing}</p>
          </div>}
        </div>
      </section>
      <section className="wrap section" id="convite">
        <div className="closing">
          <div>
            <h2>{c.home.joinTitle}</h2>
            <p className="muted">{c.waitlist.heroLead}</p>
            <Island name="WaitlistForm" props={{ lang, platform: "auto", source: paths.download(lang) }} />
          </div>
          <div className="closing-origin">
            <h3>{c.home.help}</h3>
            <MoreLink href={paths.help(lang)}>{c.help.title}</MoreLink>
            {publicRepos.length > 0 && <>
              <h3 style={{ marginTop: 16 }}>{c.sourceTitle}</h3>
              <p className="muted small">{c.sourceLede}</p>
              <MoreLink href={`${paths.technology(lang)}#source`}>{product.technical[lang].nav}</MoreLink>
            </>}
          </div>
        </div>
      </section>
    </>
  );
}

// The business tools on /empresas/, one scene each (bipe/docs/business-tools.md).
const TOOL_SCENES = ["catalogo", "pedido", "orcamento", "fila-virtual"] as const;

/** The business tools that live as sections of /organizacoes/ (no tentpole lists them): paths.feature links land here. */
const businessFeatures = () => product.features.filter((f) => !product.tentpoles.some((t) => t.features.includes(f.id)));

/**
 * The business part of /organizacoes/ (it was /empresas/ until 9 December 2026): the work account, the shared inbox,
 * the API, the agenda and the tools, each with its figure. Copy: `business` in product.json (ADRs 0035 to 0037).
 */
function BusinessSections({ lang }: { lang: Lang }) {
  const b = product.business[lang];
  const c = chrome[lang].biz;
  const [, inbox, connect, agenda, ...rest] = b.sections;
  return (
    <>
      {b.accountModel && (
        <section className="wrap section">
          <div className="split">
            <div>
              <h2>{b.accountModel.heading}</h2>
              <p className="lede">{b.accountModel.intro}</p>
              <WorkAccountTerms model={b.accountModel} />
            </div>
            <WorkAccountFigure lang={lang} model={b.accountModel} />
          </div>
        </section>
      )}
      <section className="wrap section">
        <div className="split">
          <div>
            <h2>{inbox.heading}</h2>
            <ul className="points biz-points">{inbox.points.map((p) => <li key={p}><Icon name="check" size={16} />{p}</li>)}</ul>
          </div>
          <BusinessFigure lang={lang} caption={b.figureCaption} />
        </div>
        <div className="figure-row"><Figure lang={lang} id="bizInbox" caption={c.caption} /></div>
      </section>
      <section className="wrap section">
        <div className="split">
          <div>
            <h2>{connect.heading}</h2>
            <ul className="points biz-points">{connect.points.map((p) => <li key={p}><Icon name="check" size={16} />{p}</li>)}</ul>
          </div>
          <Figure lang={lang} id="bizArrive" caption={c.arriveCaption} />
        </div>
        <div className="figure-row"><Figure lang={lang} id="bizApi" caption={c.apiCaption} /></div>
      </section>
      <section className="wrap section">
        <div className="split">
          <div>
            <h2>{agenda.heading}</h2>
            <ul className="points biz-points">{agenda.points.map((p) => <li key={p}><Icon name="check" size={16} />{p}</li>)}</ul>
          </div>
          <Figure lang={lang} id="agenda-dono" caption={c.agendaCaption} />
        </div>
        <div className="figure-grid">
          {TOOL_SCENES.map((id) => <Figure lang={lang} id={id} caption={c.toolsCaption} key={id} />)}
        </div>
        <div className="grid" style={{ marginTop: 24 }}>
          {businessFeatures().filter((f) => !isPlanned(f)).map((f) => <FeatureCard lang={lang} f={f} key={f.id} section />)}
        </div>
        <Planned lang={lang} features={businessFeatures().filter(isPlanned)} />
      </section>
      <section className="wrap section" id="precos">
        <div className="grid">
          {rest.map((s) => (
            <div className="card" key={s.heading}>
              <h3 style={{ fontSize: "1.25rem" }}>{s.heading}</h3>
              <ul className="points" style={{ marginTop: 12 }}>{s.points.map((p) => <li key={p} style={{ color: "var(--muted)", fontSize: "0.9375rem" }}><Icon name="check" size={16} />{p}</li>)}</ul>
            </div>
          ))}
        </div>
        <p className="more-links">
          <MoreLink href={paths.pricing(lang)}>{product.organisations[lang].priceLink}</MoreLink>
          <MoreLink href={`${paths.pricing(lang)}#calculadora`}>{product.pricing[lang].calculator.link}</MoreLink>
        </p>
      </section>
      <section className="wrap section"><CodeList lang={lang} ids={["business-bridge", "business-inbox"]} /></section>
    </>
  );
}

/** The price of a tier: its amount once set after the pilot (ADR 0075), else the pilot line. */
export function tierPrice(lang: Lang, tier: (typeof product.pricing.tiers)[number]): string {
  const p = product.pricing[lang];
  if (tier.amount === undefined) return tier.pilotFree ? p.pilotFreePrice : p.pilotPrice;
  if (tier.amount === 0) return p.freePrice;
  return `R$ ${tier.amount.toLocaleString("pt-BR")}`;
}

/** How Bipe charges companies, with no amounts until the pilot ends. Copy and tiers: `pricing` in product.json. */
/** The six levels by people served (bipe ADR 0303), the early-join terms and the hands-off sign-up (ADR 0304). */
function Levels({ lang }: { lang: Lang }) {
  const l = product.pricing[lang].levels!;
  const bands = product.pricing.proposal.floors!.bands;
  const ids = Object.keys(l.items) as LevelId[];
  const brl = (n: number) => n.toLocaleString(lang === "pt" ? "pt-BR" : "en-US", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
  return (
    <>
      <section className="wrap section" id="niveis">
        <h2>{l.heading}</h2>
        <p className="lede" style={{ maxWidth: "40em" }}>{l.lede}</p>
        <div className="level-grid">
          {ids.map((id, i) => {
            const v = l.items[id];
            const month = bands[i]?.[1] ?? 0;
            return (
              <div className="card level" key={id}>
                <p className="calc-eyebrow">{v.served}</p>
                <h3>{v.name}</h3>
                <p className="tier-price display">{month === 0 ? l.free : <>{brl(month)} <span>{l.perMonth}</span></>}</p>
                <p className="small muted">{v.who}</p>
                <p className="level-threat small"><Icon name="warning" size={16} /><span><strong>{l.threatLabel}:</strong> {v.threat}</span></p>
                <ul className="points">{v.points.map((x) => <li key={x}><Icon name="check" size={16} />{x}</li>)}</ul>
              </div>
            );
          })}
        </div>
      </section>
      <section className="wrap section">
        <div className="grid">
          <div className="card">
            <h3 style={{ fontSize: "1.25rem" }}>{l.early.heading}</h3>
            <Points items={l.early.points} />
          </div>
          <div className="card">
            <h3 style={{ fontSize: "1.25rem" }}>{l.signup.heading}</h3>
            <ol className="level-steps">{l.signup.steps.map((x) => <li key={x}>{x}</li>)}</ol>
            <p className="small muted" style={{ marginTop: 12 }}>{l.signup.note}</p>
          </div>
          {l.growth && (
            <div className="card">
              <h3 style={{ fontSize: "1.25rem" }}>{l.growth.heading}</h3>
              <Points items={l.growth.points} />
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export function PricingPage({ lang }: { lang: Lang }) {
  const p = product.pricing[lang];
  const tools = product.pricing.tools.map((id) => product.features.find((f) => f.id === id)!);
  return (
    <>
      <section className="wrap section">
        <div className="split">
          <div>
            <h1>{p.title}</h1>
            <p className="lede">{p.lede}</p>
          </div>
          <div className="card">
            <h2 className="sub">{p.principles.heading}</h2>
            <Points items={p.principles.points} />
          </div>
        </div>
      </section>
      {p.levels && product.pricing.proposal.floors && <Levels lang={lang} />}
      <section className="wrap narrow section">
        <h2>{p.why.heading}</h2>
        <Points items={p.why.points} />
      </section>
      <section className="wrap section" id="calculadora">
        <h2>{p.calculator.heading}</h2>
        <p className="muted" style={{ maxWidth: "40em" }}>{p.calculator.lede}</p>
        <Island name="PriceCalculator" props={{ lang, copy: p.calculator, proposal: product.pricing.proposal, presets: product.pricing.calculatorPresets, levels: p.levels ? Object.values(p.levels.items).map((v) => v.name) : undefined }} />
      </section>
      {p.govCalculator && product.pricing.proposal.notices && product.pricing.govCalculatorPresets && (
        <section className="wrap section" id="avisos">
          <h2>{p.govCalculator.heading}</h2>
          <p className="muted" style={{ maxWidth: "40em" }}>{p.govCalculator.lede.replace("%1$s", product.pricing.proposal.notices.yearlyPerPerson.toLocaleString(lang === "pt" ? "pt-BR" : "en-US", { style: "currency", currency: "BRL" }))}</p>
          <Island name="GovCalculator" props={{ lang, copy: p.govCalculator, proposal: product.pricing.proposal, presets: product.pricing.govCalculatorPresets }} />
        </section>
      )}
      <section className="wrap section">
        <h2 style={{ marginBottom: p.levels ? 12 : 24 }}>{p.levels ? p.levels.usage.heading : p.tiersHeading}</h2>
        {p.levels && <p className="muted" style={{ maxWidth: "40em", marginBottom: 24 }}>{p.levels.usage.lede}</p>}
        <div className="tier-grid">
          {product.pricing.tiers.filter((tier) => !(p.levels && tier.id === "small")).map((tier) => {
            const t = p.tiers[tier.id];
            return (
              <div className="card tier" key={tier.id}>
                <h3 style={{ fontSize: "1.375rem" }}>{t.name}</h3>
                <p>{t.who}</p>
                <p className="tier-price display">{t.price ?? tierPrice(lang, tier)}</p>
                <p>{t.billing}</p>
                <ul className="points" style={{ marginTop: 16 }}>{t.points.map((x) => <li key={x} style={{ fontSize: "0.9375rem" }}><Icon name="check" size={16} />{x}</li>)}</ul>
                {tier.cta === "app"
                  ? <a className="button secondary compact tier-cta" href={paths.download(lang)}>{p.ctaApp}</a>
                  : <a className="button primary compact tier-cta" href={`${paths.organisations(lang)}#form`}><Icon name="mail" />{p.ctaForm}</a>}
              </div>
            );
          })}
        </div>
        <p className="muted" style={{ marginTop: 20 }}>{p.nonprofit}</p>
      </section>
      <section className="wrap section" id="ofertas">
        <div className="split">
          <div>
            <h2>{p.offers.heading}</h2>
            <p className="lede">{p.offers.lede}</p>
          </div>
          <div className="card tier">
            <p className="tier-price display">{p.offers.price}</p>
            <p>{p.offers.billing}</p>
            <Points items={p.offers.points} />
          </div>
        </div>
      </section>
      <section className="wrap section">
        <div className="grid">
          <div className="card">
            <h3 style={{ fontSize: "1.25rem" }}>{p.tools.heading}</h3>
            <p style={{ marginTop: 12 }}>{p.tools.body}</p>
            <div className="more-links">
              {tools.map((f) => <MoreLink key={f.id} href={paths.feature(lang, f)}>{f[lang].name}{f.status.ios === "planned" && f.status.android === "planned" ? ` (${chrome[lang].status.planned})` : ""}</MoreLink>)}
            </div>
          </div>
          <div className="card">
            <h3 style={{ fontSize: "1.25rem" }}>{p.pilot.heading}</h3>
            <ul className="points" style={{ marginTop: 12 }}>{p.pilot.points.map((x) => <li key={x} style={{ color: "var(--muted)", fontSize: "0.9375rem" }}><Icon name="check" size={16} />{x}</li>)}</ul>
          </div>
        </div>
      </section>
      <MailCta lang={lang} cta={product.business[lang].cta} label={p.ctaForm} from={paths.pricing(lang)} />
    </>
  );
}


/** Closing call to action on /precos/: a link to the organisation form, as a company, with the page it came from. */
function MailCta({ lang, cta, label, from }: { lang: Lang; cta: string; label?: string; from: string }) {
  return (
    <section className="wrap section">
      <div className="card" style={{ padding: 32, display: "flex", gap: 24, alignItems: "center", flexWrap: "wrap", justifyContent: "space-between" }}>
        <h2 className="sub">{cta}</h2>
        <a className="button primary" href={paths.organisationForm(lang, "company", from)}><Icon name="mail" />{label ?? chrome[lang].contact}</a>
      </div>
    </section>
  );
}

/**
 * Every organisation on one page (MZ, 9 December 2026): the scam that copies its name and the fixed price first
 * (ADR 0312), the organisations scammers copy most, the business tools, then the form. Partners use the same form
 * (ADR 0126, ADR 0067). Copy: `organisations` and `business` in product.json.
 */
export function OrganisationsPage({ lang }: { lang: Lang }) {
  const p = product.organisations[lang];
  return (
    <>
      <section className="wrap section">
        <div className="split">
          <div>
            <p className="eyebrow">{p.label}</p>
            <h1>{p.title}</h1>
            <p className="lede">{p.lede}</p>
            <h2 className="sub" style={{ marginTop: 36 }}>{p.why.heading}</h2>
            <Points items={p.why.points} />
          </div>
          <Figure lang={lang} id="instituicao" caption={p.figureCaption} />
        </div>
      </section>
      <section className="wrap section" id="quem">
        <h2>{p.who.heading}</h2>
        <div className="grid" style={{ marginTop: 24 }}>
          {p.who.items.map((x) => (
            <div className="card feature" key={x.name}>
              <h3>{x.name}</h3>
              <p>{x.line}</p>
            </div>
          ))}
        </div>
      </section>
      <BusinessSections lang={lang} />
      <section className="wrap section" id="form">
        <div className="split top">
          <div className="stack">
            {[p.ask, p.steward].map((s) => (
              <div className="card" key={s.heading}>
                <h2 className="sub">{s.heading}</h2>
                <p className="muted" style={{ marginTop: 12, marginBottom: 0 }}>{s.body}</p>
              </div>
            ))}
            <div className="card">
              <h2 className="sub">{p.small.heading}</h2>
              <p className="muted" style={{ marginTop: 12 }}>{p.small.body}</p>
              <a className="button secondary compact" href={paths.download(lang)}>{p.small.button}</a>
            </div>
          </div>
          <div className="card" style={{ padding: 32 }}>
            <h2 className="sub" style={{ marginBottom: 16 }}>{p.cta}</h2>
            <Island name="OrganisationForm" props={{ lang, copy: p.form, privacy: paths.privacy(lang), privacyLabel: chrome[lang].privacy }} />
          </div>
        </div>
      </section>
    </>
  );
}

export function TechnologyPage({ lang }: { lang: Lang }) {
  const c = chrome[lang];
  const tech = product.technical;
  return (
    <section className="wrap section">
      <h1>{tech[lang].title}</h1>
      <p className="lede">{tech[lang].lede}</p>
      {tech.groups.map((g) => (
        <div className="side" id={g.id} key={g.id}>
          <h2>{g[lang].heading}</h2>
          <p className="side-line muted">{g[lang].line}</p>
          <div className="grid">
            {g.parts.map((p) => {
              const repo = publicRepo(p.repo);
              const code = codeLinks(p.code);
              return (
                <div className="card feature" key={p.id} id={p.id}>
                  <h3>{p[lang].name}</h3>
                  <p>{p[lang].body}</p>
                  {p.upstream && <p className="small muted">{c.tech.basedOn} {p.upstream.map((u, i) => <span key={u.url}>{i > 0 && ", "}<a href={u.url}>{u.name}</a></span>)}</p>}
                  {code.length > 0
                    ? <p className="small">{code.map((l, i) => <span key={l.id}>{i > 0 && " · "}<a href={l.url}>{l[lang]}</a></span>)}</p>
                    : repo && <p><MoreLink href={repo.url}>{c.tech.code}</MoreLink></p>}
                </div>
              );
            })}
          </div>
        </div>
      ))}
      <p style={{ marginTop: 32 }}><MoreLink href={paths.docs(lang)}>{c.docs}</MoreLink></p>
      {publicRepos.length > 0 && (
        <div className="side" id="source">
          <h2>{c.sourceTitle}</h2>
          <div className="grid even" style={{ marginTop: 16 }}>{publicRepos.map((r) => <a className="card repo" href={r.url} key={r.id}><Icon name="code" size={18} />{r[lang]}</a>)}</div>
        </div>
      )}
    </section>
  );
}

/** /bipe-e-whatsapp/: which chats stay on WhatsApp and which come to Bipe (Digital Peace, 4 December 2026). Copy: `withWhatsApp` in product.json. */
export function WithWhatsAppPage({ lang }: { lang: Lang }) {
  const w = product.withWhatsApp[lang];
  const features = product.withWhatsApp.features.map((id) => product.features.find((f) => f.id === id)!);
  return (
    <>
      <section className="wrap narrow section">
        <h1>{w.title}</h1>
        <p className="lede">{w.lede}</p>
      </section>
      <section className="wrap section">
        <div className="grid">
          <div className="card">
            <h2 className="sub">{w.move.heading}</h2>
            <Points items={w.move.points} />
          </div>
          <div className="card">
            <h2 className="sub">{w.keep.heading}</h2>
            <ul className="points muted">{w.keep.points.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        </div>
      </section>
      <section className="wrap narrow section">
        <h2>{w.why.heading}</h2>
        <p>{w.why.body}</p>
      </section>
      <section className="wrap section">
        <h2>{w.cardsHeading}</h2>
        <div className="grid" style={{ marginTop: 24 }}>{features.map((f) => <FeatureCard lang={lang} f={f} key={f.id} />)}</div>
        <p className="more-links">
          <MoreLink href={paths.download(lang)}>{chrome[lang].home.try}</MoreLink>
          {product.tentpoles.map((t) => <MoreLink href={paths.tentpole(lang, t)} key={t.id}>{t[lang].name}</MoreLink>)}
        </p>
      </section>
    </>
  );
}

export function AboutPage({ lang }: { lang: Lang }) {
  const a = product.about[lang];
  return (
    <section className="wrap narrow section">
      <h1>{a.title}</h1>
      <p className="lede">{a.lede}</p>
      {a.sections.map((s) => (
        <div key={s.heading} style={{ marginTop: 40 }}>
          <h2 className="sub" style={{ marginBottom: 10 }}>{s.heading}</h2>
          <p style={{ margin: 0 }}>{s.body}</p>
        </div>
      ))}
      <p style={{ marginTop: 40 }}>{product.organisations[lang].aboutLink}</p>
      <p className="more-links">
        <MoreLink href={paths.organisations(lang)}>{product.organisations[lang].nav}</MoreLink>
        <MoreLink href={paths.brand(lang)}>{chrome[lang].brand.link}</MoreLink>
        <MoreLink href={paths.help(lang)}>{chrome[lang].help.title}</MoreLink>
      </p>
    </section>
  );
}

export function HelpPage({ lang }: { lang: Lang }) {
  const c = chrome[lang].help;
  const account = product.features.find((f) => f.id === "new-phone")!;
  // The in-app names come from the app strings, so the page follows a rename in the app.
  const room = t(lang, "bipe_support_room_name");
  const settingsPath = [t(lang, "bipe_settings_section"), t(lang, "bipe_settings_help"), t(lang, "bipe_settings_support")].join(" > ");
  const ways = [[paths.download(lang), c.download], [paths.feature(lang, account), c.account], [paths.lgpd(lang), c.data], [paths.organisations(lang), c.organisations]];
  return (
    <section className="wrap section">
      <h1>{c.title}</h1>
      <p className="lede">{c.lede}</p>
      <div style={{ marginTop: 40, maxWidth: 688 }}>
        <h2 className="sub">{c.inApp.title}</h2>
        <p>{c.inApp.body(room, settingsPath)}</p>
        <p className="small muted">{c.inApp.official(room)}</p>
        <p><a className="button primary" href={`/@${officialAccounts.accounts.support.handle}`}>{c.inApp.open(room)}</a></p>
      </div>
      <div className="split top" style={{ marginTop: 40 }}>
        <div className="card" style={{ padding: 32 }}>
          <h2 className="sub" style={{ marginTop: 0 }}>{c.noApp}</h2>
          <p>{c.message}</p>
          <p className="small muted" style={{ marginBottom: 24 }}>{c.safety}</p>
          <Island name="HelpForm" props={{ lang, copy: c.form, privacy: paths.privacy(lang), privacyLabel: chrome[lang].privacy }} />
        </div>
        <div>
          <h2 className="sub">{c.linksTitle}</h2>
          <ul className="link-list">{ways.map(([href, label]) => <li key={href}><a href={href}>{label}<span aria-hidden="true">→</span></a></li>)}</ul>
        </div>
      </div>
    </section>
  );
}

/** Logo downloads (/sobre/marca/). The files are rendered at build time by scripts/brand.mjs from brand-assets.json. */
/**
 * One row of images: each opens large on the page (components/lightbox.ts), with a download link
 * there. Without JavaScript the link opens the file. A `fit` row shows every
 * image at once (the store sets, MZ 1 November 2026); the others scroll sideways.
 */
function ImageRow({ images, width, height, fit, view }: { images: { href: string; alt: string }[]; width: number; height: number; fit?: boolean; view: { download: string; close: string } }) {
  return (
    <div className={fit ? "brand-images fit" : "brand-images"}>
      {images.map((i) => (
        <figure key={i.href} style={fit ? undefined : { flexBasis: width > height ? 360 : 180 }}>
          <a href={i.href} data-lightbox="" data-download={view.download} data-close={view.close}><img src={i.href} alt={i.alt} width={width} height={height} loading="lazy" /></a>
        </figure>
      ))}
    </div>
  );
}

export function BrandKitPage({ lang, cards }: { lang: Lang; cards: { path: string; title: string; image: string }[] }) {
  const b = chrome[lang].brand;
  const stores = storeSets.filter((s) => s.group === "loja");
  // The Instagram store posts and the social-only posts of one format share a row.
  const social = [...new Set(storeSets.filter((s) => s.group !== "loja").map((s) => s.device))]
    .map((device) => storeSets.filter((s) => s.group !== "loja" && s.device === device));
  const files = (s: (typeof storeSets)[number]) => s.exports.map((e) => ({ href: s.href + e.file, alt: e.title }));
  return (
    <section className="wrap section">
      <h1>{b.title}</h1>
      <p className="lede">{b.lede}</p>
      <nav className="brand-nav" aria-label={b.title}>
        {(["logo", "stores", "cards", "social"] as const).map((k) => <a key={k} href={`#${k}`}>{b.sections[k]}</a>)}
      </nav>
      <h2 id="logo" style={{ marginTop: 56 }}>{b.sections.logo}</h2>
      <div className="brand-kit">
        {brandAssets.assets.map((a) => (
          <figure className="card brand-asset" key={a.file}>
            <div className={a.fg === "#FFFFFF" && !("bg" in a) ? "brand-preview on-plum" : "brand-preview"}>
              <img src={`/brand/${a.file}.svg`} alt={b.assets[a.file]} loading="lazy" />
            </div>
            <figcaption>
              <strong>{b.assets[a.file]}</strong>
              {a.kind === "avatar" && <span className="small muted">{b.avatarNote}</span>}
              <span className="small"><a href={`/brand/${a.file}.png`} download>PNG</a> · <a href={`/brand/${a.file}.svg`} download>SVG</a></span>
            </figcaption>
          </figure>
        ))}
      </div>
      <h2 style={{ marginTop: 56 }}>{b.colours}</h2>
      <div className="brand-colours">
        {([[b.plum, "#80307B"], [b.plumDark, "#D993D2"]] as const).map(([name, hex]) => (
          <div className="card" key={hex}>
            <span className="swatch" style={{ background: hex }} />
            <strong>{name}</strong>
            <span className="small mono">{hex}</span>
          </div>
        ))}
      </div>
      <h3 style={{ marginTop: 32 }}>{b.appColours}</h3>
      <div className="brand-colours">
        {paletteColours.map(({ id, hex }) => (
          <div className="card" key={id}>
            <span className="swatch" style={{ background: hex }} />
            <strong>{t(lang, `bipe_colors_${id}`)}</strong>
            <span className="small mono">{hex}</span>
          </div>
        ))}
      </div>
      <h2 style={{ marginTop: 56 }}>{b.useTitle}</h2>
      <ul>{b.use.map((u) => <li key={u}>{u}</li>)}</ul>
      <h2 id="stores" style={{ marginTop: 56 }}>{b.sections.stores}</h2>
      {stores.map((s) => (
        <div key={s.href}>
          <h3>{b.sets[s.device]}</h3>
          <ImageRow images={files(s)} width={s.width} height={s.height} fit={s.height > s.width} view={b.view} />
        </div>
      ))}
      <h2 id="cards" style={{ marginTop: 56 }}>{b.sections.cards}</h2>
      <ImageRow images={cards.map((c) => ({ href: c.image, alt: c.title }))} width={1200} height={630} view={b.view} />
      <h2 id="social" style={{ marginTop: 56 }}>{b.sections.social}</h2>
      {social.map((sets) => (
        <div key={sets[0].device}>
          <h3>{b.sets[sets[0].device]}</h3>
          <ImageRow images={sets.flatMap(files)} width={sets[0].width} height={sets[0].height} view={b.view} />
        </div>
      ))}
    </section>
  );
}

/** Internal board (noindex): the sample cast and every phone scene, for review and screenshots. */
/** Every route's link-preview card, for review (noindex). Cards are rendered by scripts/og.mjs at build time. */

// The page text stays Portuguese (internal page); `lang` sets the scenes, so /en/elenco/ feeds the en-US store captures.
export function CastPage({ lang = "pt" }: { lang?: Lang }) {
  return (
    <section className="wrap section">
      <h1>Elenco e cenas</h1>
      <p className="lede">Pessoas de exemplo para as simulações do site. Todas são fictícias, e as fotos são feitas com IA. Dados em <span className="mono">bipe-shared/product/cast.json</span>, regras de estilo em <span className="mono">STYLE.md</span>, fotos com <span className="mono">node scripts/cast.mjs</span>.</p>
      <div className="cast-grid">
        {cast.map((e) => (
          <div className="card cast-card" key={e.id}>
            <Avatar id={e.id} size={96} />
            <strong>{label(e)} <TrustMark lang={lang} trust={e.trust} /></strong>
            <span className="small muted mono">{e.id} · {e.trust}{e.photo && "style" in e.photo ? ` · ${e.photo.style}` : ""}</span>
            <span className="small">{e.name}</span>
            <span className="small muted">{e.about}</span>
          </div>
        ))}
      </div>
      <h2 style={{ marginTop: 64 }}>Cenas</h2>
      <div className="scene-grid">
        {(Object.keys(scenes) as SceneId[]).map((id) => (
          <figure key={id}>
            <ScenePhone lang={lang} id={id} />
            <figcaption><strong>{chrome[lang].scenes[id]}</strong> <span className="mono small muted">{id}</span></figcaption>
          </figure>
        ))}
      </div>
      <h2 style={{ marginTop: 64 }}>Figuras</h2>
      <p className="muted">Simulações e figuras sem cena de celular. Ids em <span className="mono">SIMS</span>, em <span className="mono">src/sim/scenes.ts</span>.</p>
      <div className="figure-grid">
        {SIMS.map((id) => <Figure lang={lang} id={id} caption={id} key={id} />)}
      </div>
    </section>
  );
}

