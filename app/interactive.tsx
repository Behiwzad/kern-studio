"use client";

import { sitePath } from "./site-path";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { email, type Language, type StudioCopy } from "./content";
import type { SiteCopy } from "./site-content";

export function Mark({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 200 200" aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth="36" strokeLinecap="round" strokeLinejoin="round">
      <path d="M56 38V162" />
      <path d="M56 57.44A40 40 0 0 0 67.72 85.72L144 162" />
    </g>
    <circle cx="132" cy="50" r="30" fill="#2F5BFF" />
  </svg>;
}

export function Wordmark({ label }: { label: string }) {
  return <a className="wordmark" href="#top" aria-label={label}>
    <Mark className="wordmark-icon" />
    <span aria-hidden="true" dir="ltr">KERN<small>STUDIO</small></span>
  </a>;
}

export function ThemeToggle({ text }: { text: SiteCopy["nav"] }) {
  const [dark, setDark] = useState<boolean | null>(null);
  useEffect(() => setDark(document.documentElement.dataset.theme === "dark"), []);

  function toggle() {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    const apply = () => {
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem("kern-theme", next); } catch {}
      setDark(next === "dark");
    };
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (doc.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) doc.startViewTransition(apply);
    else apply();
  }

  return <button type="button" className="icon-button theme-toggle" onClick={toggle} aria-label={dark ? text.light : text.dark} title={dark ? text.light : text.dark}>
    <svg viewBox="0 0 24 24" aria-hidden="true" className="sun"><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" /></svg>
    <svg viewBox="0 0 24 24" aria-hidden="true" className="moon"><path d="M20.2 14.6A8.4 8.4 0 0 1 9.4 3.8a8.4 8.4 0 1 0 10.8 10.8Z" /></svg>
  </button>;
}

export function Header({ language, text, site }: { language: Language; text: StudioCopy["nav"]; site: SiteCopy["nav"] }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [["#services", text.services], ["#work", site.work], ["#process", text.process], ["#faq", site.faq]] as const;

  return <header className="site-header" data-scrolled={scrolled} data-open={open} onKeyDown={event => {
    if (event.key === "Escape" && open) { setOpen(false); menuButton.current?.focus(); }
  }}>
    <div className="header-pill">
      <Wordmark label={text.home} />
      <nav className="navigation" id="navigation" aria-label={language === "fa" ? "منوی اصلی" : "Main navigation"}>
        {links.map(([href, label]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}
      </nav>
      <div className="header-actions">
        <a className="language" href={sitePath(language === "en" ? "/fa/" : "/")} hrefLang={language === "en" ? "fa" : "en"} lang={language === "en" ? "fa" : "en"}>{language === "en" ? "فا" : "EN"}</a>
        <ThemeToggle text={site} />
        <a className="button button-dark header-contact" href="#contact">{text.contact}<Arrow /></a>
        <button type="button" ref={menuButton} className="icon-button menu-toggle" aria-controls="navigation" aria-expanded={open} aria-label={open ? text.close : text.open} onClick={() => setOpen(!open)}>
          <span /><span />
        </button>
      </div>
    </div>
  </header>;
}

export function Arrow() {
  return <svg className="arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 12.5 12.5 3.5M5.5 3.5h7v7" /></svg>;
}

export function ScrollReveals() {
  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>("[data-reveal]");
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: .12, rootMargin: "0px 0px -6% 0px" });
    for (const element of elements) {
      if (element.getBoundingClientRect().top < window.innerHeight * .9) continue;
      element.classList.add("will-reveal");
      observer.observe(element);
    }
    return () => observer.disconnect();
  }, []);
  return null;
}

/** Shows `src` when the file exists; otherwise a labelled placeholder (see image-prompts.txt). */
export function Placeholder({ src, alt, label, id, className }: { src: string; alt: string; label: string; id: string; className?: string }) {
  const image = useRef<HTMLImageElement>(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    const el = image.current;
    if (el && el.complete && el.naturalWidth === 0) setMissing(true);
  }, []);
  return <figure className={`placeholder${missing ? " is-missing" : ""}${className ? ` ${className}` : ""}`}>
    {!missing && <img ref={image} src={sitePath(src)} alt={alt} loading="lazy" onError={() => setMissing(true)} />}
    {missing && <figcaption><span className="placeholder-icon" aria-hidden="true" /><b>{label}</b><code dir="ltr">{id}</code></figcaption>}
  </figure>;
}

/** Animated, interactive sky (Poly Haven panorama in a shader) with a geometric construction pattern on top. */
export function HeroSky() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current;
    const host = el?.closest<HTMLElement>(".hero-frame");
    if (!el || !host) return;
    let unmount: (() => void) | undefined, disposed = false;
    void import("./sky-scene").then(({ mountSky }) => {
      if (!disposed) unmount = mountSky(el, host);
    });
    return () => { disposed = true; unmount?.(); };
  }, []);
  return <>
    <canvas ref={canvas} className="hero-sky-canvas" aria-hidden="true" />
    <svg className="hero-pattern" viewBox="0 0 1440 960" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g className="pat-lines">
        <path pathLength="1" d="M0 196H1440" />
        <path pathLength="1" d="M0 772H1440" />
        <path pathLength="1" d="M236 0V960" />
        <path pathLength="1" d="M1204 0V960" />
        <path pathLength="1" d="M0 960L720 240L1440 960" />
        <path pathLength="1" d="M236 196L1204 772M1204 196L236 772" className="faint" />
      </g>
      <g className="pat-circles">
        <circle pathLength="1" cx="720" cy="640" r="250" />
        <circle pathLength="1" cx="720" cy="640" r="404" />
        <circle pathLength="1" cx="720" cy="640" r="654" className="faint" />
        <circle pathLength="1" cx="236" cy="196" r="90" className="faint" />
        <circle pathLength="1" cx="1204" cy="196" r="90" className="faint" />
      </g>
      <circle className="pat-orbit" cx="720" cy="640" r="404" />
      <g className="pat-marks">
        {[[236, 196], [1204, 196], [236, 772], [1204, 772], [720, 240], [466, 640], [974, 640]].map(([x, y]) =>
          <path key={`${x}-${y}`} d={`M${x - 7} ${y}h14M${x} ${y - 7}v14`} />)}
      </g>
      <g className="pat-labels">
        <text x="248" y="186">x 0.164</text>
        <text x="1216" y="186">R 90</text>
        <text x="1050" y="430">R 404</text>
        <text x="248" y="762">1 : 1.618</text>
        <text x="732" y="232">45°</text>
      </g>
      <circle className="pat-dot" r="4"><animateMotion dur="26s" repeatCount="indefinite" path="M720 236a404 404 0 1 1 -0.1 0" /></circle>
      <circle className="pat-dot is-b" r="3"><animateMotion dur="18s" repeatCount="indefinite" path="M720 390a250 250 0 1 0 0.1 0" /></circle>
    </svg>
  </>;
}

export function HeroMark() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const pointer = { x: 0, y: 0 };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.x = event.clientX / window.innerWidth - .5;
      pointer.y = event.clientY / window.innerHeight - .5;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    let unmount: (() => void) | undefined, disposed = false;
    void import("./three-scenes").then(({ mountHeroMark }) => {
      if (!disposed && canvas.current) unmount = mountHeroMark(canvas.current, pointer);
    });
    return () => { disposed = true; window.removeEventListener("pointermove", onMove); unmount?.(); };
  }, []);
  return <canvas ref={canvas} className="hero-mark" aria-hidden="true" />;
}

export function ModelCanvas({ src, hint }: { src: string; hint: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let unmount: (() => void) | undefined, disposed = false;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      void import("./three-scenes").then(({ mountModel }) => {
        if (!disposed && canvas.current) unmount = mountModel(canvas.current, src);
      });
    }, { rootMargin: "300px" });
    io.observe(el);
    return () => { disposed = true; io.disconnect(); unmount?.(); };
  }, [src]);
  return <div className="model-stage">
    <canvas ref={canvas} className="model-canvas" aria-label={hint} role="img" />
    <span className="model-hint">{hint}</span>
  </div>;
}

/** Looping preview with optional automatic playback. */
export function VideoPoster({ src, className, children, autoPlay = false }: { src: string; className?: string; children?: ReactNode; autoPlay?: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    if (autoPlay) {
      el.src = sitePath(`${src}.mp4`);
      void el.play().catch(() => {});
      return;
    }
    if (window.matchMedia("(hover: hover)").matches) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { if (!el.src) el.src = sitePath(`${src}.mp4`); void el.play().catch(() => {}); }
      else el.pause();
    }, { threshold: .6 });
    io.observe(el);
    return () => io.disconnect();
  }, [src, autoPlay]);
  const play = () => {
    const el = video.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!el.src) el.src = sitePath(`${src}.mp4`);
    void el.play().catch(() => {});
  };
  return <span className={`video-poster${className ? ` ${className}` : ""}`} onPointerEnter={autoPlay ? undefined : play} onPointerLeave={autoPlay ? undefined : () => video.current?.pause()}>
    <video ref={video} muted loop playsInline preload="none" poster={sitePath(`${src}.webp`)} />
    {children}
  </span>;
}

export function ContactActions({ text }: { text: StudioCopy["contact"] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const serviceMenu = useRef<HTMLDetailsElement>(null);
  const serviceTrigger = useRef<HTMLElement>(null);
  const [service, setService] = useState("");
  const [copyStatus, setCopyStatus] = useState("");

  function closeServiceMenu() {
    if (serviceMenu.current) serviceMenu.current.open = false;
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setCopyStatus(text.copied);
    } catch {
      setCopyStatus(text.fallback);
    }
  }

  function createDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const lines = ["name", "email", "service"].map(key => `${text[key as "name" | "email" | "service"]} — ${fields.get(key)}`);
    const body = [...lines, "", fields.get("brief")].join("\n");
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(text.subject)}&body=${encodeURIComponent(body)}`;
  }

  return <>
    <div className="contact-actions">
      <button type="button" className="button button-dark" onClick={() => dialog.current?.showModal()}>{text.button}<Arrow /></button>
      <button type="button" className="button button-light" onClick={copyEmail}>{text.copy}</button>
      <span className="copy-feedback" role="status">{copyStatus}</span>
    </div>
    <dialog ref={dialog} className="brief-dialog" aria-labelledby="brief-title" onClose={closeServiceMenu}>
      <div className="dialog-heading">
        <h3 id="brief-title">{text.dialog}</h3>
        <button type="button" className="icon-button close-dialog" aria-label={text.close} onClick={() => dialog.current?.close()}>×</button>
      </div>
      <form onSubmit={createDraft}>
        <label>{text.name}<input name="name" autoComplete="name" maxLength={120} required /></label>
        <label>{text.email}<input name="email" type="email" dir="ltr" autoComplete="email" maxLength={160} required /></label>
        <div className="brief-service" role="group" aria-labelledby="brief-service-label">
          <span id="brief-service-label">{text.service}</span>
          <details className="brief-select" ref={serviceMenu} onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) closeServiceMenu();
          }} onKeyDown={(event) => {
            if (event.key === "Escape" && event.currentTarget.open) {
              event.preventDefault();
              closeServiceMenu();
              serviceTrigger.current?.focus();
            }
          }}>
            <summary ref={serviceTrigger}>{service || text.placeholder}</summary>
            <div className="brief-select-options">
              {text.options.map(option => (
                <label key={option}>
                  <input type="radio" name="service" value={option} required checked={service === option}
                    onChange={() => setService(option)}
                    onClick={() => {
                      serviceTrigger.current?.focus();
                      closeServiceMenu();
                    }}
                    onInvalid={() => { if (serviceMenu.current) serviceMenu.current.open = true; }}
                  />
                  {option}
                </label>
              ))}
            </div>
          </details>
        </div>
        <label>{text.brief}<textarea name="brief" rows={4} maxLength={1200} required /></label>
        <p>{text.hint}</p>
        <button type="submit" className="button button-dark">{text.submit}</button>
      </form>
    </dialog>
  </>;
}
