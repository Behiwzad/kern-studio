"use client";

import Image from "next/image";
import { flushSync } from "react-dom";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import "./service-gallery.css";
import type { Language } from "./content";
import { getService, tiles, type ServiceId } from "./service-gallery-content";

type Tile = (typeof tiles)[number];

const controls = {
  en: { orbit: "Services", close: "Close details", details: "View example", contact: "Start a project" },
  fa: { orbit: "خدمات", close: "بستن جزئیات", details: "دیدن نمونه", contact: "شروع پروژه" },
};

function ModelPreview({ service }: { service: ServiceId }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let disposed = false;
    let cleanup: (() => void) | undefined;
    void import("./service-orbit-renderer").then(({ mountServiceModel }) => {
      if (!disposed && canvas.current) cleanup = mountServiceModel(canvas.current, service);
    }).catch(() => {
      // A simple glyph still represents the service on devices without WebGL.
    });
    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [service]);

  return <canvas ref={canvas} className="orbit-canvas" aria-hidden="true" />;
}

type Drag = { id: number; x: number; y: number; moved: boolean };

function ServiceObject({ tile, label, index, onChoose }: {
  tile: Tile;
  label: string;
  index: number;
  onChoose: () => void;
}) {
  const drag = useRef<Drag | null>(null);
  const skipClick = useRef(false);

  function start(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    skipClick.current = false;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function move(event: PointerEvent<HTMLButtonElement>) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;

    const x = event.clientX - current.x;
    const y = event.clientY - current.y;
    if (!current.moved && Math.hypot(x, y) < 7) return;

    const button = event.currentTarget;
    if (!current.moved) {
      current.moved = true;
      button.dataset.dragging = "true";
    }

    const limit = Math.min(90, button.clientWidth * .9);
    const distance = Math.hypot(x, y);
    const fraction = Math.min(1, limit / (distance || 1));
    button.style.setProperty("--drag-x", `${x * fraction}px`);
    button.style.setProperty("--drag-y", `${y * fraction}px`);
  }

  function settle(event: PointerEvent<HTMLButtonElement>) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    drag.current = null;
    skipClick.current = current.moved;
    const button = event.currentTarget;
    delete button.dataset.dragging;
    button.style.removeProperty("--drag-x");
    button.style.removeProperty("--drag-y");
  }

  const style = {
    "--orbit-x": `${tile.x}%`,
    "--close-x": `${((tile.x - 30) / 70) * 100}%`,
    "--orbit-y": `${tile.y}%`,
    "--model-span": `${tile.size}%`,
    "--image-span": `${tile.imageSpan}%`,
    "--label-position": `${tile.labelPosition}%`,
    "--tint": tile.tint,
    "--drift": `${index * .078}s`,
    "--depth": .68 + index * .13,
  } as CSSProperties;

  return <li className="orbit-node" style={style}>
    <button type="button" className="orbit-pick" aria-label={label} aria-haspopup="dialog"
      onPointerDown={start} onPointerMove={move} onPointerUp={settle} onPointerCancel={settle}
      onLostPointerCapture={settle}
      onClick={event => {
        if (event.detail !== 0 && skipClick.current) {
          skipClick.current = false;
          return;
        }
        onChoose();
      }}>
      <span className="orbit-sprite" aria-hidden="true">
        <Image src={`/media/orbit/${tile.id}.webp`} fill alt="" draggable={false} sizes="(max-width: 980px) 25vw, 18vw" />
      </span>
      <span className="orbit-label" aria-hidden="true">{label}</span>
    </button>
  </li>;
}

export function ServiceGallery({ language, children }: { language: Language; children: ReactNode }) {
  const text = controls[language];
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<Tile>(tiles[0]);
  const [opened, setOpened] = useState(false);
  const detail = getService(language, active.id);

  function move(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { x, y, width, height } = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--pull-x", `${((event.clientX - x) / width - .5) * 10}px`);
    event.currentTarget.style.setProperty("--pull-y", `${((event.clientY - y) / height - .5) * 8}px`);
  }

  function reset(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.style.removeProperty("--pull-x");
    event.currentTarget.style.removeProperty("--pull-y");
  }

  function show(tile: Tile) {
    flushSync(() => {
      setActive(tile);
      setOpened(true);
    });
    dialog.current?.showModal();
  }

  return <section className="hero service-hero" aria-labelledby="hero-title">
    <div className="service-hero-layout">
      {children}
      <div className="orbit-stage">
        <div className="orbit-space" onPointerMove={move} onPointerLeave={reset}>
          <picture className="orbit-plate" aria-hidden="true">
            <source media="(max-width: 980px)" srcSet="/media/orbit/backdrop-close.webp" />
            <Image src="/media/orbit/backdrop.webp" fill loading="eager" fetchPriority="high" sizes="100vw" alt="" />
          </picture>
          <div className="orbit-guide" aria-hidden="true" />
          <ul className="orbit-nodes" aria-label={text.orbit}>
            {tiles.map((tile, index) => <ServiceObject key={tile.id} tile={tile} label={getService(language, tile.id).label}
              index={index} onChoose={() => show(tile)} />)}
          </ul>
        </div>
        <ul className="orbit-compact" aria-label={text.orbit}>
          {tiles.map(tile => <li key={tile.id}>
            <button type="button" aria-haspopup="dialog" onClick={() => show(tile)}>{getService(language, tile.id).label}</button>
          </li>)}
        </ul>
      </div>
    </div>

    <dialog ref={dialog} className="brief-dialog orbit-dialog" aria-labelledby="orbit-detail-title" aria-describedby="orbit-detail-description" onClose={event => {
      if (!event.currentTarget.open) setOpened(false);
    }}>
      <div className="dialog-heading">
        <h3 id="orbit-detail-title">{detail.title}</h3>
        <button type="button" className="close-dialog" aria-label={text.close} onClick={() => dialog.current?.close()}>×</button>
      </div>
      {opened && <div className="orbit-detail-visual" aria-hidden="true" style={{ "--tint": active.tint } as CSSProperties}>
        <ModelPreview key={active.id} service={active.id} />
        <span className="orbit-glyph">{active.glyph}</span>
      </div>}
      <p id="orbit-detail-description">{detail.description}</p>
      <ul className="orbit-detail-highlights">{detail.highlights.map(highlight => <li key={highlight}>{highlight}</li>)}</ul>
      {detail.example && <p className="orbit-example">{detail.example}</p>}
      <div className="hero-actions">
        <a className="button button-primary" href="#contact" onClick={() => dialog.current?.close()}>{text.contact}</a>
        {"href" in active && <a className="button button-outline" href={active.href}>{text.details}</a>}
      </div>
    </dialog>
  </section>;
}
