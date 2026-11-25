/**
 * Sample brand identity film for the "Brand & Motion" service.
 * Letters → mark → system → a printed catalogue that turns its pages → applications.
 * Ember Coffee Roasters is a fictional client designed by KERN for this reel.
 */
import "@fontsource-variable/archivo";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import type { CSSProperties, ReactNode } from "react";

export const BRAND_DURATION = 600;
const C = { ember: "#E8562A", deep: "#B8401D", cream: "#F4EBDD", paper: "#FBF5EC", espresso: "#241813", roast: "#6B3F2A", sage: "#A3B18A", ink: "#3a2a22" };
const display = "'Archivo Variable', Archivo, sans-serif";
const body = "'Inter Variable', Inter, sans-serif";
const ease = Easing.bezier(.45, 0, .2, 1);
const k = (f: number, at: number[], v: number[], e = ease) => interpolate(f, at, v, { easing: e, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

/* ───────── the mark: an "E" reduced to three rounded bars inside a disc ───────── */
type Bar = { x: number; y: number; w: number };
const FINAL_BARS: Bar[] = [{ x: -48, y: -46, w: 96 }, { x: -62, y: -13, w: 120 }, { x: -48, y: 20, w: 84 }];
const BAR_H = 26;

function Mark({ size, disc = C.ember, bars = C.cream }: { size: number; disc?: string; bars?: string }) {
  return <svg width={size} height={size} viewBox="-100 -100 200 200">
    <circle r={96} fill={disc} />
    {FINAL_BARS.map((b, i) => <rect key={i} x={b.x} y={b.y} width={b.w} height={BAR_H} rx={BAR_H / 2} fill={bars} />)}
  </svg>;
}

function Wordmark({ color = C.espresso, size = 64, reveal = 1, align = "center" }: { color?: string; size?: number; reveal?: number; align?: "center" | "flex-start" }) {
  return <div style={{ display: "flex", justifyContent: align, gap: size * .02, font: `800 ${size}px/1 ${display}`, letterSpacing: ".16em", color }}>
    {"EMBER".split("").map((ch, i) => <span key={i} style={{ opacity: k(reveal, [i * .12, i * .12 + .4], [0, 1]), transform: `translateY(${k(reveal, [i * .12, i * .12 + .5], [size * .4, 0])}px)` }}>{ch}</span>)}
  </div>;
}

function Label({ n, text, dark = false }: { n: string; text: string; dark?: boolean }) {
  return <div style={{ position: "absolute", left: 48, top: 40, display: "flex", gap: 14, alignItems: "center", font: `600 15px ${body}`, letterSpacing: ".14em", color: dark ? "#f4ebdd99" : "#6b3f2a99", textTransform: "uppercase", zIndex: 50 }}>
    <span style={{ color: dark ? C.cream : C.espresso }}>{n}</span><i style={{ width: 36, height: 1.5, background: "currentColor" }} />{text}
  </div>;
}

function Scene({ from, to, children, bg }: { from: number; to: number; children: ReactNode; bg: string }) {
  const f = useCurrentFrame();
  if (f < from - 14 || f > to + 14) return null;
  return <AbsoluteFill style={{ background: bg, opacity: k(f, [from - 14, from, to, to + 14], [0, 1, 1, 0]) }}>{children}</AbsoluteFill>;
}

/* ───────── 1 · from letters to a mark ───────── */
const CX = 640, CY = 340, U = 1.6; // mark centre on screen and px per mark unit

function Note({ x, y, text, show, side = "right" }: { x: number; y: number; text: string; show: number; side?: "left" | "right" }) {
  return <div style={{ position: "absolute", left: side === "right" ? x : undefined, right: side === "left" ? 1280 - x : undefined, top: y - 11, display: "flex", alignItems: "center", gap: 10, flexDirection: side === "right" ? "row" : "row-reverse", opacity: show, transform: `translateX(${(1 - show) * (side === "right" ? -12 : 12)}px)` }}>
    <i style={{ width: 54, height: 1.5, background: C.ember }} /><i style={{ width: 7, height: 7, borderRadius: 9, background: C.ember, margin: side === "right" ? "0 0 0 -10px" : "0 -10px 0 0" }} />
    <span style={{ font: `600 14px ${body}`, color: C.roast, whiteSpace: "nowrap", letterSpacing: ".02em" }}>{text}</span>
  </div>;
}

function Letters() {
  const f = useCurrentFrame();
  // typing "EMBER"
  const typed = Math.floor(k(f, [4, 30], [0, 5], Easing.linear));
  const word = "EMBER";
  const isolate = k(f, [38, 60], [0, 1]);
  const swap = k(f, [56, 66], [0, 1]); // text E → constructed E
  const outline = k(f, [66, 76], [0, 1]) * (1 - k(f, [128, 140], [0, 1]));
  const stem = k(f, [84, 104], [0, 1]); // remove the stem
  const round = k(f, [96, 114], [0, 1]); // round the terminals
  const rhythm = k(f, [104, 126], [0, 1]); // new arm lengths
  const disc = k(f, [128, 148], [0, 1]);
  const lockup = k(f, [156, 180], [0, 1]);
  const START: Bar[] = [{ x: -54, y: -62, w: 104 }, { x: -54, y: -13, w: 88 }, { x: -54, y: 36, w: 104 }];
  const bars = START.map((s, i) => ({ x: s.x + (FINAL_BARS[i].x - s.x) * rhythm, y: s.y + (FINAL_BARS[i].y - s.y) * rhythm, w: s.w + (FINAL_BARS[i].w - s.w) * rhythm }));
  const shift = -270 * lockup; // mark slides left for the lockup
  const px = (v: number) => v * U;
  const barColor = disc > .5 ? C.cream : C.espresso;
  return <>
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${C.roast}12 1px, transparent 1px), linear-gradient(90deg, ${C.roast}12 1px, transparent 1px)`, backgroundSize: "32px 32px", opacity: .4 + outline * .6 }} />
    {/* typed word */}
    <div style={{ position: "absolute", left: 0, right: 0, top: CY - 80, display: "flex", justifyContent: "center", font: `800 150px/1 ${display}`, color: C.espresso, letterSpacing: "-.01em", opacity: 1 - swap }}>
      {word.split("").map((ch, i) => i < typed && <span key={i} style={{
        display: "inline-block",
        opacity: i === 0 ? 1 : 1 - isolate,
        transform: i === 0 ? `translate(${isolate * 205}px, 0) scale(${1 + isolate * .55})` : `translateY(${isolate * (60 + i * 25)}px) rotate(${isolate * (i % 2 ? 8 : -6)}deg)`,
        transformOrigin: "50% 60%",
      }}>{ch}</span>)}
      {typed < 5 && <span style={{ width: 6, height: 140, marginLeft: 6, background: C.ember, opacity: Math.floor(f / 8) % 2 }} />}
    </div>
    {/* construction guides */}
    <svg width={1280} height={720} style={{ position: "absolute", opacity: outline }}>
      <g transform={`translate(${CX} ${CY})`} stroke={C.roast} strokeOpacity={.5} fill="none" strokeWidth={1.2}>
        <line x1={-320} x2={320} y1={px(-62)} y2={px(-62)} strokeDasharray="5 6" />
        <line x1={-320} x2={320} y1={px(62)} y2={px(62)} strokeDasharray="5 6" />
        <line x1={-320} x2={320} y1={0} y2={0} strokeDasharray="2 6" />
        <line y1={-250} y2={250} x1={px(-54)} x2={px(-54)} strokeDasharray="5 6" />
        <circle r={px(96)} strokeDasharray="3 7" opacity={rhythm} />
      </g>
      <text x={CX + px(62) + 340 - 300} y={CY + px(-62) - 10} fill={C.roast} fontSize={13} fontFamily={body} fontWeight={600}>cap height</text>
      <text x={CX + px(62) + 340 - 300} y={CY + px(62) - 10} fill={C.roast} fontSize={13} fontFamily={body} fontWeight={600}>baseline</text>
    </svg>
    {/* the constructed E */}
    <div style={{ position: "absolute", left: CX + shift, top: CY, opacity: swap }}>
      <div style={{ position: "absolute", left: -px(96), top: -px(96), width: px(192), height: px(192), borderRadius: "50%", background: C.ember, transform: `scale(${disc})`, boxShadow: `0 30px 60px ${C.ember}55` }} />
      {/* stem */}
      <div style={{ position: "absolute", left: px(-54), top: px(-62) + px(124) * stem / 2, width: px(26), height: px(124) * (1 - stem), background: outline > .5 ? "transparent" : C.espresso, border: outline > .05 ? `2px solid ${stem > .05 ? C.ember : C.espresso}` : "none", opacity: 1 - stem * .9, boxSizing: "border-box" }} />
      {bars.map((b, i) => <div key={i} style={{
        position: "absolute", left: px(b.x), top: px(b.y), width: px(b.w), height: px(BAR_H), borderRadius: px(BAR_H / 2) * round, boxSizing: "border-box",
        background: outline > .5 ? "transparent" : barColor, border: outline > .05 ? `2px solid ${disc > 0 ? C.cream : C.espresso}` : "none",
        transition: "none",
      }} />)}
    </div>
    <Note x={CX + px(70)} y={CY + px(-62) + 14} text="1 · Take the E" show={k(f, [64, 74], [0, 1]) * (1 - k(f, [84, 90], [0, 1]))} />
    <Note x={CX + px(-70)} y={CY} side="left" text="2 · Remove the stem" show={k(f, [84, 92], [0, 1]) * (1 - k(f, [126, 134], [0, 1]))} />
    <Note x={CX + px(80)} y={CY + px(-46) + 20} text="3 · Round the terminals" show={k(f, [96, 104], [0, 1]) * (1 - k(f, [126, 134], [0, 1]))} />
    <Note x={CX + px(80)} y={CY + px(20) + 20} text="4 · Rhythm 4 : 5 : 3.5" show={k(f, [106, 114], [0, 1]) * (1 - k(f, [126, 134], [0, 1]))} />
    <Note x={CX + px(110)} y={CY} text="5 · Heat, steam, roast levels" show={k(f, [134, 142], [0, 1]) * (1 - k(f, [154, 160], [0, 1]))} />
    {/* lockup */}
    <div style={{ position: "absolute", left: CX - 50, top: CY - 62, opacity: lockup, transform: `translateX(${(1 - lockup) * 40}px)` }}>
      <Wordmark size={92} reveal={k(f, [158, 182], [0, 1], Easing.linear)} align="flex-start" />
      <div style={{ font: `600 17px ${body}`, letterSpacing: ".46em", color: C.roast, marginTop: 18 }}>COFFEE ROASTERS</div>
    </div>
    <Label n="01" text={f < 150 ? "From letters to a mark" : "Lockup"} />
  </>;
}

/* ───────── 2 · system ───────── */
const PALETTE = [["Ember", C.ember, "#E8562A"], ["Espresso", C.espresso, "#241813"], ["Roast", C.roast, "#6B3F2A"], ["Crema", C.cream, "#F4EBDD"], ["Sage", C.sage, "#A3B18A"]] as const;
function System() {
  const f = useCurrentFrame() - 196;
  const card = (d: number): CSSProperties => ({ opacity: k(f, [d, d + 14], [0, 1]), transform: `translateY(${k(f, [d, d + 18], [30, 0])}px)` });
  return <>
    <div style={{ position: "absolute", left: 48, top: 92, display: "flex", alignItems: "center", gap: 14, ...card(0) }}>
      <Mark size={52} /><span style={{ font: `800 26px ${display}`, letterSpacing: ".16em", color: C.espresso }}>EMBER</span>
      <span style={{ marginLeft: 12, font: `500 14px ${body}`, color: C.roast }}>Brand guidelines · v1.0</span>
    </div>
    <div style={{ position: "absolute", left: 48, right: 48, top: 170, display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12 }}>
      {PALETTE.map(([name, color, hex], i) => <div key={name} style={{ height: 200, borderRadius: 18, background: color, border: name === "Crema" ? `1px solid ${C.roast}33` : "none", padding: 18, display: "flex", flexDirection: "column", justifyContent: "flex-end", color: ["Crema", "Sage"].includes(name) ? C.espresso : C.cream, ...card(6 + i * 5) }}>
        <b style={{ font: `700 20px ${display}` }}>{name}</b><span style={{ font: `500 13px ${body}`, opacity: .8, marginTop: 4 }}>{hex}</span>
      </div>)}
    </div>
    <div style={{ position: "absolute", left: 48, top: 390, width: 760, height: 270, borderRadius: 18, background: "#fff8ee", border: `1px solid ${C.roast}22`, padding: "22px 28px", display: "flex", gap: 34, ...card(30) }}>
      <div style={{ font: `800 170px/1 ${display}`, color: C.espresso, letterSpacing: "-.04em" }}>Aa</div>
      <div style={{ minWidth: 0, flex: 1, paddingTop: 10 }}>
        <div style={{ font: `600 13px ${body}`, letterSpacing: ".14em", color: C.roast }}>DISPLAY · ARCHIVO 800</div>
        <div style={{ font: `800 34px/1.1 ${display}`, color: C.espresso, marginTop: 10 }}>Roasted slow.<br />Served warm.</div>
        <div style={{ font: `600 13px ${body}`, letterSpacing: ".14em", color: C.roast, marginTop: 22 }}>TEXT · INTER 400</div>
        <div style={{ font: `400 16px/1.5 ${body}`, color: C.ink, marginTop: 8 }}>Small-batch beans from three origins, roasted every Monday.</div>
      </div>
    </div>
    <div style={{ position: "absolute", left: 828, right: 48, top: 390, height: 270, borderRadius: 18, background: C.espresso, display: "grid", placeItems: "center", ...card(40) }}>
      <div style={{ display: "flex", gap: 22, alignItems: "center" }}>
        <Mark size={92} />
        <Mark size={92} disc={C.cream} bars={C.espresso} />
        <Mark size={92} disc={C.sage} bars={C.espresso} />
      </div>
      <div style={{ position: "absolute", left: 24, top: 20, font: `600 13px ${body}`, letterSpacing: ".14em", color: "#f4ebdd99" }}>MARK VARIANTS</div>
    </div>
    <Label n="02" text="Brand system" />
  </>;
}

/* ───────── 3 · catalogue ───────── */
const PW = 330, PH = 430; // page size

function Bag({ w, color, label, origin, dark = false }: { w: number; color: string; label: string; origin: string; dark?: boolean }) {
  const h = w * 1.32;
  return <div style={{ position: "relative", width: w, height: h, filter: "drop-shadow(0 16px 22px #0005)" }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: `${w * .06}px ${w * .06}px ${w * .1}px ${w * .1}px`, background: `linear-gradient(90deg, ${color} 0%, ${color} 70%, #0000002a 100%), ${color}` }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: h * .1, background: "#00000026", clipPath: "polygon(0 0,100% 0,100% 70%,92% 100%,84% 70%,76% 100%,68% 70%,60% 100%,52% 70%,44% 100%,36% 70%,28% 100%,20% 70%,12% 100%,4% 70%,0 100%)" }} />
    <div style={{ position: "absolute", left: w * .12, right: w * .12, top: h * .24, bottom: h * .14, borderRadius: w * .04, background: dark ? C.espresso : C.paper, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: w * .08 }}>
      <Mark size={w * .3} disc={dark ? C.ember : color} bars={dark ? C.cream : C.paper} />
      <div style={{ font: `800 ${w * .1}px/1 ${display}`, letterSpacing: ".14em", color: dark ? C.cream : C.espresso, marginTop: w * .06 }}>EMBER</div>
      <div style={{ font: `700 ${w * .085}px/1.1 ${display}`, color: dark ? C.cream : C.espresso, marginTop: w * .07, textAlign: "center" }}>{label}</div>
      <div style={{ font: `600 ${w * .055}px ${body}`, letterSpacing: ".14em", color: dark ? "#f4ebddaa" : C.roast, marginTop: w * .03 }}>{origin}</div>
    </div>
  </div>;
}

function Page({ children, bg = C.paper, style }: { children?: ReactNode; bg?: string; style?: CSSProperties }) {
  return <div style={{ position: "absolute", inset: 0, background: bg, overflow: "hidden", ...style }}>{children}</div>;
}
const kicker: CSSProperties = { font: `700 10.5px ${body}`, letterSpacing: ".22em", color: C.roast };

const Cover = () => <Page bg={C.espresso} style={{ padding: 34, display: "flex", flexDirection: "column" }}>
  <div style={{ position: "absolute", right: -110, top: -110 }}><Mark size={260} /></div>
  <Wordmark color={C.cream} size={22} align="flex-start" />
  <div style={{ marginTop: "auto", position: "relative" }}>
    <div style={{ ...kicker, color: "#f4ebdd99" }}>VOL. 03 · AUTUMN 2026</div>
    <div style={{ font: `800 50px/0.95 ${display}`, color: C.cream, marginTop: 10, letterSpacing: "-.02em" }}>The<br />Roast<br />Book</div>
  </div>
</Page>;
const IntroLeft = () => <Page style={{ padding: 34 }}>
  <div style={kicker}>01 · OUR STORY</div>
  <div style={{ font: `800 44px/0.98 ${display}`, color: C.espresso, marginTop: 16, letterSpacing: "-.02em" }}>Slow<br />roasted.<br /><span style={{ color: C.ember }}>Since 2026.</span></div>
  <div style={{ font: `400 13px/1.6 ${body}`, color: C.ink, marginTop: 22 }}>Every Monday we roast small batches from three farms we know by name — so the bag you open this week was green last Friday.</div>
  <div style={{ position: "absolute", left: 34, right: 34, bottom: 30, display: "flex", justifyContent: "space-between", borderTop: `1px solid ${C.roast}33`, paddingTop: 14 }}>
    {[["3", "origins"], ["48 h", "roast to shelf"], ["92", "cup score"]].map(([v, l]) => <div key={l}><div style={{ font: `800 24px ${display}`, color: C.espresso }}>{v}</div><div style={{ font: `500 10.5px ${body}`, color: C.roast }}>{l}</div></div>)}
  </div>
</Page>;
const IntroRight = () => <Page bg={C.ember} style={{ display: "grid", placeItems: "center" }}>
  <div style={{ position: "absolute", inset: 0, background: `radial-gradient(60% 50% at 50% 55%, #ffffff30, transparent)` }} />
  <div style={{ position: "absolute", left: 24, top: 24, ...kicker, color: "#fff3e6" }}>FEATURED</div>
  <Bag w={176} color={C.espresso} label="Huila" origin="COLOMBIA · 250 G" dark />
  <div style={{ position: "absolute", left: 24, right: 24, bottom: 24, display: "flex", gap: 6, flexWrap: "wrap" }}>
    {["Red fruit", "Cocoa", "Caramel"].map(t => <span key={t} style={{ font: `600 11px ${body}`, padding: "5px 10px", borderRadius: 99, background: "#ffffff2e", color: "#fff" }}>{t}</span>)}
  </div>
</Page>;
const BEANS: [string, string, string, string][] = [["Huila", "Colombia", C.ember, "$18"], ["Sidama", "Ethiopia", C.sage, "$21"], ["Nyeri", "Kenya", C.roast, "$22"], ["Night shift", "Decaf blend", C.espresso, "$16"]];
const BeansLeft = () => <Page style={{ padding: 34 }}>
  <div style={kicker}>02 · THE BEANS</div>
  <div style={{ font: `800 40px/1 ${display}`, color: C.espresso, marginTop: 14, letterSpacing: "-.02em" }}>Four<br />roasts,<br />one fire.</div>
  <div style={{ marginTop: 26 }}>
    {[["Light", 1], ["Medium", 2], ["Dark", 3]].map(([n, lvl]) => <div key={n as string} style={{ display: "flex", alignItems: "center", gap: 12, padding: "9px 0", borderBottom: `1px solid ${C.roast}22` }}>
      <span style={{ width: 70, font: `600 13px ${body}`, color: C.ink }}>{n}</span>
      {[1, 2, 3].map(i => <i key={i} style={{ width: 34, height: 10, borderRadius: 9, background: i <= (lvl as number) ? C.ember : `${C.roast}22` }} />)}
    </div>)}
  </div>
</Page>;
const BeansRight = () => <Page bg="#f1e6d6" style={{ padding: 20, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
  {BEANS.map(([name, origin, color, price]) => <div key={name} style={{ borderRadius: 12, background: C.paper, padding: "12px 10px 10px", display: "flex", flexDirection: "column", alignItems: "center" }}>
    <Bag w={92} color={color} label={name} origin={origin.toUpperCase()} dark={color === C.espresso} />
    <div style={{ display: "flex", width: "100%", marginTop: 8, font: `700 12px ${display}`, color: C.espresso }}><span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{name}</span><span style={{ marginLeft: "auto", color: C.ember }}>{price}</span></div>
  </div>)}
</Page>;
const BrewLeft = () => <Page bg={C.espresso} style={{ padding: 34, color: C.cream }}>
  <div style={{ ...kicker, color: "#f4ebdd99" }}>03 · BREW GUIDE</div>
  <div style={{ font: `800 112px/0.9 ${display}`, color: C.ember, marginTop: 26, letterSpacing: "-.04em" }}>93°</div>
  <div style={{ font: `600 13px ${body}`, color: "#f4ebddaa", marginTop: 6 }}>water temperature, °C</div>
  <div style={{ font: `800 64px/1 ${display}`, marginTop: 34 }}>1 : 16</div>
  <div style={{ font: `600 13px ${body}`, color: "#f4ebddaa", marginTop: 6 }}>coffee to water</div>
</Page>;
const BrewRight = () => <Page style={{ padding: "34px 30px" }}>
  {[["Grind", "Medium-fine, like sea salt."], ["Bloom", "Pour 40 g, wait 30 seconds."], ["Pour", "Slow circles to 250 g."], ["Wait", "Drawdown by 2:45. Enjoy."]].map(([t, d], i) => <div key={t} style={{ display: "flex", gap: 14, padding: "14px 0", borderBottom: `1px solid ${C.roast}22` }}>
    <span style={{ width: 34, height: 34, flex: "none", borderRadius: 99, background: i === 1 ? C.ember : C.espresso, color: C.cream, display: "grid", placeItems: "center", font: `800 14px ${display}` }}>{i + 1}</span>
    <div><div style={{ font: `800 18px ${display}`, color: C.espresso }}>{t}</div><div style={{ font: `400 12.5px ${body}`, color: C.ink, marginTop: 3 }}>{d}</div></div>
  </div>)}
  <div style={{ position: "absolute", right: 24, bottom: 22, display: "flex", alignItems: "center", gap: 8, font: `600 11px ${body}`, color: C.roast }}><Mark size={22} />embercoffee.co</div>
</Page>;

// leaves: front = right page of spread i, back = left page of spread i + 1
const LEAVES = [{ front: Cover, back: IntroLeft, at: 300 }, { front: IntroRight, back: BeansLeft, at: 360 }, { front: BeansRight, back: BrewLeft, at: 420 }];
const FLIP = 30;

function Catalogue() {
  const f = useCurrentFrame();
  const intro = k(f, [282, 306], [0, 1]);
  const open = k(f, [300, 300 + FLIP], [0, 1]);
  return <>
    <AbsoluteFill style={{ background: `radial-gradient(70% 70% at 50% 45%, #3d2a21, ${C.espresso})` }} />
    <div style={{ position: "absolute", left: 640, top: 372, perspective: 2200, opacity: intro }}>
      <div style={{
        position: "relative", transformStyle: "preserve-3d",
        transform: `translateX(${-PW / 2 * (1 - open)}px) translateY(${(1 - intro) * 60}px) rotateX(${24 - open * 6}deg) rotateZ(${-3 + Math.sin(f / 60) * .6}deg) scale(${1.05 - open * .02})`,
      }}>
        {/* shadow */}
        <div style={{ position: "absolute", left: -PW * open - 10, top: -PH / 2 + 20, width: PW + PW * open + 20, height: PH, background: "#000", filter: "blur(28px)", opacity: .55, transform: "translateZ(-30px)" }} />
        {/* base right page (last spread) */}
        <div style={{ position: "absolute", left: 0, top: -PH / 2, width: PW, height: PH, transform: "translateZ(0px)" }}><BrewRight /></div>
        {LEAVES.map(({ front: Front, back: Back, at }, i) => {
          const angle = k(f, [at, at + FLIP], [0, -180], Easing.bezier(.5, 0, .3, 1));
          const flipped = angle < -90;
          const z = flipped ? 10 + i : 10 - i;
          const curl = Math.sin(-angle / 180 * Math.PI);
          return <div key={i} style={{ position: "absolute", left: 0, top: -PH / 2, width: PW, height: PH, transformOrigin: "0 50%", transformStyle: "preserve-3d", transform: `translateZ(${z * .6}px) rotateY(${angle}deg)`, zIndex: z }}>
            <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden" }}>
              <Front />
              <div style={{ position: "absolute", inset: 0, background: `linear-gradient(90deg, #0000004a, transparent 18%)` }} />
              <div style={{ position: "absolute", inset: 0, background: "#000", opacity: curl * .25 }} />
            </div>
            <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
              <Back />
              <div style={{ position: "absolute", inset: 0, background: `linear-gradient(270deg, #0000004a, transparent 18%)` }} />
              <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: curl * .12 }} />
            </div>
          </div>;
        })}
      </div>
    </div>
    <Label n="03" text="Print · The Roast Book" dark />
  </>;
}

/* ───────── 4 · applications ───────── */
function Applications() {
  const f = useCurrentFrame() - 498;
  const enter = (d: number, x = 0, y = 60, r = 0): CSSProperties => {
    const t = k(f, [d, d + 22], [0, 1], Easing.bezier(.2, .8, .2, 1));
    return { opacity: t, transform: `translate(${(1 - t) * x}px, ${(1 - t) * y + Math.sin((f + d * 7) / 22) * 3}px) rotate(${r}deg)` };
  };
  return <>
    <AbsoluteFill style={{ background: `radial-gradient(70% 70% at 50% 40%, #3a2820, ${C.espresso})` }} />
    {/* business cards */}
    <div style={{ position: "absolute", left: 80, top: 150, width: 260, height: 156, borderRadius: 10, background: C.ember, display: "grid", placeItems: "center", boxShadow: "0 24px 50px #0008", ...enter(0, -120, 0, -8) }}><Mark size={92} disc={C.cream} bars={C.ember} /></div>
    <div style={{ position: "absolute", left: 110, top: 300, width: 260, height: 156, borderRadius: 10, background: C.cream, padding: 18, boxShadow: "0 24px 50px #0008", ...enter(6, -120, 0, 5) }}>
      <div style={{ font: `700 17px ${display}`, color: C.espresso }}>Lena Moradi</div>
      <div style={{ font: `500 11px ${body}`, color: C.roast, marginTop: 3, letterSpacing: ".08em" }}>HEAD ROASTER</div>
      <div style={{ font: `400 11px/1.6 ${body}`, color: C.ink, marginTop: 22 }}>lena@embercoffee.co<br />+98 21 0000 0000</div>
      <div style={{ position: "absolute", right: 16, bottom: 14 }}><Mark size={34} /></div>
    </div>
    {/* bags + cup */}
    <div style={{ position: "absolute", left: 450, top: 210, ...enter(12, 0, 90) }}><Bag w={170} color={C.ember} label="Huila" origin="COLOMBIA · 250 G" /></div>
    <div style={{ position: "absolute", left: 640, top: 250, ...enter(18, 0, 90) }}><Bag w={140} color={C.sage} label="Sidama" origin="ETHIOPIA · 250 G" /></div>
    <div style={{ position: "absolute", left: 800, top: 360, width: 130, height: 170, ...enter(24, 0, 90) }}>
      <div style={{ position: "absolute", left: 4, right: 4, top: 0, height: 14, borderRadius: "50%", background: "#e9dcc8" }} />
      <div style={{ position: "absolute", left: 6, right: 6, top: 7, bottom: 0, clipPath: "polygon(0 0,100% 0,90% 100%,10% 100%)", background: `linear-gradient(90deg,#d9c9b0,${C.cream} 40%,#d9c9b0)` }} />
      <div style={{ position: "absolute", left: 13, right: 13, top: 56, height: 64, clipPath: "polygon(0 0,100% 0,96% 100%,4% 100%)", background: C.ember, display: "grid", placeItems: "center" }}><Mark size={42} disc={C.cream} bars={C.ember} /></div>
    </div>
    {/* instagram post */}
    <div style={{ position: "absolute", left: 990, top: 160, width: 214, height: 380, borderRadius: 30, background: "#111", padding: 9, boxShadow: "0 30px 60px #000a", ...enter(30, 120, 0, 3) }}>
      <div style={{ height: "100%", borderRadius: 22, background: "#fff", overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "28px 10px 8px", font: `600 10px ${body}`, color: "#111" }}><Mark size={20} />embercoffee</div>
        <div style={{ height: 196, background: `linear-gradient(160deg, ${C.ember}, ${C.deep})`, display: "grid", placeItems: "center", textAlign: "center", color: C.cream }}>
          <div><div style={{ font: `800 24px/1.02 ${display}` }}>New roast<br />is here.</div><div style={{ font: `600 9px ${body}`, letterSpacing: ".2em", marginTop: 10 }}>HUILA · COLOMBIA</div></div>
        </div>
        <div style={{ padding: "10px", font: `600 10px ${body}`, color: "#111" }}>♥ 1,284 likes</div>
        <div style={{ padding: "0 10px", font: `400 10px/1.4 ${body}`, color: "#333" }}><b>embercoffee</b> Red fruit, cocoa, caramel. On shelves Monday.</div>
      </div>
    </div>
    <Label n="04" text="Applications" dark />
  </>;
}

export function BrandReel() {
  return <AbsoluteFill style={{ background: C.cream, fontFamily: body }}>
    <Scene from={0} to={190} bg={C.cream}><Letters /></Scene>
    <Scene from={204} to={272} bg="#efe4d4"><System /></Scene>
    <Scene from={286} to={486} bg={C.espresso}><Catalogue /></Scene>
    <Scene from={500} to={584} bg={C.espresso}><Applications /></Scene>
  </AbsoluteFill>;
}
