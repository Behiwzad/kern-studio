"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { chapterStarts, chapters, reelDuration } from "../showreel/timeline";
import type { Language } from "./content";

const media = {
  en: {
    reel: "KERN studio showreel",
    controls: "Showreel chapters",
    pause: "Pause showreel",
    play: "Play showreel",
    items: [
      ["Kouman", "Immersive 3D", "A walkable recreation with a recording-room cutaway."],
      ["Alidade", "Geospatial engineering", "3D terrain, map navigation and layer styling."],
      ["Nili", "Design systems", "Component variants, tokens and multilingual layouts."],
      ["AI Chat", "AI applications", "A workspace with grounded answers and references. Demo data."],
      ["CRM", "Business software", "Sales pipeline and deal activity. Studio concept with sample data."],
      ["Identity", "Brand & graphic design", "The KERN mark in motion and in print concepts."],
      ["Studio", "Design & engineering", "A look at how our disciplines fit together."],
    ],
  },
  fa: {
    reel: "شوریل استودیو کرن",
    controls: "بخش‌های شوریل",
    pause: "توقف شوریل",
    play: "پخش شوریل",
    items: [
      ["کومان", "سه‌بعدی تعاملی", "تور اول‌شخص و برش سه‌بعدی اتاق ضبط استودیو."],
      ["Alidade", "مهندسی نقشه", "زمین سه‌بعدی، حرکت روی نقشه و تنظیم ظاهر لایه‌ها."],
      ["Nili", "دیزاین سیستم", "حالت‌های کامپوننت، توکن‌ها و رابط چندزبانه."],
      ["چت هوشمند", "اپلیکیشن هوش مصنوعی", "پاسخ همراه با ارجاع به منابع. با داده‌ی نمونه."],
      ["CRM", "نرم‌افزار سازمانی", "قیف فروش و جزئیات فرصت‌ها. طرح مفهومی استودیو با داده‌ی نمونه."],
      ["هویت بصری", "هویت برند و طراحی گرافیک", "نشان کرن در حرکت و کاربردهای مفهومی چاپی."],
      ["استودیو", "طراحی و مهندسی", "نمایی از تخصص‌هایی که کنار هم ارائه می‌کنیم."],
    ],
  },
} as const;

function Showreel({ language }: { language: Language }) {
  const text = media[language];
  const video = useRef<HTMLVideoElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const requestedTime = useRef<number | null>(null);
  const preference = useRef<boolean | null>(null);
  const [playing, setPlaying] = useState(false);
  const [chapter, setChapter] = useState(0);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let onscreen = false;

    const sync = () => {
      if (onscreen && !document.hidden && (preference.current ?? !reduced.matches)) {
        void element.play().catch(() => {});
      } else {
        element.pause();
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      onscreen = entry.isIntersecting;
      sync();
    }, { threshold: .2 });
    observer.observe(element);
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  function updateTime(element: HTMLVideoElement) {
    const time = element.currentTime;
    const index = chapterStarts.findLastIndex((start) => time >= start + .08);
    setChapter(Math.max(0, index));
    progress.current?.style.setProperty("--reel-progress", String(Math.min(time / reelDuration, 1)));
  }

  function selectChapter(index: number) {
    const element = video.current;
    if (!element) return;
    const time = chapterStarts[index] + .12;
    setChapter(index);
    if (element.readyState) {
      element.currentTime = time;
    } else {
      requestedTime.current = time;
      element.load();
    }
  }

  function togglePlayback() {
    const element = video.current;
    if (!element) return;
    preference.current = element.paused;
    if (element.paused) {
      void element.play().catch(() => {});
    } else {
      element.pause();
    }
  }

  const [project, category, description] = text.items[chapter];

  return (
    <figure className="reel" style={{ "--reel-accent": chapters[chapter].color } as CSSProperties}>
      <div className="reel-stage">
        <video
          ref={video}
          poster="/media/kern-showreel-poster.webp"
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={text.reel}
          onLoadedMetadata={(event) => {
            if (requestedTime.current !== null) {
              event.currentTarget.currentTime = requestedTime.current;
              requestedTime.current = null;
            }
          }}
          onTimeUpdate={(event) => updateTime(event.currentTarget)}
          onSeeked={(event) => updateTime(event.currentTarget)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        >
          <source src="/media/kern-showreel.mp4" type="video/mp4" />
        </video>
        <button type="button" className="motion-toggle reel-toggle" aria-label={playing ? text.pause : text.play} title={playing ? text.pause : text.play} onClick={togglePlayback}>
          <span className={playing ? "pause-symbol" : "play-symbol"} aria-hidden="true" />
        </button>
      </div>
      <figcaption className="reel-info">
        <div className="reel-status">
          <span className="reel-project">{project}</span>
          <span className="reel-category">{category}</span>
          <span className="reel-description">{description}</span>
        </div>
        <div className="reel-controls" ref={progress}>
          <div className="reel-progress" aria-hidden="true" />
          <div role="group" aria-label={text.controls} className="reel-chapters">
            {text.items.map(([name, service], index) => <button
              key={chapters[index].id}
              type="button"
              className="reel-chapter"
              aria-pressed={chapter === index}
              aria-label={`${name} · ${service}`}
              onClick={() => selectChapter(index)}
            >{name}</button>)}
          </div>
        </div>
      </figcaption>
    </figure>
  );
}

export function ShowreelButton({ language }: { language: Language }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const title = language === "fa" ? "نمایش شوریل" : "Watch showreel";
  const close = language === "fa" ? "بستن شوریل" : "Close showreel";

  return <>
    <button type="button" className="button button-outline" aria-haspopup="dialog" onClick={() => {
      setOpen(true);
      dialog.current?.showModal();
    }}>{title}</button>
    <dialog ref={dialog} className="brief-dialog showreel-dialog" aria-labelledby="showreel-title" onClose={() => setOpen(false)}>
      <div className="dialog-heading">
        <h3 id="showreel-title">{media[language].reel}</h3>
        <button type="button" className="close-dialog" aria-label={close} onClick={() => dialog.current?.close()}>×</button>
      </div>
      {open && <Showreel language={language} />}
    </dialog>
  </>;
}
