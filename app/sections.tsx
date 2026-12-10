import { sitePath } from "./site-path";
import type { CSSProperties } from "react";
import { copy, email, type Language } from "./content";
import { getService } from "./service-gallery-content";
import { getExtra } from "./journey-content";
import { bento, featured, posters, site, stack } from "./site-content";
import { Arrow, ContactActions, Mark, HeroMark, HeroSky, ModelCanvas, Placeholder, VideoPoster, Wordmark } from "./interactive";
import { CountUp } from "./fx";
import { ShowreelButton } from "./showreel";

type Props = { language: Language };
const digits = (language: Language, n: number) => new Intl.NumberFormat(language === "fa" ? "fa-IR" : "en", { minimumIntegerDigits: 2 }).format(n);

/** Splits text into words that animate in one after another with a motion blur. */
function Words({ text, start = 0 }: { text: string; start?: number }) {
  return <>{text.split(/(\s+)/).map((part, i) => /\s/.test(part) || !part ? part : <span key={i} className="w" style={{ "--wi": start + i / 2 } as CSSProperties}>{part}</span>)}</>;
}

function Heading({ id, label, title, summary, center }: { id?: string; label: string; title: readonly string[] | string; summary?: string; center?: boolean }) {
  const lines = typeof title === "string" ? [title] : title;
  return <div className={`section-heading${center ? " is-center" : ""}`} data-reveal="">
    <p className="chip"><i aria-hidden="true" />{label}</p>
    <h2 id={id} className="split">{lines.map((line, i) => <span key={line} className={i > 0 ? "is-soft" : undefined}><Words text={line} start={i * 3} /></span>)}</h2>
    {summary && <p className="section-summary">{summary}</p>}
  </div>;
}

export function Hero({ language }: Props) {
  const text = copy[language], s = site[language].hero;
  const cards = [
    { src: "/media/work/nili", name: "Nili", cls: "c1" },
    { src: "/media/work/alidade", name: "Alidade", cls: "c2" },
    { src: "/media/work/kouman", name: "Kouman", cls: "c3" },
    { src: "/media/work/chat", name: "AI Chat", cls: "c4" },
  ];
  return <section className="hero" aria-labelledby="hero-title">
    <div className="hero-frame">
      <div className="hero-sky" aria-hidden="true" />
      <HeroSky />
      <div className="hero-copy">
        <p className="hero-badge"><b>{s.badgeTag}</b>{s.badge}</p>
        <h1 id="hero-title" className="split is-hero">{s.lines.map((line, i) => <span key={line.text} className="line">
          <Words text={line.text} start={i * 4} />{line.em && <em className="w" style={{ "--wi": i * 4 + 2 } as CSSProperties}>{line.em}</em>}{line.after && <Words text={line.after} start={i * 4 + 3} />}
        </span>)}</h1>
        <p className="hero-summary">{text.hero.summary}</p>
        <div className="hero-actions">
          <a className="button button-dark" href="#contact">{text.nav.contact}<Arrow /></a>
          <ShowreelButton language={language} />
        </div>
      </div>
      <div className="hero-stage" aria-label={s.cardsLabel}>
        {cards.map(card => <figure key={card.name} className={`hero-card ${card.cls}`} aria-hidden="true">
          <span className="hero-card-bar" dir="ltr"><i /><i /><i /><span>{card.name}</span></span>
          <img src={sitePath(`${card.src}.webp`)} alt="" loading="eager" />
        </figure>)}
        <HeroMark />
        <div className="hero-glow" aria-hidden="true" />
      </div>
      <div className="hero-horizon" aria-hidden="true" />
    </div>
  </section>;
}

export function Stack({ language }: Props) {
  const row = [...stack, ...stack];
  return <section className="stack" aria-label={site[language].stack}>
    <p>{site[language].stack}</p>
    <div className="marquee" dir="ltr"><ul>{row.map((item, i) => <li key={i} aria-hidden={i >= stack.length}>{item}</li>)}</ul></div>
  </section>;
}

function BentoVisual({ language, id, visual }: { language: Language; id: (typeof bento)[number]["id"]; visual: (typeof bento)[number]["visual"] }) {
  const s = site[language].services;
  const poster = posters[id];
  switch (visual) {
    case "browser":
      return <div className="v-browser">
        <span className="hero-card-bar" dir="ltr"><i /><i /><i /><span>{getExtra(language, id).work?.address}</span></span>
        <VideoPoster src={poster!} autoPlay />
      </div>;
    case "phone":
      return <div className="v-phone"><VideoPoster src={poster!} autoPlay /><span className="v-notch" /></div>;
    case "model":
      return <ModelCanvas src={sitePath("/models/camera/Camera_01_1k.gltf")} hint={s.drag} />;
    case "chat":
      return <div className="v-chat" dir="auto">
        <p className="me">{s.chat[0]}</p>
        <p className="ai"><i aria-hidden="true" />{s.chat[1]}</p>
        <p className="me typing">{s.chat[2]}<span aria-hidden="true" /></p>
      </div>;
    case "flow":
      return <div className="v-flow">
        <svg viewBox="0 0 300 120" aria-hidden="true">
          <path className="track" d="M40 60 C 80 60, 80 24, 120 24 S 160 60, 190 60 S 230 96, 262 96" />
          <path className="pulse" d="M40 60 C 80 60, 80 24, 120 24 S 160 60, 190 60 S 230 96, 262 96" />
        </svg>
        {s.flow.map((step, i) => <span key={step} className={`node n${i}`}>{step}</span>)}
      </div>;
    case "map":
      return <div className="v-map"><VideoPoster src={poster!} autoPlay /><i className="pin p1" /><i className="pin p2" /><i className="pin p3" /></div>;
    case "chart":
      return <div className="v-chart">
        <div className="v-chart-head"><span>{s.revenue}</span><b><i />{s.live}</b></div>
        <div className="bars" aria-hidden="true">{[38, 56, 44, 70, 62, 84, 76, 92, 68, 88, 96, 80].map((h, i) => <i key={i} style={{ "--h": `${h}%`, "--d": `${i * 60}ms` } as CSSProperties} />)}</div>
      </div>;
    default:
      if (id === "identity") return <div className="v-photo v-brand" aria-hidden="true">
        <div className="vb-logo"><Mark /><b>KERN</b><small>Studio identity</small></div>
        <div className="vb-swatches"><i /><i /><i /><i /></div>
        <div className="vb-page"><span>KERN STUDIO</span><Mark /><small>Design &amp; software engineering</small></div>
        <div className="vb-card"><b>KERN</b><small>Studio identity · Print concept</small></div>
        <span className="vb-shine" />
      </div>;
      return <div className="v-photo"><VideoPoster src={poster!} autoPlay /></div>;
  }
}

export function Services({ language }: Props) {
  const s = site[language].services;
  return <section className="section" id="services" aria-labelledby="services-title">
    <div className="container">
      <Heading id="services-title" label={s.label} title={s.title} summary={s.summary} center />
      <div className="bento">
        {bento.map(({ id, span, visual }, i) => {
          const service = getService(language, id);
          const extra = getExtra(language, id);
          return <article key={id} className={`bento-card spot is-${span} v-${visual}-card`} data-reveal="" style={{ "--i": i } as CSSProperties}>
            <div className="bento-text">
              <p className="bento-meta"><span>{digits(language, i + 1)}</span>{extra.category}</p>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
            </div>
            <div className="bento-visual"><BentoVisual language={language} id={id} visual={visual} /></div>
            {visual === "model" && <small className="bento-credit">{s.model}</small>}
          </article>;
        })}
      </div>
    </div>
  </section>;
}

export function Work({ language }: Props) {
  const s = site[language].work;
  return <section className="section work" id="work" aria-labelledby="work-title">
    <div className="container">
      <div className="split-heading">
        <Heading id="work-title" label={s.label} title={s.title} />
        <p className="section-summary" data-reveal="">{s.summary}</p>
      </div>
      <div className="work-grid">
        {featured.map(id => {
          const extra = getExtra(language, id);
          const work = extra.work!;
          const link = work.links?.[0];
          return <article key={id} className={`work-card spot${id === "mobile" ? " is-phone" : ""}`} data-reveal="">
            <div className="work-media">
              <span className="hero-card-bar" dir="ltr"><i /><i /><i /><span>{work.address ?? work.name}</span></span>
              <VideoPoster src={posters[id]!} />
            </div>
            <div className="work-body">
              <div>
                <p className="bento-meta">{extra.category}</p>
                <h3>{work.name}</h3>
                <p>{work.line}</p>
              </div>
              {link && <a className="button button-light" href={link.href} target="_blank" rel="noreferrer">{link.label}<Arrow /></a>}
            </div>
            <dl className="work-metrics">{extra.metrics.slice(0, 2).map(([value, label]) => <div key={label}><dt>{value}</dt><dd>{label}</dd></div>)}</dl>
          </article>;
        })}
      </div>
    </div>
  </section>;
}

export function Numbers({ language }: Props) {
  const s = site[language].numbers;
  return <section className="numbers" aria-labelledby="numbers-title">
    <div className="container numbers-grid">
      <div className="numbers-intro" data-reveal="">
        <p className="chip is-dark"><i aria-hidden="true" />{s.label}</p>
        <h2 id="numbers-title">{s.title}</h2>
        <p>{s.body}</p>
        <Placeholder src="/media/studio/studio-team.webp" alt={s.photo} label={`${site[language].placeholder} · ${s.photo}`} id="public/media/studio/studio-team.webp" className="numbers-photo" />
      </div>
      <div className="stat stat-featured spot" data-reveal="">
        <p className="stat-tag">{s.featured.tag}</p>
        <div><h3>{s.featured.title}</h3><p>{s.featured.body}</p></div>
        <ol className="stat-steps">{s.featured.steps.map((step, i) => <li key={step} style={{ "--si": i } as CSSProperties}><span>{new Intl.NumberFormat(language === "fa" ? "fa-IR" : "en").format(i + 1)}</span>{step}</li>)}</ol>
      </div>
      {s.items.map(([title, body], i) => <div key={title} className="stat spot" data-reveal="" style={{ "--i": i + 1 } as CSSProperties}>
        <span className="stat-index" aria-hidden="true">{digits(language, i + 1)}</span>
        <div><h3>{title}</h3><p>{body}</p></div>
      </div>)}
    </div>
  </section>;
}

export function Process({ language }: Props) {
  const text = copy[language].process;
  return <section className="section" id="process" aria-labelledby="process-title">
    <div className="container">
      <Heading id="process-title" label={text.label} title={text.title} summary={text.summary} center />
      <ol className="process">
        {text.steps.map((step, i) => <li key={step.title} className="process-step spot" data-reveal="" style={{ "--i": i } as CSSProperties}>
          <Placeholder src={`/media/process/step-${i + 1}.webp`} alt="" label={`${site[language].placeholder} ${digits(language, i + 1)}`} id={`public/media/process/step-${i + 1}.webp`} className="process-art" />
          <span className="process-num">{text.phase} {digits(language, i + 1)}</span>
          <h3>{step.title}</h3>
          <p>{step.body}</p>
          <ul>{step.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
        </li>)}
      </ol>
    </div>
  </section>;
}

export function Faq({ language }: Props) {
  const s = site[language].faq;
  return <section className="section faq" id="faq" aria-labelledby="faq-title">
    <div className="container faq-grid">
      <div>
        <div className="section-heading" data-reveal="">
          <p className="chip"><i aria-hidden="true" />{s.label}</p>
          <h2 id="faq-title">{s.title}</h2>
        </div>
        <div className="faq-list" data-reveal="">
          {s.items.map(([q, a], i) => <details key={q} name="faq" open={i === 0}>
            <summary>{q}<span aria-hidden="true" /></summary>
            <p>{a}</p>
          </details>)}
        </div>
      </div>
      <aside className="faq-aside spot" data-reveal="">
        <h3>{s.asideTitle}</h3>
        <p>{s.asideBody}</p>
        <a className="button button-dark" href="#contact">{s.asideCta}<Arrow /></a>
        <a className="faq-mail" href={`mailto:${email}`} dir="ltr">{email}</a>
      </aside>
    </div>
  </section>;
}

export function Contact({ language }: Props) {
  const text = copy[language].contact;
  return <section className="cta" id="contact" aria-labelledby="contact-title">
    <div className="cta-frame" data-reveal="">
      <div className="cta-sky" aria-hidden="true" />
      <div className="cta-inner">
        <p className="hero-badge"><b>{text.label}</b>{text.languages}</p>
        <h2 id="contact-title" className="split"><Words text={text.title} /></h2>
        <p className="cta-summary">{text.summary}</p>
        <ContactActions text={text} />
        <a className="cta-email" href={`mailto:${email}`} dir="ltr">{email}</a>
      </div>
    </div>
  </section>;
}

export function Footer({ language }: Props) {
  const text = copy[language], s = site[language];
  return <footer className="site-footer">
    <div className="container footer-main">
      <div className="footer-brand">
        <Wordmark label={text.nav.home} />
        <p>{text.footer.description}</p>
      </div>
      <nav className="footer-col" aria-label={s.footer.studio}>
        <h4>{s.footer.studio}</h4>
        <a href="#services">{text.nav.services}</a>
        <a href="#work">{s.nav.work}</a>
        <a href="#process">{text.nav.process}</a>
        <a href="#faq">{s.nav.faq}</a>
      </nav>
      <nav className="footer-col" aria-label={s.footer.follow}>
        <h4>{s.footer.follow}</h4>
        <a href="https://github.com/AysanZ" target="_blank" rel="noreferrer">GitHub</a>
        <a href="https://aysanz.dev/" target="_blank" rel="noreferrer">aysanz.dev</a>
        <a href={`mailto:${email}`}>Email</a>
      </nav>
    </div>
    <div className="container footer-end">
      <span>© {new Date().getUTCFullYear()} {text.footer.rights}</span>
      <span>{s.footer.made}</span>
      <a href="#top">{text.footer.top} ↑</a>
    </div>
    <div className="footer-giant" aria-hidden="true" dir="ltr" data-reveal="">{"KERN".split("").map((c, i) => <span key={i} style={{ "--wi": i } as CSSProperties}>{c}</span>)}</div>
  </footer>;
}
