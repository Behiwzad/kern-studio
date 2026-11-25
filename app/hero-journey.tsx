"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import "./hero-journey.css";
import type { Language } from "./content";
import { getService } from "./service-gallery-content";
import { getExtra, journeyText, reels, tints, tour } from "./journey-content";
import type { CoreFrame } from "./kern-core";

/** Stops: 0 = overview, 1..n = focus on tour[i - 1], n + 1 = finale. */
const STOPS = tour.length + 2;
const LAST = STOPS - 1;
/** Scroll length of each stop (stage heights) and the share of it the camera rests on the stop. */
const LENGTHS = Array.from({ length: STOPS }, () => .95);
const HOLDS = Array.from({ length: STOPS }, () => .38);
const STARTS = LENGTHS.map((_, stop) => LENGTHS.slice(0, stop).reduce((a, b) => a + b, 0));
const TOTAL = STARTS[STOPS - 1] + HOLDS[STOPS - 1] * LENGTHS[STOPS - 1];

type Layout = { x: number; y: number; unit: number; sx: number; sy: number; sw: number; sh: number };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function layoutFor(stop: number, W: number, H: number, wide: boolean, rtl: boolean): Layout {
  const mx = (v: number) => rtl ? W - v : v;
  const id = stop > 0 && stop < LAST ? tour[stop - 1] : undefined;
  const reel = id ? reels[id] : undefined;
  const none = { sx: 0, sy: 0, sw: 0, sh: 0 };
  // the particle mark only lives in the opening and closing views; service stops show the real work
  const mark = wide ? { x: mx(.69 * W), y: .5 * H, unit: Math.min(.2 * W, .32 * H) } : { x: .5 * W, y: .3 * H, unit: Math.min(.3 * W, .17 * H) };
  if (!reel) return { ...mark, ...none };
  if (wide) {
    if (reel.kind === "phone") {
      const sh = Math.min(.74 * H, 700);
      return { ...mark, sx: mx(.68 * W), sy: .53 * H, sw: sh * reel.ratio, sh };
    }
    const sw = Math.min(.46 * W, reel.ratio >= 1.9 ? 900 : 860);
    return { ...mark, sx: mx(.675 * W), sy: .53 * H, sw, sh: sw / reel.ratio };
  }
  if (reel.kind === "phone") {
    const sh = .34 * H;
    return { ...mark, sx: .5 * W, sy: .265 * H, sw: sh * reel.ratio, sh };
  }
  const sw = .9 * W;
  return { ...mark, sx: .5 * W, sy: .27 * H, sw, sh: sw / reel.ratio };
}



export function HeroJourney({ language, children }: { language: Language; children: ReactNode }) {
  const text = journeyText[language];
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const number = new Intl.NumberFormat(language === "fa" ? "fa-IR" : "en", { minimumIntegerDigits: 2 });

  function scrollToStop(stop: number, instant = false) {
    const element = section.current;
    const view = stage.current;
    if (!element || !view) return;
    const top = element.getBoundingClientRect().top + window.scrollY;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const offset = HOLDS[stop] * .4;
    window.scrollTo({ top: top + (STARTS[stop] + offset * LENGTHS[stop]) * view.clientHeight, behavior: instant || reduced ? "instant" : "smooth" });
  }

  useEffect(() => {
    const root = section.current;
    const view = stage.current;
    if (!root || !view) return;
    const rtl = document.documentElement.dir === "rtl";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const panels = [...view.querySelectorAll<HTMLElement>("[data-panel]")];
    const screens = [...view.querySelectorAll<HTMLElement>("[data-screen]")];
    const core = canvas.current!;
    const rail = [...view.querySelectorAll<HTMLElement>("[data-rail]")];
    const intro = view.querySelector<HTMLElement>("[data-intro]")!;
    const finale = view.querySelector<HTMLElement>("[data-finale]")!;
    const index = view.querySelector<HTMLElement>("[data-index]")!;
    const cue = view.querySelector<HTMLElement>("[data-cue]")!;

    let W = 0, H = 0, wide = true;
    let layouts: Layout[] = [];

    function measure() {
      W = view!.clientWidth;
      H = view!.clientHeight;
      wide = W >= 900 && W / H >= 1;
      layouts = Array.from({ length: STOPS }, (_, stop) => layoutFor(stop, W, H, wide, rtl));
      screens.forEach(screen => {
        const { sw, sh } = layouts[Number(screen.dataset.stop)];
        screen.style.width = `${sw}px`;
        screen.style.height = `${sh}px`;
      });
      view!.dataset.layout = wide ? "wide" : "tall";
    }

    const frame: CoreFrame = { a: 0, b: 0, mix: 0, x: 0, y: 0, unit: 1, travel: 0, speed: 0, pullX: 0, pullY: 0, mark: 1 };
    let current = 0, goal = 0, speed = 0;
    let mouseX = 0, mouseY = 0, pullX = 0, pullY = 0;
    let painted = Number.NaN;
    let raf = 0, active = true, last = performance.now();

    function readGoal() {
      // scroll position (stage heights) → stop index + fraction of that stop's length
      const y = clamp(-root!.getBoundingClientRect().top / H, 0, TOTAL);
      let stop = 0;
      while (stop < LAST && y >= STARTS[stop + 1]) stop++;
      goal = stop + (y - STARTS[stop]) / LENGTHS[stop];
    }

    function setVideo(screen: HTMLElement, weight: number, near: boolean) {
      const video = screen.querySelector("video")!;
      if (near && !video.dataset.loaded) {
        video.dataset.loaded = "true";
        video.src = `${screen.dataset.src}.mp4`;
        const start = Number(screen.dataset.start ?? 0);
        if (start) video.addEventListener("loadedmetadata", () => { video.currentTime = start; }, { once: true });
        video.load();
      }
      if (weight > .05 && video.paused && !document.hidden) void video.play().catch(() => {});
      else if (weight <= .05 && !video.paused) video.pause();
    }

    function paint(s: number) {
      const unit = Math.min(Math.floor(s), LAST);
      const local = s - unit;
      const t = unit >= LAST ? 0 : ease(clamp((local - HOLDS[unit]) / (1 - HOLDS[unit])));
      const a = unit, b = Math.min(unit + 1, LAST);
      const A = layouts[a], B = layouts[b];
      const both = a > 0 && b < LAST;
      const dip = reduced.matches ? 0 : (both ? .28 : .12) * Math.sin(Math.PI * t);
      const weight = (stop: number) => (a === stop ? 1 - t : 0) + (b === stop && b !== a ? t : 0);
      const overview = weight(0) + weight(LAST);

      frame.a = 0;
      frame.b = 0;
      frame.mix = t;
      frame.x = lerp(A.x, B.x, t) + pullX * 14;
      frame.y = lerp(A.y, B.y, t) + pullY * 10;
      frame.unit = lerp(A.unit, B.unit, t) * (1 - dip);
      frame.travel = s;
      frame.speed = speed;
      frame.pullX = pullX;
      frame.pullY = pullY;

      screens.forEach(screen => {
        const stop = Number(screen.dataset.stop);
        const e = weight(stop);
        const L = layouts[stop];
        const turn = (rtl ? 1 : -1) * (14 + (1 - e) * 26 - pullX * 10);
        screen.style.opacity = String(clamp(e * 1.4 - .2));
        screen.style.visibility = e > .01 ? "visible" : "hidden";
        screen.style.transform = `translate3d(${L.sx - L.sw / 2 + (1 - e) * (rtl ? -60 : 60)}px, ${L.sy - L.sh / 2 + (1 - e) * 50}px, 0) perspective(1400px) rotateY(${turn}deg) rotateX(${4 + pullY * 6}deg) scale(${.86 + e * .14})`;
        setVideo(screen, e, Math.abs(s - stop) < 1.6);
      });

      // particles only show the KERN mark in the opening and closing views
      core.style.setProperty("--mark", overview.toFixed(3));
      frame.mark = overview;

      panels.forEach((panel, i) => {
        const e = clamp((weight(i + 1) - .45) / .55);
        panel.style.setProperty("--e", e.toFixed(3));
        const on = e > .02;
        if (panel.dataset.on !== String(on)) {
          panel.dataset.on = String(on);
          panel.toggleAttribute("inert", !on);
        }
      });

      const introOn = clamp((weight(0) - .3) / .7);
      intro.style.setProperty("--e", introOn.toFixed(3));
      intro.toggleAttribute("inert", introOn < .05);
      index.style.setProperty("--e", introOn.toFixed(3));
      index.toggleAttribute("inert", introOn < .05);
      cue.style.opacity = String(clamp(1 - s * 3));
      const finaleOn = clamp((weight(LAST) - .4) / .6);
      finale.style.setProperty("--e", finaleOn.toFixed(3));
      finale.toggleAttribute("inert", finaleOn < .05);

      const nearest = Math.round(unit + t);
      rail.forEach((item, i) => item.toggleAttribute("data-active", nearest === i + 1));
      view!.style.setProperty("--progress", clamp((s - 1) / (LAST - 2)).toFixed(4));
      view!.style.setProperty("--zoomed", clamp(1 - overview).toFixed(3));
      const tint = nearest > 0 && nearest < LAST ? tints[tour[nearest - 1]] : "#3f6dff";
      if (view!.dataset.tint !== tint) {
        view!.dataset.tint = tint;
        view!.style.setProperty("--stage-tint", tint);
      }
    }

    function tick(now: number) {
      raf = active ? requestAnimationFrame(tick) : 0;
      const dt = Math.min(.05, (now - last) / 1000);
      last = now;
      readGoal();
      const k = reduced.matches ? 1 : 1 - Math.exp(-dt * 6.5);
      const before = current;
      current += (goal - current) * k;
      if (Math.abs(goal - current) < .0004) current = goal;
      speed = Math.abs(current - before) / Math.max(dt, .001);
      pullX += (mouseX - pullX) * (reduced.matches ? 1 : .05);
      pullY += (mouseY - pullY) * (reduced.matches ? 1 : .05);
      const signature = current * 1e6 + pullX * 1e3 + pullY;
      if (signature !== painted) {
        painted = signature;
        paint(current);
      }
    }

    measure();
    readGoal();
    current = goal;
    paint(current);
    view.dataset.live = "true";

    const resize = new ResizeObserver(() => {
      measure();
      painted = Number.NaN;
      paint(current);
    });
    resize.observe(view);
    const seen = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      if (active && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
      if (!active) screens.forEach(screen => screen.querySelector("video")!.pause());
    });
    seen.observe(root);
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || reduced.matches) return;
      mouseX = event.clientX / window.innerWidth - .5;
      mouseY = event.clientY / window.innerHeight - .5;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let unmount: (() => void) | undefined;
    let disposed = false;
    void import("./kern-core").then(({ mountCore }) => {
      if (!disposed && canvas.current) unmount = mountCore(canvas.current, () => frame);
    }).catch(() => {});

    return () => {
      disposed = true;
      active = false;
      cancelAnimationFrame(raf);
      resize.disconnect();
      seen.disconnect();
      window.removeEventListener("pointermove", onMove);
      unmount?.();
      delete view.dataset.live;
    };
  }, []);

  return <section ref={section} className="journey" aria-labelledby="hero-title" style={{ "--length": TOTAL } as CSSProperties}>
    <span id="services" className="journey-anchor" aria-hidden="true" style={{ top: `${(STARTS[1] + .02 * LENGTHS[1]) * 100}svh` }} />
    <div ref={stage} className="journey-stage">
      <canvas ref={canvas} className="journey-core" aria-hidden="true" />
      <div className="journey-aurora" aria-hidden="true" />


      {tour.map((id, i) => {
        const reel = reels[id];
        if (!reel) return null;
        const work = getExtra(language, id).work;
        return <figure key={id} className={`journey-screen is-${reel.kind}`} data-screen="" data-stop={i + 1} data-src={reel.src}
          style={{ "--tint": tints[id] } as CSSProperties} aria-hidden="true">
          {reel.kind === "browser" && <span className="journey-screen-bar" dir="ltr"><i /><i /><i /><span>{work?.address ?? work?.name}</span></span>}
          <span className="journey-screen-media">
            <video muted loop playsInline preload="none" poster={`${reel.src}.webp`} />
          </span>
          {reel.kind === "phone" && <span className="journey-screen-notch" />}
          <span className={`journey-screen-tag${reel.sample ? " is-sample" : ""}`}><b />{reel.sample ? text.sample : text.live}</span>
        </figure>;
      })}

      <div className="journey-shade" aria-hidden="true" />

      <div className="journey-intro" data-intro="">{children}</div>

      <nav className="journey-index" data-index="" aria-label={text.index}>
        <ol>
          {tour.map((id, i) => <li key={id} style={{ "--tint": tints[id] } as CSSProperties}>
            <button type="button" onClick={() => scrollToStop(i + 1)}>
              <span>{number.format(i + 1)}</span>{getService(language, id).label}
            </button>
          </li>)}
        </ol>
      </nav>

      {tour.map((id, i) => {
        const service = getService(language, id);
        const extra = getExtra(language, id);
        return <article key={id} className="journey-panel" data-panel="" inert aria-labelledby={`journey-${id}`}
          style={{ "--tint": tints[id] } as CSSProperties} onFocusCapture={event => {
            if (event.currentTarget.dataset.on !== "true") scrollToStop(i + 1, true);
          }}>
          <p className="journey-index-line"><span>{number.format(i + 1)}</span><i />{number.format(tour.length)}<b>{extra.category}</b></p>
          <h2 id={`journey-${id}`}>{service.title}</h2>
          <p className="journey-description">{service.description}</p>
          <ul className="journey-highlights">{service.highlights.map(item => <li key={item}>{item}</li>)}</ul>
          <dl className="journey-metrics">
            {extra.metrics.map(([value, label]) => <div key={label}><dt>{value}</dt><dd>{label}</dd></div>)}
          </dl>
          {extra.work && <div className="journey-work">
            <div>
              <small>{text.work}</small>
              <strong dir="auto">{extra.work.name}</strong>
              <span>{extra.work.line}</span>
            </div>
            {extra.work.links && <div className="journey-work-links">
              {extra.work.links.map(link => <a key={link.href} href={link.href} className="journey-work-link" target="_blank" rel="noreferrer">{link.label}<span aria-hidden="true">↗</span></a>)}
            </div>}
          </div>}
          <ul className="journey-stack" aria-label={text.stack}>{extra.stack.map(item => <li key={item}>{item}</li>)}</ul>
        </article>;
      })}

      <div className="journey-finale" data-finale="" inert>
        <p className="eyebrow">{text.tour}</p>
        <h2>{text.finale.map(line => <span key={line}>{line}</span>)}</h2>
        <p>{text.finaleBody}</p>
        <a className="button button-primary" href="#contact">{text.contact}</a>
      </div>

      <nav className="journey-rail" aria-label={text.tour}>
        <ol>
          {tour.map((id, i) => <li key={id} data-rail="">
            <button type="button" onClick={() => scrollToStop(i + 1)}>
              <span className="journey-rail-number">{number.format(i + 1)}</span>
              <span className="journey-rail-label">{getService(language, id).label}</span>
            </button>
          </li>)}
        </ol>
        <span className="journey-rail-progress" aria-hidden="true" />
      </nav>

      <div className="journey-cue" data-cue="" aria-hidden="true"><span>{text.scroll}</span><i /></div>
    </div>
  </section>;
}

