"use client";

import { useEffect, useRef, useState } from "react";

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/** Scroll-linked variables on <html>: --sv (signed velocity, -1..1), --sva (|velocity|), --sp (page progress), --hp (hero progress). */
export function ScrollFX() {
  useEffect(() => {
    const root = document.documentElement;
    let last = window.scrollY, vel = 0, raf = 0, prevT = performance.now();
    const hero = document.querySelector<HTMLElement>(".hero-frame");
    const still = reduced();
    let max = 0, heroHeight = 0, needsMeasure = true;
    const values = new Map<string, string>();
    function update(name: string, value: string) {
      if (values.get(name) === value) return;
      values.set(name, value);
      root.style.setProperty(name, value);
    }
    function schedule() {
      if (!raf) {
        prevT = performance.now();
        raf = requestAnimationFrame(tick);
      }
    }
    function resize() {
      needsMeasure = true;
      schedule();
    }
    function tick(now: number) {
      raf = 0;
      const dt = Math.max(1, now - prevT);
      prevT = now;
      const y = window.scrollY;
      const raw = (y - last) / dt;
      last = y;
      vel += (Math.max(-1, Math.min(1, raw / 4)) - vel) * .12;
      if (Math.abs(vel) < .002) vel = 0;
      if (needsMeasure) {
        max = root.scrollHeight - window.innerHeight;
        heroHeight = hero?.offsetHeight ?? 0;
        needsMeasure = false;
      }
      update("--sp", (max > 0 ? y / max : 0).toFixed(4));
      update("--sv", still ? "0" : vel.toFixed(3));
      update("--sva", still ? "0" : Math.abs(vel).toFixed(3));
      if (heroHeight) update("--hp", Math.min(1, Math.max(0, y / (heroHeight * .85))).toFixed(4));
      if (!still && vel) raf = requestAnimationFrame(tick);
    }
    const observer = new ResizeObserver(resize);
    observer.observe(document.body);
    if (hero) observer.observe(hero);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", resize);
    schedule();
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resize);
    };
  }, []);
  return <div className="scroll-progress" aria-hidden="true" />;
}

/** Magnetic buttons and card spotlights. */
export function PointerFX() {
  useEffect(() => {
    const onCards = (event: PointerEvent) => {
      const card = (event.target as HTMLElement).closest<HTMLElement>(".spot");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - r.left}px`);
      card.style.setProperty("--my", `${event.clientY - r.top}px`);
    };
    document.addEventListener("pointermove", onCards, { passive: true });
    if (!fine() || reduced()) return () => document.removeEventListener("pointermove", onCards);

    let magnet: HTMLElement | null = null;
    const onMove = (event: PointerEvent) => {
      const next = (event.target as HTMLElement).closest<HTMLElement>(".button, .icon-button");
      if (magnet && magnet !== next) { magnet.style.removeProperty("--tx"); magnet.style.removeProperty("--ty"); }
      magnet = next;
      if (magnet) {
        const r = magnet.getBoundingClientRect();
        magnet.style.setProperty("--tx", `${(event.clientX - r.left - r.width / 2) * .28}px`);
        magnet.style.setProperty("--ty", `${(event.clientY - r.top - r.height / 2) * .38}px`);
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      document.removeEventListener("pointermove", onCards);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);
  return null;
}

const PERSIAN = "۰۱۲۳۴۵۶۷۸۹";
/** Counts a stat up from zero when it scrolls into view; keeps any prefix/suffix and Persian digits. */
export function CountUp({ value }: { value: string }) {
  const el = useRef<HTMLElement>(null);
  const [text, setText] = useState(value);
  useEffect(() => {
    const node = el.current;
    const persian = /[۰-۹]/.test(value);
    const latin = value.replace(/[۰-۹]/g, d => String(PERSIAN.indexOf(d)));
    const match = latin.match(/^(\D*)(\d+)(\D*)$/);
    if (!node || !match || reduced()) return;
    const [, pre, num, post] = match;
    const target = Number(num);
    const fmt = (n: number) => {
      const s = String(n);
      return pre + (persian ? s.replace(/\d/g, d => PERSIAN[Number(d)]) : s) + post;
    };
    if (node.getBoundingClientRect().top < window.innerHeight) return;
    setText(fmt(0));
    let raf = 0;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const start = performance.now(), duration = 1700;
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const e = 1 - Math.pow(2, -10 * t);
        setText(fmt(Math.round(target * e)));
        node.style.setProperty("--count-blur", `${(1 - e) * 6}px`);
        if (t < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, { threshold: .6 });
    io.observe(node);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value]);
  return <strong ref={el} className="count" dir={/[۰-۹]/.test(value) ? "rtl" : "ltr"}>{text}</strong>;
}
