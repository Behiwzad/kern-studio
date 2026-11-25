"use client";

import { useEffect, useRef, useState } from "react";
import { email, type StudioCopy } from "./content";
import { ContactActions } from "./interactive";
import "./sections.css";


function useInView<T extends HTMLElement>(threshold = .2) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { setInView(e.isIntersecting); if (e.isIntersecting) setSeen(true); }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return { ref, seen, inView };
}

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function ProcessSection({ text }: { text: StudioCopy["process"] }) {
  const rail = useRef<HTMLOListElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    if (reducedMotion()) { setProgress(1); return; }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect(), vh = window.innerHeight;
      const wide = window.innerWidth > 900;
      const p = wide ? (vh * .9 - r.top) / (vh * .55) : (vh * .7 - r.top) / r.height;
      setProgress(Math.max(0, Math.min(1, p)));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, []);

  const n = text.steps.length;
  return <section className="section flow" id="process" aria-labelledby="process-title">
    <div className="container">
      <div className="section-heading" data-reveal="">
        <div><p className="eyebrow">{text.label}</p><h2 id="process-title">{text.title}</h2></div>
        <p>{text.summary}</p>
      </div>
      <ol className="flow-steps" ref={rail} style={{ "--p": progress } as React.CSSProperties}>
        <li className="flow-rail" aria-hidden="true"><i /></li>
        {text.steps.map((step, i) => {
          const lit = progress >= (i + .35) / n;
          return <li key={step.title} className={`flow-step${lit ? " is-lit" : ""}`}>
            <span className="flow-node" aria-hidden="true"><i /></span>
            <span className="flow-phase">{text.phase} {String(i + 1).padStart(2, "0")}</span>
            <span className="flow-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
            <h3>{step.title}</h3>
            <p>{step.body}</p>
            <ul>{step.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
          </li>;
        })}
      </ol>
    </div>
  </section>;
}

export function ContactSection({ text }: { text: StudioCopy["contact"] }) {
  return <section className="cta" id="contact" aria-labelledby="contact-title">
    <div className="cta-scene" aria-hidden="true">
      <div className="cta-sun" />
      <div className="cta-floor"><i /></div>
      <div className="cta-beams" />
    </div>
    <div className="container cta-inner" data-reveal="">
      <p className="eyebrow">{text.label}</p>
      <h2 id="contact-title">{text.title}</h2>
      <p className="cta-summary">{text.summary}</p>
      <ContactActions text={text} />
      <a className="cta-email" href={`mailto:${email}`} dir="ltr">{email}</a>
      <ul className="cta-meta">
        {text.meta.map(m => <li key={m}>{m}</li>)}
      </ul>
      <p className="cta-foot"><span>{text.languages}</span></p>
    </div>
  </section>;
}
