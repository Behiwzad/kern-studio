"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { email, type Language, type StudioCopy } from "./content";

export function Wordmark({ label }: { label: string }) {
  return <a className="wordmark" href="#top" aria-label={label}>
    <span className="wordmark-icon" aria-hidden="true" />
    <span aria-hidden="true">KERN<span>STUDIO</span></span>
  </a>;
}

export function Header({ language, text }: { language: Language; text: StudioCopy["nav"] }) {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  return (
    <header className="site-header" onKeyDown={(event) => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        menuButton.current?.focus();
      }
    }}>
      <div className="container header-inner">
        <Wordmark label={text.home} />
        <nav className="navigation" id="navigation" data-open={open} aria-label={language === "fa" ? "منوی اصلی" : "Main navigation"}>
          <a href="#services" onClick={() => setOpen(false)}>{text.services}</a>
          <a href="#work" onClick={() => setOpen(false)}>{text.work}</a>
          <a href="#process" onClick={() => setOpen(false)}>{text.process}</a>
        </nav>
        <div className="header-actions">
          <a className="language" href={language === "en" ? "/fa/" : "/"} hrefLang={language === "en" ? "fa" : "en"} lang={language === "en" ? "fa" : "en"} aria-label={language === "en" ? "فارسی" : "English"}>{language === "en" ? "فارسی" : "EN"}</a>
          <a className="button button-outline header-contact" href="#contact">{text.contact}</a>
          <button type="button" ref={menuButton} className="menu-toggle" aria-controls="navigation" aria-expanded={open} aria-label={open ? text.close : text.open} onClick={() => setOpen(!open)}>
            <span /><span />
          </button>
        </div>
      </div>
    </header>
  );
}

export function Motion({ children, labels }: { children: ReactNode; labels: StudioCopy["hero"] }) {
  const hero = useRef<HTMLElement>(null);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(motion.matches);
    update();
    motion.addEventListener("change", update);

    const elements = document.querySelectorAll<HTMLElement>("[data-reveal]");
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.1 });

    for (const element of elements) {
      if (element.getBoundingClientRect().top < window.innerHeight) continue;
      element.classList.add("will-reveal");
      observer.observe(element);
    }

    return () => {
      motion.removeEventListener("change", update);
      observer.disconnect();
      for (const element of elements) element.classList.remove("will-reveal");
    };
  }, []);

  return (
    <section
      className="hero"
      ref={hero}
      aria-labelledby="hero-title"
      data-paused={paused}
      onPointerMove={(event) => {
        if (paused || reduced || event.pointerType !== "mouse") return;
        const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
        hero.current?.style.setProperty("--offset-x", `${(event.clientX - left - width / 2) * 0.023}px`);
        hero.current?.style.setProperty("--offset-y", `${(event.clientY - top - height / 2) * 0.034}px`);
      }}
      onPointerLeave={() => {
        hero.current?.style.removeProperty("--offset-x");
        hero.current?.style.removeProperty("--offset-y");
      }}
    >
      {children}
      <div className="hero-utility container">
        <a href="#services" className="explore-studio"><span aria-hidden="true" />{labels.explore}</a>
        <button
          type="button"
          className="motion-toggle"
          hidden={reduced}
          aria-label={paused ? labels.play : labels.pause}
          title={paused ? labels.play : labels.pause}
          onClick={() => setPaused(!paused)}
        ><span className={paused ? "play-symbol" : "pause-symbol"} aria-hidden="true" /></button>
      </div>
    </section>
  );
}

export function ContactActions({ text }: { text: StudioCopy["contact"] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [copyStatus, setCopyStatus] = useState("");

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
    const lines = ["name", "email", "service"].map((key) => {
      const label = text[key as "name" | "email" | "service"];
      return `${label} — ${fields.get(key)}`;
    });
    const body = [...lines, "", fields.get("brief")].join("\n");
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(text.subject)}&body=${encodeURIComponent(body)}`;
  }

  return <>
    <div className="contact-actions">
      <button type="button" className="button button-primary" onClick={() => dialog.current?.showModal()}>{text.button}</button>
      <button type="button" className="button button-outline" onClick={copyEmail}>{text.copy}</button>
      <span className="copy-feedback" role="status">{copyStatus}</span>
    </div>
    <dialog ref={dialog} className="brief-dialog" aria-labelledby="brief-title">
      <div className="dialog-heading">
        <h3 id="brief-title">{text.dialog}</h3>
        <button type="button" className="close-dialog" aria-label={text.close} onClick={() => dialog.current?.close()}>×</button>
      </div>
      <form onSubmit={createDraft}>
        <label>{text.name}<input name="name" autoComplete="name" maxLength={120} required /></label>
        <label>{text.email}<input name="email" type="email" dir="ltr" autoComplete="email" maxLength={160} required /></label>
        <label>{text.service}
          <select defaultValue="" name="service" required>
            <option disabled value="">{text.placeholder}</option>
            {text.options.map((option) => <option key={option}>{option}</option>)}
          </select>
        </label>
        <label>{text.brief}<textarea name="brief" rows={4} maxLength={1200} required /></label>
        <p>{text.hint}</p>
        <button type="submit" className="button button-primary">{text.submit}</button>
      </form>
    </dialog>
  </>;
}
