/**
 * Work loops for the hero: real project footage, screenshot reels and two
 * designed sample interfaces (workflow automation, CRM/ERP).
 * Rendered locally with `npm run render:work [id…]`.
 */
import "@fontsource-variable/inter";
import {
  AbsoluteFill, Composition, Easing, Img, OffthreadVideo, Sequence, interpolate,
  registerRoot, staticFile, useCurrentFrame,
} from "remotion";
import type { CSSProperties, ReactNode } from "react";
import { BRAND_DURATION, BrandReel } from "./brand";

export const fps = 30;
const fade = 14; // crossfade frames between cuts and back to the start
const ease = Easing.bezier(.33, 0, .2, 1);
const clampOpts = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const kf = (f: number, at: number[], v: number[], e = ease) => interpolate(f, at, v, { ...clampOpts, easing: e });
const font = "'Inter Variable', Inter, system-ui, sans-serif";

/* ───────────────────────── footage loops ───────────────────────── */

type Cut = { src?: string; from: number; to: number; rate?: number; zoom?: [number, number]; x?: number; y?: number; slide?: boolean };
type VideoLoop = { id: string; src: string; width: number; height: number; cuts: Cut[] };

const videoLoops: VideoLoop[] = [
  {
    id: "chat", src: "chat.mp4", width: 1280, height: 800, cuts: [
      // one continuous take — typing, the thinking indicator, the streamed answer, the sources panel — no zooming
      { from: .9, to: 15.9, rate: 1.15, zoom: [1, 1] },
    ],
  },
  {
    id: "nili", src: "nili-site.mp4", width: 1280, height: 800, cuts: [
      // one continuous take of the site (light → dark), then Storybook slides in — no zooming
      { from: .3, to: 12.6, rate: 1.15, zoom: [1, 1] },
      { src: "nili-sb.mp4", from: 7.6, to: 16.3, rate: 1.1, zoom: [1, 1], slide: true },
    ],
  },
  {
    id: "kouman", src: "kouman.mp4", width: 1280, height: 800, cuts: [
      // music room, then a full 360° turn from the centre of the studio — no zooming
      { from: .2, to: 6.5, zoom: [1, 1] },
      { from: 6.6, to: 22.4, zoom: [1, 1] },
    ],
  },
  {
    id: "property", src: "property.mp4", width: 1280, height: 800, cuts: [
      // pick a home on the facade → details → scroll → 360° living room → kitchen — no zooming
      { from: .3, to: 7.2, rate: 1.2, zoom: [1, 1] },
      { from: 9, to: 21.2, rate: 2.2, zoom: [1, 1] },
      { from: 22.5, to: 24.6, zoom: [1, 1] },
      { from: 29, to: 37.6, rate: 1.3, zoom: [1, 1] },
      { from: 40.4, to: 46, zoom: [1, 1] },
      { from: 46, to: 52.6, rate: 1.2, zoom: [1, 1] },
    ],
  },
];

const cutLength = (cut: Cut) => Math.round(((cut.to - cut.from) / (cut.rate ?? 1)) * fps);
const videoDuration = (loop: VideoLoop) => loop.cuts.reduce((sum, cut) => sum + cutLength(cut) - fade, 0);

function Shot({ loop, cut, fadeIn }: { loop: VideoLoop; cut: Cut; fadeIn: boolean }) {
  const f = useCurrentFrame();
  const [a, b] = cut.zoom ?? [1, 1.06];
  const scale = kf(f, [0, cutLength(cut)], [a, b]);
  const slideIn = Boolean(cut.slide && fadeIn);
  const opacity = fadeIn && !slideIn ? kf(f, [0, fade], [0, 1]) : 1;
  const shift = slideIn ? kf(f, [0, fade], [100, 0], Easing.bezier(.6, 0, .2, 1)) : 0;
  return <AbsoluteFill style={{ opacity, transform: `translateX(${shift}%)`, boxShadow: slideIn && shift > 0 ? "-30px 0 60px #000c" : undefined }}>
    <OffthreadVideo src={staticFile(cut.src ?? loop.src)} trimBefore={Math.round(cut.from * fps)} playbackRate={cut.rate ?? 1} muted
      style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${scale})`, transformOrigin: `${cut.x ?? 50}% ${cut.y ?? 50}%` }} />
  </AbsoluteFill>;
}

function FootageLoop({ id }: { id: string }) {
  const loop = videoLoops.find(item => item.id === id)!;
  const total = videoDuration(loop);
  let start = 0;
  return <AbsoluteFill style={{ background: "#05070d" }}>
    {loop.cuts.map((cut, index) => {
      const from = start;
      start += cutLength(cut) - fade;
      return <Sequence key={index} from={from} durationInFrames={cutLength(cut)}><Shot loop={loop} cut={cut} fadeIn={index > 0} /></Sequence>;
    })}
    <Sequence from={total - fade} durationInFrames={fade}><Shot loop={loop} cut={loop.cuts[0]} fadeIn /></Sequence>
  </AbsoluteFill>;
}

/* ───────────────────────── screenshot reels ───────────────────────── */

const ALIDADE = ["hero.jpg", "layers.png", "attributes.png", "globe.jpg", "buildings.png", "approach.png", "live.png", "models.png", "basemaps.jpg"];
const SLIDE = 66; // frames per image

function AlidadeReel() {
  // a plain slider: each screenshot holds still, then slides left as the next one comes in — no zooming
  const f = useCurrentFrame();
  const SWIPE_A = 18;
  const index = Math.floor(f / SLIDE) % ALIDADE.length;
  const next = (index + 1) % ALIDADE.length;
  const t = kf(f % SLIDE, [SLIDE - SWIPE_A, SLIDE], [0, 1], Easing.bezier(.6, 0, .2, 1));
  const shot = (n: number, x: number) => <AbsoluteFill style={{ transform: `translateX(${x}%)` }}>
    <Img src={staticFile(`alidade/${ALIDADE[n]}`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
  </AbsoluteFill>;
  return <AbsoluteFill style={{ background: "#05070d", overflow: "hidden" }}>
    {shot(index, -t * 100)}
    {t > 0 && shot(next, 100 - t * 100)}
  </AbsoluteFill>;
}

const RHYTHM = [5, 2, 4, 3, 6, 1];
const SWIPE = 16;
const HOLD_RHYTHM = 64;

function RhythmReel() {
  const f = useCurrentFrame();
  const period = HOLD_RHYTHM + SWIPE;
  const index = Math.floor(f / period) % RHYTHM.length;
  const local = f % period;
  const t = kf(local, [HOLD_RHYTHM, period], [0, 1], Easing.bezier(.6, 0, .2, 1));
  const next = (index + 1) % RHYTHM.length;
  const shot = (n: number, x: number, dim: number) => <AbsoluteFill style={{ transform: `translateX(${x}%)` }}>
    <Img src={staticFile(`rhythm-shots/${RHYTHM[n]}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: `brightness(${1 - dim * .5})` }} />
  </AbsoluteFill>;
  // RTL app: the next screen slides in from the left, the current one drifts right
  return <AbsoluteFill style={{ background: "#0b1230", overflow: "hidden" }}>
    {shot(index, t * 30, t)}
    {t > 0 && shot(next, -100 + t * 100, 0)}
  </AbsoluteFill>;
}

/* ───────────────────────── designed UI: workflow automation ───────────────────────── */

type FlowNode = { id: string; x: number; y: number; w?: number; h?: number; title: string; sub: string; color: string; icon: string; at: number; run?: [number, number]; items?: number };
const FLOW_NODES: FlowNode[] = [
  { id: "gmail", x: 94, y: 180, title: "Gmail", sub: "On new email", color: "#f87171", icon: "✉", at: 2, run: [66, 72], items: 3 },
  { id: "hook", x: 94, y: 300, title: "Webhook", sub: "POST /support", color: "#7c9cff", icon: "⚡", at: 5, run: [70, 76], items: 1 },
  { id: "cron", x: 94, y: 420, title: "Schedule", sub: "Every 15 min", color: "#94a3b8", icon: "⏱", at: 8 },
  { id: "merge", x: 242, y: 300, w: 112, title: "Merge", sub: "Append", color: "#94a3b8", icon: "⇉", at: 12, run: [82, 90], items: 4 },
  { id: "enrich", x: 389, y: 300, title: "Enrich", sub: "Code · lookup", color: "#5ad1c2", icon: "{ }", at: 16, run: [94, 110], items: 4 },
  { id: "agent", x: 564, y: 300, w: 170, h: 74, title: "Support agent", sub: "AI agent · 4 tools", color: "#b38bff", icon: "✦", at: 20, run: [114, 190], items: 4 },
  { id: "switch", x: 744, y: 300, title: "Route", sub: "Switch · intent", color: "#f5b84a", icon: "⑂", at: 24, run: [194, 202], items: 4 },
  { id: "refund", x: 914, y: 150, w: 150, title: "Refund", sub: "Stripe · refund", color: "#4fd1a5", icon: "$", at: 28, run: [206, 226], items: 1 },
  { id: "bug", x: 914, y: 250, w: 150, title: "Bug report", sub: "Linear · issue", color: "#a78bfa", icon: "◈", at: 31, run: [206, 256], items: 1 },
  { id: "sales", x: 914, y: 350, w: 150, title: "Sales lead", sub: "CRM · new deal", color: "#34d399", icon: "◆", at: 34, run: [206, 230], items: 1 },
  { id: "esc", x: 914, y: 450, w: 150, title: "Escalate", sub: "Human approval", color: "#ff9f5a", icon: "✓", at: 37, run: [206, 262], items: 1 },
  { id: "reply", x: 1104, y: 250, title: "Reply", sub: "Gmail · send", color: "#60a5fa", icon: "↩", at: 41, run: [268, 290], items: 4 },
  { id: "notify", x: 1104, y: 370, title: "Notify", sub: "Slack · Sheets", color: "#e86fa1", icon: "#", at: 44, run: [292, 306], items: 4 },
];
const FLOW_EDGES: [string, string, string?][] = [
  ["gmail", "merge"], ["hook", "merge"], ["cron", "merge"], ["merge", "enrich"], ["enrich", "agent"], ["agent", "switch"],
  ["switch", "refund", "refund"], ["switch", "bug", "bug"], ["switch", "sales", "sales"], ["switch", "esc", "other"],
  ["refund", "reply"], ["bug", "reply"], ["sales", "reply"], ["esc", "reply"], ["reply", "notify"],
];
const TOOLS = [
  { label: "Model", icon: "◎", x: 492, at: [122, 140] },
  { label: "Memory", icon: "▤", x: 552, at: [172, 184] },
  { label: "Docs", icon: "❏", x: 612, at: [140, 158] },
  { label: "CRM", icon: "◆", x: 672, at: [158, 172] },
] as const;
const TOOL_Y = 418;
const FAIL: [number, number] = [222, 236]; // bug branch: 429, then retry
const APPROVE = 250; // escalate: approval clicked
const nodeW = (n: FlowNode) => n.w ?? 140;
const nodeH = (n: FlowNode) => n.h ?? 58;
const flowNode = (id: string) => FLOW_NODES.find(n => n.id === id)!;
const ellipsis: CSSProperties = { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" };

type FlowState = "idle" | "running" | "error" | "retry" | "waiting" | "done";
function flowState(n: FlowNode, f: number): FlowState {
  if (!n.run || f < n.run[0]) return "idle";
  if (f >= n.run[1]) return "done";
  if (n.id === "bug") return f >= FAIL[0] && f < FAIL[1] ? "error" : f >= FAIL[1] ? "retry" : "running";
  if (n.id === "esc") return f < APPROVE ? "waiting" : "running";
  return "running";
}
const stateColor = (s: FlowState, c: string) => ({ idle: "#26304a", running: c, error: "#f43f5e", retry: "#f5b84a", waiting: "#ff9f5a", done: "#4fd1a5" })[s];

function bezierPath(a: [number, number], b: [number, number], vertical = false) {
  const d = vertical ? `M${a[0]},${a[1]} C${a[0]},${a[1] + 30} ${b[0]},${b[1] - 30} ${b[0]},${b[1]}`
    : `M${a[0]},${a[1]} C${a[0] + 34},${a[1]} ${b[0] - 34},${b[1]} ${b[0]},${b[1]}`;
  const at = (t: number): [number, number] => {
    const u = 1 - t;
    const c1 = vertical ? [a[0], a[1] + 30] : [a[0] + 34, a[1]], c2 = vertical ? [b[0], b[1] - 30] : [b[0] - 34, b[1]];
    return [0, 1].map(i => u * u * u * a[i] + 3 * u * u * t * c1[i] + 3 * u * t * t * c2[i] + t * t * t * b[i]) as [number, number];
  };
  return { d, at };
}

function FlowUI() {
  const f = useCurrentFrame();
  const out = kf(f, [400, 420], [1, 0]);
  const done = f >= 306;
  const tokens = Math.round(kf(f, [114, 190], [0, 1842], Easing.linear));
  const canvasTop = 56, canvasBottom = 598;
  return <AbsoluteFill style={{ background: "#0a0e16", fontFamily: font, color: "#e6ebf5", overflow: "hidden" }}>
    {/* ── top bar ── */}
    <div style={{ height: 56, display: "flex", alignItems: "center", gap: 12, padding: "0 20px", borderBottom: "1px solid #1c2333", background: "#0d121c" }}>
      <div style={{ width: 26, height: 26, flex: "none", borderRadius: 7, background: "linear-gradient(135deg,#7c9cff,#b38bff)" }} />
      <span style={{ color: "#8a94a8", fontSize: 13.5 }}>Workflows /</span>
      <span style={{ fontWeight: 650, fontSize: 14.5 }}>Support autopilot</span>
      <span style={{ fontSize: 11, padding: "3px 8px", borderRadius: 99, background: "#1a2233", color: "#8a94a8" }}>v27</span>
      <div style={{ display: "flex", gap: 4, marginLeft: 18 }}>
        {["Editor", "Executions", "Evaluations"].map((t, i) => <span key={t} style={{ fontSize: 12.5, padding: "6px 11px", borderRadius: 7, background: i === 0 ? "#1a2233" : "transparent", color: i === 0 ? "#fff" : "#8a94a8" }}>{t}</span>)}
      </div>
      <div style={{ flex: 1 }} />
      {[["Runs today", (1284 + (done ? 1 : 0)).toLocaleString("en")], ["Success", "99.2%"], ["Avg", "3.1 s"]].map(([k, v]) => <div key={k} style={{ fontSize: 11.5, color: "#8a94a8", padding: "5px 10px", borderRadius: 7, border: "1px solid #1c2333" }}>{k} <b style={{ color: "#e6ebf5", fontWeight: 650, marginLeft: 4 }}>{v}</b></div>)}
      <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12.5, color: "#9fe8c9", marginLeft: 6 }}>
        <span style={{ width: 32, height: 18, borderRadius: 99, background: "#1f7a5a", position: "relative" }}><i style={{ position: "absolute", right: 2, top: 2, width: 14, height: 14, borderRadius: 99, background: "#fff" }} /></span>Active
      </div>
      <span style={{ fontSize: 12.5, fontWeight: 600, padding: "7px 13px", borderRadius: 8, background: f > 60 && f < 306 ? "#2a3550" : "#3b82f6", color: "#fff", width: 132, textAlign: "center", whiteSpace: "nowrap" }}>{f > 60 && f < 306 ? "Executing…" : "▶ Test workflow"}</span>
    </div>

    {/* ── canvas ── */}
    <div style={{ position: "absolute", left: 0, right: 0, top: canvasTop, height: canvasBottom - canvasTop, backgroundImage: "radial-gradient(#1b2334 1.2px, transparent 1.2px)", backgroundSize: "22px 22px", opacity: out }}>
      <svg width={1280} height={canvasBottom - canvasTop} viewBox={`0 ${canvasTop} 1280 ${canvasBottom - canvasTop}`} style={{ position: "absolute", inset: 0 }}>
        {FLOW_EDGES.map(([a, b, label]) => {
          const A = flowNode(a), B = flowNode(b);
          const vertical = a === "reply";
          const p0: [number, number] = vertical ? [A.x, A.y + nodeH(A) / 2] : [A.x + nodeW(A) / 2, A.y];
          const p1: [number, number] = vertical ? [B.x, B.y - nodeH(B) / 2] : [B.x - nodeW(B) / 2, B.y];
          const { d, at } = bezierPath(p0, p1, vertical);
          const draw = kf(f, [B.at, B.at + 14], [0, 1]);
          const lit = B.run && f >= B.run[0] && A.run && f >= A.run[1] - 1;
          const travel = B.run && A.run ? kf(f, [B.run[0] - 8, B.run[0]], [0, 1], Easing.inOut(Easing.quad)) : -1;
          const dot = travel > 0 && travel < 1 ? at(travel) : null;
          return <g key={a + b}>
            <path d={d} fill="none" stroke={lit ? "#4fd1a5" : "#334058"} strokeWidth={2} strokeDasharray="1600" strokeDashoffset={1600 * (1 - draw)} opacity={a === "cron" ? .5 : 1} />
            {dot && <><circle cx={dot[0]} cy={dot[1]} r={9} fill="#4fd1a533" /><circle cx={dot[0]} cy={dot[1]} r={4} fill="#b7ffe6" /></>}
          </g>;
        })}
        {/* agent → tools (dashed) */}
        {TOOLS.map((tool, i) => {
          const agent = flowNode("agent");
          const fromX = agent.x - 60 + i * 40, fromY = agent.y + nodeH(agent) / 2;
          const active = f >= tool.at[0] && f < tool.at[1];
          const used = f >= tool.at[1];
          return <path key={tool.label} d={`M${fromX},${fromY} C${fromX},${fromY + 30} ${tool.x},${TOOL_Y - 50} ${tool.x},${TOOL_Y - 22}`} fill="none"
            stroke={active ? "#c4a5ff" : used ? "#6b5aa8" : "#334058"} strokeWidth={1.6} strokeDasharray="4 4" strokeDashoffset={active ? -f * 1.5 : 0}
            opacity={kf(f, [agent.at + 6, agent.at + 18], [0, 1])} />;
        })}
      </svg>

      {/* tool sub-nodes */}
      {TOOLS.map(tool => {
        const active = f >= tool.at[0] && f < tool.at[1];
        const used = f >= tool.at[1];
        return <div key={tool.label} style={{ position: "absolute", left: tool.x - 30, top: TOOL_Y - 22 - canvasTop, width: 60, textAlign: "center", opacity: kf(f, [30, 42], [0, 1]) }}>
          <div style={{
            width: 44, height: 44, margin: "0 auto", borderRadius: 99, display: "grid", placeItems: "center", fontSize: 16,
            background: "#121927", color: active || used ? "#c4a5ff" : "#6b7690",
            border: `1.5px solid ${active ? "#c4a5ff" : used ? "#4b3f7a" : "#26304a"}`,
            boxShadow: active ? "0 0 0 4px #b38bff2e, 0 0 26px #b38bff88" : "none",
          }}>{tool.icon}</div>
          <div style={{ fontSize: 10.5, marginTop: 5, color: active ? "#e6ebf5" : "#8a94a8", ...ellipsis }}>{tool.label}</div>
        </div>;
      })}

      {/* nodes */}
      {FLOW_NODES.map(node => {
        const w = nodeW(node), h = nodeH(node);
        const st = flowState(node, f);
        const border = stateColor(st, node.color);
        const s = kf(f, [node.at, node.at + 10], [.86, 1], Easing.out(Easing.back(1.5)));
        const sub = node.id === "agent" && st === "running" ? `${tokens.toLocaleString("en")} tokens…`
          : node.id === "bug" && st === "error" ? "429 · rate limited" : node.id === "bug" && st === "retry" ? "Retry 1 / 3…"
          : node.id === "esc" && st === "waiting" ? "Needs approval" : node.sub;
        return <div key={node.id} style={{
          position: "absolute", left: node.x - w / 2, top: node.y - h / 2 - canvasTop, width: w, height: h, boxSizing: "border-box",
          transform: `scale(${s})`, opacity: kf(f, [node.at, node.at + 8], [0, 1]) * (node.id === "cron" ? .55 : 1),
          borderRadius: 13, background: node.id === "agent" ? "linear-gradient(135deg,#1a1530,#121927)" : "#121927",
          border: `1.5px solid ${border}`,
          boxShadow: st === "running" || st === "retry" || st === "waiting" ? `0 0 0 4px ${border}2b, 0 0 28px ${border}66`
            : st === "error" ? "0 0 0 4px #f43f5e33, 0 0 28px #f43f5e88" : st === "done" ? "0 0 22px #4fd1a522" : "0 10px 26px #0008",
          display: "flex", alignItems: "center", gap: 9, padding: "0 10px",
        }}>
          <div style={{ width: node.id === "agent" ? 36 : 30, height: node.id === "agent" ? 36 : 30, flex: "none", borderRadius: 9, display: "grid", placeItems: "center", background: `${node.color}22`, color: node.color, fontSize: 14, fontWeight: 700 }}>{node.icon}</div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: 12.5, fontWeight: 650, ...ellipsis }}>{node.title}</div>
            <div style={{ fontSize: 10.5, marginTop: 3, color: st === "error" ? "#fda4af" : st === "waiting" || st === "retry" ? "#fcd34d" : "#8a94a8", ...ellipsis }}>{sub}</div>
          </div>
          {/* item counter */}
          {node.items && st !== "idle" && <div style={{ position: "absolute", left: -8, top: -9, minWidth: 18, height: 18, padding: "0 5px", borderRadius: 9, background: "#1a2233", border: "1px solid #2f3b57", fontSize: 10, fontWeight: 700, color: "#c5cde0", display: "grid", placeItems: "center" }}>{node.items}</div>}
          {/* status badge */}
          {st === "done" && <div style={{ position: "absolute", top: -9, right: -9, width: 20, height: 20, borderRadius: 99, background: "#4fd1a5", color: "#04110c", display: "grid", placeItems: "center", fontSize: 12, fontWeight: 800 }}>✓</div>}
          {st === "error" && <div style={{ position: "absolute", top: -9, right: -9, width: 20, height: 20, borderRadius: 99, background: "#f43f5e", color: "#fff", display: "grid", placeItems: "center", fontSize: 12, fontWeight: 800 }}>!</div>}
          {(st === "running" || st === "retry") && <div style={{ position: "absolute", top: -9, right: -9, width: 20, height: 20, borderRadius: 99, border: `3px solid ${border}`, borderTopColor: "transparent", transform: `rotate(${f * 18}deg)` }} />}
          {st === "waiting" && <div style={{ position: "absolute", top: -9, right: -9, width: 20, height: 20, borderRadius: 99, background: "#ff9f5a", color: "#1a0d02", display: "grid", placeItems: "center", fontSize: 11, fontWeight: 800 }}>⏸</div>}
        </div>;
      })}

      {/* approval popover with cursor */}
      {f >= 214 && f < 270 && (() => {
        const o = kf(f, [214, 222, 262, 270], [0, 1, 1, 0]);
        const clicked = f >= APPROVE;
        const cx = kf(f, [226, 246], [1024, 907], Easing.inOut(Easing.cubic)), cy = kf(f, [226, 246], [590, 552], Easing.inOut(Easing.cubic));
        return <>
          <div style={{ position: "absolute", left: 836, top: 488 - canvasTop, width: 186, padding: "10px 12px", borderRadius: 12, background: "#141b2a", border: "1px solid #ff9f5a66", boxShadow: "0 18px 40px #000a", opacity: o, transform: `translateY(${(1 - o) * 8}px)` }}>
            <div style={{ fontSize: 11.5, fontWeight: 650, ...ellipsis }}>Refund over $500</div>
            <div style={{ fontSize: 10.5, color: "#8a94a8", marginTop: 2, ...ellipsis }}>Order #A-3391 · Maya K.</div>
            <div style={{ display: "flex", gap: 6, marginTop: 9 }}>
              <span style={{ flex: 1, textAlign: "center", fontSize: 11, fontWeight: 650, padding: "5px 0", borderRadius: 7, background: clicked ? "#4fd1a5" : "#22c55e33", color: clicked ? "#04110c" : "#86efac" }}>{clicked ? "Approved ✓" : "Approve"}</span>
              <span style={{ flex: 1, textAlign: "center", fontSize: 11, fontWeight: 600, padding: "5px 0", borderRadius: 7, background: "#1a2233", color: "#8a94a8" }}>Reject</span>
            </div>
          </div>
          {/* cursor */}
          <svg width={18} height={22} viewBox="0 0 18 22" style={{ position: "absolute", left: cx, top: cy - canvasTop, opacity: kf(f, [222, 228, 258, 266], [0, 1, 1, 0]), transform: `scale(${f >= APPROVE && f < APPROVE + 4 ? .85 : 1})` }}>
            <path d="M1 1 L1 17 L5.5 13 L8.5 20 L11 19 L8 12 L14 12 Z" fill="#fff" stroke="#0a0e16" strokeWidth={1.2} />
          </svg>
          {f >= APPROVE && f < APPROVE + 12 && <div style={{ position: "absolute", left: cx - 14 + 2, top: cy - canvasTop - 14 + 2, width: 28, height: 28, borderRadius: 99, border: "2px solid #4fd1a5", opacity: kf(f, [APPROVE, APPROVE + 12], [1, 0]), transform: `scale(${kf(f, [APPROVE, APPROVE + 12], [.4, 1.6])})` }} />}
        </>;
      })()}

      {/* error toast on the failing branch */}
      {f >= FAIL[0] && f < FAIL[1] + 6 && <div style={{ position: "absolute", left: 839, top: 250 - 29 - 24 - canvasTop, width: 150, height: 18, borderRadius: 6, background: "#3b0d17", border: "1px solid #f43f5e88", color: "#fda4af", fontSize: 10, fontWeight: 600, display: "grid", placeItems: "center", opacity: kf(f, [FAIL[0], FAIL[0] + 4, FAIL[1], FAIL[1] + 6], [0, 1, 1, 0]), ...ellipsis }}>HTTP 429 · retrying in 2s</div>}

      {/* success toast */}
      {f >= 310 && <div style={{ position: "absolute", left: "50%", top: 16, transform: `translate(-50%, ${kf(f, [310, 322], [-16, 0])}px)`, opacity: kf(f, [310, 320], [0, 1]), display: "flex", alignItems: "center", gap: 10, padding: "9px 16px", borderRadius: 11, background: "#0f2a22", border: "1px solid #4fd1a566", boxShadow: "0 12px 30px #0009", fontSize: 12.5, whiteSpace: "nowrap" }}>
        <span style={{ width: 18, height: 18, borderRadius: 99, background: "#4fd1a5", color: "#04110c", display: "grid", placeItems: "center", fontSize: 11, fontWeight: 800 }}>✓</span>
        <b style={{ fontWeight: 650 }}>Execution #8121 succeeded</b><span style={{ color: "#9fe8c9" }}>4 items · 1 retry · 1 approval · 3.82 s</span>
      </div>}

      {/* zoom controls */}
      <div style={{ position: "absolute", left: 18, bottom: 14, display: "flex", gap: 4 }}>
        {["−", "100%", "+", "⤢"].map(t => <span key={t} style={{ minWidth: 26, height: 26, padding: "0 6px", borderRadius: 7, background: "#121927", border: "1px solid #1f2840", color: "#8a94a8", fontSize: 11.5, display: "grid", placeItems: "center" }}>{t}</span>)}
      </div>
    </div>

    {/* ── execution timeline ── */}
    <div style={{ position: "absolute", left: 16, right: 16, bottom: 14, top: canvasBottom + 6, borderRadius: 14, background: "#0d121c", border: "1px solid #1c2333", padding: "10px 16px", opacity: out, overflow: "hidden" }}>
      <div style={{ display: "grid", gridTemplateColumns: "14px 112px 1fr 56px", alignItems: "center", gap: 8, fontSize: 12, marginBottom: 6 }}>
        <span />
        <span style={{ display: "flex", gap: 8, whiteSpace: "nowrap" }}><b style={{ fontWeight: 650 }}>#8121</b><span style={{ color: done ? "#4fd1a5" : f >= 66 ? "#f5b84a" : "#8a94a8" }}>● {done ? "Succeeded" : f >= 66 ? "Running" : "Idle"}</span></span>
        <span style={{ display: "flex", justifyContent: "space-between", color: "#5d6880", fontSize: 10.5 }}>{["0 s", "0.5", "1.0", "1.5", "2.0", "2.5", "3.0", "3.5 s"].map(t => <span key={t}>{t}</span>)}</span>
        <span style={{ color: "#5d6880", fontSize: 10.5, textAlign: "right" }}>time</span>
      </div>
      {FLOW_NODES.filter(n => n.run).map(node => {
        const [a, b] = node.run!;
        const st = flowState(node, f);
        const span = (v: number) => kf(v, [60, 320], [0, 100], Easing.linear);
        const grow = Math.min(f, b);
        const left = span(a), width = f < a ? 0 : span(grow) - span(a);
        const failW = node.id === "bug" && f >= FAIL[0] ? span(Math.min(f, FAIL[1])) - span(FAIL[0]) : 0;
        const waitW = node.id === "esc" ? span(Math.min(f, APPROVE)) - span(a) : 0;
        return <div key={node.id} style={{ display: "grid", gridTemplateColumns: "14px 112px 1fr 56px", alignItems: "center", gap: 8, height: 11.4, fontSize: 10 }}>
          <i style={{ width: 7, height: 7, borderRadius: 9, background: st === "idle" ? "#2a3550" : stateColor(st, node.color) }} />
          <span style={{ color: st === "idle" ? "#5d6880" : "#c5cde0", ...ellipsis }}>{node.title}</span>
          <span style={{ position: "relative", height: 6, borderRadius: 4, background: "#141b29" }}>
            <i style={{ position: "absolute", left: `${left}%`, width: `${width}%`, top: 0, bottom: 0, borderRadius: 4, background: node.color, opacity: .85 }} />
            {waitW > 0 && <i style={{ position: "absolute", left: `${left}%`, width: `${waitW}%`, top: 0, bottom: 0, borderRadius: 4, background: "repeating-linear-gradient(45deg,#ff9f5a,#ff9f5a 3px,#7a4a26 3px,#7a4a26 6px)" }} />}
            {failW > 0 && <i style={{ position: "absolute", left: `${span(FAIL[0])}%`, width: `${failW}%`, top: 0, bottom: 0, borderRadius: 4, background: "#f43f5e" }} />}
          </span>
          <span style={{ color: "#8a94a8", textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{st === "done" ? `${((b - a) * 14.7).toFixed(0)} ms` : st === "idle" ? "—" : "…"}</span>
        </div>;
      })}
    </div>
  </AbsoluteFill>;
}

/* ───────────────────────── designed UI: CRM / ERP ───────────────────────── */

const count = (f: number, start: number, end: number, value: number) => Math.round(kf(f, [start, end], [0, value], Easing.out(Easing.cubic)));

function Card({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div style={{ borderRadius: 14, background: "#111827", border: "1px solid #1e293b", padding: 16, ...style }}>{children}</div>;
}

const DEALS: Record<string, [string, string, string][]> = {
  Lead: [["Helix Labs", "$8,200", "#60a5fa"], ["Orbit Foods", "$3,900", "#a78bfa"], ["Vela Retail", "$5,600", "#60a5fa"]],
  Qualified: [["Kite Logistics", "$14,500", "#34d399"], ["Nova Clinic", "$9,800", "#a78bfa"]],
  Proposal: [["Northwind Co.", "$12,400", "#f59e0b"], ["Atlas Steel", "$22,000", "#60a5fa"]],
  Won: [["Lumen Hotels", "$18,300", "#34d399"]],
};

function CrmUI() {
  const f = useCurrentFrame();
  const revenue = [32, 38, 35, 44, 41, 52, 49, 58, 63, 61, 72, 79];
  const draw = kf(f, [20, 90], [0, 1]);
  const chartW = 520, chartH = 150;
  const pts = revenue.map((v, i) => [i / (revenue.length - 1) * chartW, chartH - (v - 25) / 60 * chartH]);
  const line = "M" + pts.map(p => p.join(",")).join(" L");
  const moving = kf(f, [150, 185], [0, 1], Easing.inOut(Easing.cubic));
  const flash = kf(f, [185, 195, 240], [0, 1, 0]);
  const out = kf(f, [282, 300], [1, 0]);
  const nav = ["Dashboard", "Pipeline", "Contacts", "Inventory", "Orders", "Invoices", "Reports"];
  return <AbsoluteFill style={{ background: "#0a0f1a", fontFamily: font, color: "#e5e9f2", display: "flex", flexDirection: "row", opacity: out }}>
    <div style={{ width: 196, flex: "none", borderRight: "1px solid #1a2233", padding: "20px 14px", background: "#0c1220" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 9, fontWeight: 750, fontSize: 16, marginBottom: 26 }}>
        <span style={{ width: 26, height: 26, borderRadius: 8, background: "linear-gradient(135deg,#34d399,#3b82f6)" }} />Northwind
      </div>
      {nav.map((item, i) => <div key={item} style={{ fontSize: 13.5, padding: "9px 12px", borderRadius: 8, marginBottom: 3, background: i === 0 ? "#162036" : "transparent", color: i === 0 ? "#fff" : "#8592a8" }}>{item}</div>)}
      <div style={{ marginTop: 22, fontSize: 11, color: "#5d6880", letterSpacing: ".1em" }}>ERP</div>
      {["Warehouses", "Purchasing", "Payroll"].map(item => <div key={item} style={{ fontSize: 13.5, padding: "9px 12px", color: "#8592a8" }}>{item}</div>)}
    </div>
    <div style={{ flex: 1, padding: "20px 24px", display: "grid", gridTemplateRows: "auto auto auto 1fr", gap: 14 }}>
      <div style={{ display: "flex", alignItems: "center" }}>
        <div><div style={{ fontSize: 20, fontWeight: 700 }}>Good morning, Sara</div><div style={{ fontSize: 13, color: "#8592a8", marginTop: 3 }}>Q4 · Sales & operations overview</div></div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
          {["This quarter", "Export"].map((t, i) => <span key={t} style={{ fontSize: 12.5, padding: "8px 12px", borderRadius: 8, border: "1px solid #1e293b", background: i ? "#3b82f6" : "transparent", color: "#fff" }}>{t}</span>)}
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
        {[
          ["Revenue", `$${count(f, 8, 70, 482)}k`, "▲ 12.4%", "#34d399"],
          ["Open deals", `${count(f, 8, 70, 64)}`, "▲ 8", "#34d399"],
          ["Win rate", `${count(f, 8, 70, 38)}%`, "▲ 3.1 pts", "#34d399"],
          ["Low stock", `${count(f, 8, 70, 3)} SKUs`, "needs reorder", "#f59e0b"],
        ].map(([label, value, delta, color], i) => <Card key={label} style={{ opacity: kf(f, [i * 4, i * 4 + 12], [0, 1]), transform: `translateY(${kf(f, [i * 4, i * 4 + 14], [12, 0])}px)` }}>
          <div style={{ fontSize: 12.5, color: "#8592a8" }}>{label}</div>
          <div style={{ fontSize: 26, fontWeight: 750, marginTop: 6, letterSpacing: "-.02em" }}>{value}</div>
          <div style={{ fontSize: 12, color, marginTop: 4 }}>{delta}</div>
        </Card>)}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.25fr 1fr", gap: 12, minHeight: 0 }}>
        <div style={{ display: "grid", gridTemplateRows: "auto 1fr", gap: 12, minHeight: 0 }}>
          <Card>
            <div style={{ display: "flex", fontSize: 13.5, fontWeight: 650 }}>Revenue <span style={{ marginLeft: "auto", color: "#8592a8", fontWeight: 400, fontSize: 12 }}>Jan – Dec</span></div>
            <svg width={chartW} height={chartH + 10} style={{ marginTop: 12, overflow: "visible" }}>
              <defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#3b82f6" stopOpacity=".45" /><stop offset="1" stopColor="#3b82f6" stopOpacity="0" /></linearGradient>
                <clipPath id="reveal"><rect width={chartW * draw} height={chartH + 20} y={-10} /></clipPath></defs>
              {[0, 1, 2, 3].map(i => <line key={i} x1={0} x2={chartW} y1={i * chartH / 3} y2={i * chartH / 3} stroke="#1e293b" />)}
              <g clipPath="url(#reveal)">
                <path d={`${line} L${chartW},${chartH} L0,${chartH} Z`} fill="url(#area)" />
                <path d={line} fill="none" stroke="#60a5fa" strokeWidth={2.5} />
              </g>
              {draw > .99 && <circle cx={pts.at(-1)![0]} cy={pts.at(-1)![1]} r={5} fill="#fff" stroke="#3b82f6" strokeWidth={3} />}
            </svg>
          </Card>
          <Card style={{ padding: "12px 16px" }}>
            <div style={{ fontSize: 13.5, fontWeight: 650, marginBottom: 8 }}>Inventory · ERP</div>
            {[["Steel brackets", 82, "#34d399"], ["Packaging film", 46, "#60a5fa"], ["Control boards", 14, "#f59e0b"]].map(([name, level, color], i) => <div key={name as string} style={{ display: "grid", gridTemplateColumns: "140px 1fr 44px", alignItems: "center", gap: 12, fontSize: 12.5, padding: "5px 0" }}>
              <span style={{ color: "#c3cad8" }}>{name}</span>
              <span style={{ height: 7, borderRadius: 9, background: "#1e293b", overflow: "hidden" }}><i style={{ display: "block", height: "100%", width: `${kf(f, [30 + i * 8, 90 + i * 8], [0, level as number])}%`, background: color as string, borderRadius: 9 }} /></span>
              <span style={{ color: "#8592a8", textAlign: "right" }}>{Math.round(kf(f, [30 + i * 8, 90 + i * 8], [0, level as number]))}%</span>
            </div>)}
          </Card>
        </div>
        <Card style={{ padding: 14, display: "flex", flexDirection: "column", minHeight: 0 }}>
          <div style={{ display: "flex", fontSize: 13.5, fontWeight: 650, marginBottom: 10 }}>Pipeline <span style={{ marginLeft: "auto", color: "#8592a8", fontWeight: 400, fontSize: 12 }}>$94.7k open</span></div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, flex: 1, position: "relative" }}>
            {Object.entries(DEALS).map(([stage, deals], col) => <div key={stage} style={{ background: "#0d1424", borderRadius: 10, padding: 7 }}>
              <div style={{ fontSize: 11, color: "#8592a8", marginBottom: 7, display: "flex" }}>{stage}<span style={{ marginLeft: "auto" }}>{deals.length + (stage === "Won" && moving > .5 ? 1 : 0) - (stage === "Proposal" && moving > .5 ? 1 : 0)}</span></div>
              {stage === "Won" && <div style={{ height: 58 * moving, transition: "none" }} />}
              {deals.map(([name, value, color], i) => {
                const hidden = stage === "Proposal" && i === 0;
                return <div key={name} style={{ background: "#141d31", border: "1px solid #1f2a40", borderRadius: 8, padding: "7px 8px", marginBottom: 6, fontSize: 11, opacity: hidden ? 0 : kf(f, [40 + col * 6 + i * 4, 52 + col * 6 + i * 4], [0, 1]) }}>
                  <div style={{ fontWeight: 600, color: "#e5e9f2", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{name}</div>
                  <div style={{ display: "flex", alignItems: "center", marginTop: 4, color: "#8592a8" }}>{value}<i style={{ marginLeft: "auto", width: 8, height: 8, borderRadius: 9, background: color }} /></div>
                </div>;
              })}
            </div>)}
            {/* the deal moving from Proposal to Won */}
            <div style={{
              position: "absolute", top: 25, width: "calc(25% - 20px)", left: `calc(${50 + 25 * moving}% + ${7 + 2 * moving}px)`,
              background: "#141d31", border: `1px solid ${flash > .05 ? "#34d399" : "#1f2a40"}`, borderRadius: 8, padding: "7px 8px", fontSize: 11,
              boxShadow: `0 ${10 * Math.sin(Math.PI * moving)}px 30px #000a, 0 0 ${30 * flash}px #34d39988`,
              transform: `rotate(${Math.sin(Math.PI * moving) * 4}deg) scale(${1 + Math.sin(Math.PI * moving) * .06})`,
              opacity: kf(f, [40 + 12 * 1, 52 + 12], [0, 1]),
            }}>
              <div style={{ fontWeight: 600, whiteSpace: "nowrap" }}>Northwind Co.</div>
              <div style={{ display: "flex", alignItems: "center", marginTop: 4, color: flash > .05 ? "#34d399" : "#8592a8" }}>{flash > .05 ? "Won · $12,400" : "$12,400"}<i style={{ marginLeft: "auto", width: 8, height: 8, borderRadius: 9, background: moving > .5 ? "#34d399" : "#f59e0b" }} /></div>
            </div>
          </div>
        </Card>
      </div>
      <Card style={{ padding: "12px 16px" }}>
        <div style={{ display: "flex", fontSize: 13.5, fontWeight: 650, marginBottom: 6 }}>Recent orders · ERP <span style={{ marginLeft: "auto", color: "#8592a8", fontWeight: 400, fontSize: 12 }}>Synced with warehouse · live</span></div>
        {[
          ["SO-10482", "Kite Logistics", "240 × Steel brackets", "$6,960", "Shipped", "#34d399"],
          ["SO-10481", "Lumen Hotels", "80 × Control boards", "$11,200", "Picking", "#60a5fa"],
          ["SO-10480", "Orbit Foods", "1,200 m Packaging film", "$2,340", "Awaiting stock", "#f59e0b"],
          ["SO-10479", "Atlas Steel", "500 × Steel brackets", "$14,500", "Invoiced", "#a78bfa"],
        ].map(([id, client, item, total, status, color], i) => <div key={id} style={{
          display: "grid", gridTemplateColumns: "90px 1.1fr 1.4fr 80px 120px", alignItems: "center", gap: 12, fontSize: 12.5, padding: "7px 0",
          borderTop: "1px solid #1a2233", opacity: kf(f, [60 + i * 8, 72 + i * 8], [0, 1]), transform: `translateX(${kf(f, [60 + i * 8, 74 + i * 8], [-14, 0])}px)`,
        }}>
          <span style={{ color: "#8592a8", fontVariantNumeric: "tabular-nums" }}>{id}</span>
          <span style={{ fontWeight: 600 }}>{client}</span>
          <span style={{ color: "#a9b3c6" }}>{item}</span>
          <span style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{total}</span>
          <span style={{ justifySelf: "end", fontSize: 11, padding: "3px 9px", borderRadius: 99, background: `${color}22`, color }}>{status}</span>
        </div>)}
      </Card>
    </div>
  </AbsoluteFill>;
}

/* ───────────────────────── compositions ───────────────────────── */

export const compositions = [
  ...videoLoops.map(loop => ({ id: loop.id, width: loop.width, height: loop.height, duration: videoDuration(loop), component: () => <FootageLoop id={loop.id} /> })),
  { id: "alidade", width: 1280, height: 640, duration: ALIDADE.length * SLIDE, component: AlidadeReel },
  { id: "rhythm", width: 720, height: 1558, duration: RHYTHM.length * (HOLD_RHYTHM + SWIPE), component: RhythmReel },
  { id: "identity", width: 1280, height: 720, duration: BRAND_DURATION, component: BrandReel },
  { id: "automation", width: 1280, height: 800, duration: 420, component: FlowUI },
  { id: "systems", width: 1280, height: 800, duration: 300, component: CrmUI },
];

function Root() {
  return <>{compositions.map(c => <Composition key={c.id} id={`work-${c.id}`} component={c.component} width={c.width} height={c.height} fps={fps} durationInFrames={c.duration} />)}</>;
}

registerRoot(Root);
