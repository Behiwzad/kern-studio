import {
  AbsoluteFill, Composition, Easing, Img, OffthreadVideo, Sequence, interpolate,
  registerRoot, staticFile, useCurrentFrame,
} from "remotion";
import type { CSSProperties, ReactNode } from "react";
import { chapterStarts, chapters, fps, reelDuration } from "./timeline";

const width = 1440;
const height = 810;
const dissolve = 10;
const ease = Easing.bezier(.22, .72, .27, 1);

type Shot = {
  asset: string;
  seconds: number;
  x?: number;
  y?: number;
  zoom?: number;
  start?: number;
  fit?: "contain";
};
const shots: Shot[][] = [
  [
    { asset: "kouman-cutaway.jpg", seconds: 1.7, x: 58, y: 49, zoom: 1.11, fit: "contain" },
    { asset: "kouman-tour.mp4", seconds: 2.3, zoom: 1.12, start: 246 },
  ],
  [
    { asset: "alidade-terrain.jpg", seconds: 1.6, x: 60, y: 53, zoom: 1.18 },
    { asset: "alidade-map.mp4", seconds: 1.5, x: 62, y: 53, zoom: 1.13, start: 36 },
    { asset: "alidade-symbology.jpg", seconds: 1.4, x: 78, y: 38, zoom: 1.22 },
  ],
  [
    { asset: "nili-locales.jpg", seconds: 1.7, x: 49, y: 48, zoom: 1.16 },
    { asset: "nili-storybook.jpg", seconds: 1.4, x: 64, y: 39, zoom: 1.13 },
    { asset: "nili-storybook-detail.jpg", seconds: 1.4, x: 65, y: 43, zoom: 1.20 },
  ],
  [
    { asset: "chat-workspace.jpg", seconds: 2.0, x: 65, y: 37, zoom: 1.12 },
    { asset: "chat-references.jpg", seconds: 2.0, x: 80, y: 32, zoom: 1.18 },
  ],
];

const cover: CSSProperties = { width: "100%", height: "100%", objectFit: "cover" };

function Visual({ shot, fade }: { shot: Shot; fade: boolean }) {
  const frame = useCurrentFrame();
  const length = Math.round(shot.seconds * fps);
  const scale = interpolate(frame, [0, length + dissolve], [1.015, shot.zoom ?? 1.1], {
    easing: ease, extrapolateRight: "clamp",
  });
  const opacity = fade ? interpolate(frame, [0, dissolve], [0, 1], { extrapolateRight: "clamp" }) : 1;
  const style: CSSProperties = {
    ...cover,
    objectFit: shot.fit ?? "cover",
    transform: `scale(${scale})`,
    transformOrigin: `${shot.x ?? 50}% ${shot.y ?? 50}%`,
  };

  return <AbsoluteFill style={{ opacity, backgroundColor: shot.fit === "contain" ? "#101f2e" : undefined }}>
    {shot.asset.endsWith(".mp4")
      ? <OffthreadVideo src={staticFile(shot.asset)} trimBefore={shot.start ?? 0} muted style={style} />
      : <Img src={staticFile(shot.asset)} style={style} />}
  </AbsoluteFill>;
}

const lanes = [
  { title: "Qualified", color: "#9f90ff", deals: [["Northstar Studio", "$18,000"], ["Atlas Works", "$9,500"], ["Signal Co.", "$8,000"]] },
  { title: "Discovery", color: "#6ca6ff", deals: [["Juniper Group", "$24,000"], ["Lumen Labs", "$12,800"]] },
  { title: "Proposal", color: "#f3ba7b", deals: [["Fieldwork", "$32,000"], ["Goodform", "$16,400"]] },
  { title: "Won", color: "#66d5b0", deals: [["Morrow", "$22,500"], ["Cedar Supply", "$11,200"]] },
] as const;

function Crm({ animation = true }: { animation?: boolean }) {
  const frame = useCurrentFrame();
  const drawer = animation
    ? interpolate(frame, [42, 61], [0, 1], { easing: ease, extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 0;
  return <AbsoluteFill style={{ background: "#101b20", color: "#edfaf6", padding: "48px 56px", fontFamily: "Arial, sans-serif" }}>
    <div style={{ display: "flex", justifyContent: "space-between", color: "#b4d4cb", fontSize: 18 }}>
      <strong style={{ color: "#70dfbd", fontSize: 25 }}>Pipeline</strong>
      <span>CRM concept · Sample data</span>
    </div>
    <h2 style={{ fontSize: 60, letterSpacing: "-.055em", margin: "24px 0 14px" }}>Sales workspace</h2>
    <div style={{ display: "flex", gap: 14, margin: "0 0 31px" }}>
      {["$154,400 pipeline", "7 open opportunities", "2 closed this month"].map((stat) =>
        <span key={stat} style={{ border: "1px solid #325147", borderRadius: 8, padding: "11px 16px", color: "#afdecf", fontSize: 17 }}>{stat}</span>
      )}
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 17, transform: `scale(${1 + .046 * drawer})`, transformOrigin: "55% 44%" }}>
      {lanes.map(({ title, color, deals }) => <div key={title} style={{ padding: 17, background: "#19282e", border: "1px solid #2d4247", borderRadius: 11, minHeight: 417 }}>
        <div style={{ color, fontWeight: 700, fontSize: 21, marginBottom: 15 }}>{title} · {deals.length}</div>
        {deals.map(([name, value]) => <div key={name} style={{ background: "#23353c", border: "1px solid #344d52", padding: "13px 14px", borderRadius: 8, marginBottom: 9 }}>
          <div style={{ fontSize: 19 }}>{name}</div><div style={{ color: "#aeccc4", fontSize: 16, marginTop: 7 }}>{value}</div>
        </div>)}
      </div>)}
    </div>
    <aside style={{
      position: "absolute", right: 36, top: 147, width: 390, padding: 25, background: "#20333c",
      border: "1px solid #53776f", borderRadius: 14, boxShadow: "0 14px 42px #050b10ab",
      opacity: drawer, transform: `translateX(${80 * (1 - drawer)}px)`,
    }}>
      <span style={{ color: "#83e2c3", fontSize: 16 }}>OPPORTUNITY · PROPOSAL</span>
      <h3 style={{ fontSize: 37, margin: "9px 0 7px" }}>Fieldwork</h3>
      <div style={{ fontSize: 25, color: "#ccf4e6" }}>$32,000</div>
      <h4 style={{ borderTop: "1px solid #4f726d", paddingTop: 16, marginBottom: 13, fontSize: 20 }}>Recent activity</h4>
      {["Proposal shared", "Discovery call completed", "Opportunity qualified"].map((event) =>
        <div key={event} style={{ borderBottom: "1px solid #3d5859", padding: "12px 0", fontSize: 17 }}>{event}</div>
      )}
    </aside>
  </AbsoluteFill>;
}

function Brand({ animation = true }: { animation?: boolean }) {
  const frame = useCurrentFrame();
  const enter = (delay: number) => animation ? interpolate(frame, [delay, delay + 20], [0, 1], {
    easing: ease, extrapolateLeft: "clamp", extrapolateRight: "clamp",
  }) : 1;
  const card = enter(19);
  const cover = enter(31);
  const dot = enter(10);
  const mark = (light: boolean) => <svg width="160" height="160" viewBox="0 0 200 200">
    <g fill="none" stroke={light ? "#eef1f6" : "#0b1020"} strokeWidth="36" strokeLinecap="round" strokeLinejoin="round">
      <path d="M56 38V162" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - enter(0)} />
      <path d="M56 57.44A40 40 0 0 0 67.72 85.72L144 162" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - enter(4)} />
    </g>
    <circle cx="132" cy="50" r={30 * dot} fill="#2f5bff" />
  </svg>;
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 69% 45%, #28468c, #0b1020 77%)", color: "#eef1f6", fontFamily: "Arial, sans-serif" }}>
    <div style={{ position: "absolute", top: 95, left: 105, display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
      {mark(true)}
      <strong style={{ fontSize: 79, letterSpacing: "-.06em", margin: "-3px 0 0 20px" }}>KERN</strong>
      <span style={{ margin: "8px 0 0 22px", color: "#c7d1ec", fontSize: 25 }}>Studio identity</span>
    </div>
    <div style={{
      position: "absolute", width: 505, height: 600, top: 92, right: 123,
      padding: 36, borderRadius: 9, background: "linear-gradient(145deg,#f5f7ff,#d8e1fa)",
      boxShadow: "0 26px 68px #050b27bb", color: "#0b1020", opacity: cover,
      transform: `translateY(${82 * (1 - cover)}px) rotate(9deg)`,
    }}>
      <strong style={{ fontSize: 35, letterSpacing: "-.05em" }}>KERN STUDIO</strong>
      <div style={{ position: "absolute", right: 68, top: 159, transform: "scale(2.05)" }}>{mark(false)}</div>
      <div style={{ position: "absolute", left: 36, bottom: 34, fontSize: 20, color: "#3b4981" }}>Design & software engineering</div>
    </div>
    <div style={{
      position: "absolute", width: 400, height: 224, left: 485, bottom: 103, padding: 25,
      background: "#2f5bff", border: "1px solid #7997ff", borderRadius: 8,
      boxShadow: "0 22px 43px #050b27c0", opacity: card,
      transform: `translateY(${57 * (1 - card)}px) rotate(-10deg)`,
    }}>
      <strong style={{ fontSize: 40, letterSpacing: "-.05em" }}>KERN</strong>
      <div style={{ position: "absolute", right: 24, bottom: 25, fontSize: 18, color: "#ecf1ff" }}>Studio identity · Print concept</div>
    </div>
  </AbsoluteFill>;
}

const mosaic = ["kouman-cutaway.jpg", "alidade-terrain.jpg", "nili-storybook-detail.jpg", "chat-references.jpg", "crm", "brand"] as const;
const services = ["Interactive 3D", "Geospatial engineering", "Design systems", "AI applications", "Business software", "Brand & graphic design"];
const cardSlots = [
  { left: 62, top: 144, width: 426, height: 245 },
  { left: 507, top: 144, width: 426, height: 245 },
  { left: 952, top: 144, width: 426, height: 245 },
  { left: 62, top: 409, width: 426, height: 245 },
  { left: 507, top: 409, width: 426, height: 245 },
  { left: 952, top: 409, width: 426, height: 245 },
];
const offsets = [[-255, 8], [18, -140], [160, -104], [-35, 145], [15, 108], [170, 108]];

function Collage() {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 72% 42%, #12334c, #0b111b 68%)" }}>
    <div style={{ position: "absolute", left: 64, top: 58, color: "#eaf6ff", font: "700 38px Arial", letterSpacing: "-.035em" }}>
      Design and engineering, in one studio.
    </div>
    {mosaic.map((asset, index) => {
      const progress = interpolate(frame, [5 + index * 4, 26 + index * 4], [0, 1], {
        easing: ease, extrapolateLeft: "clamp", extrapolateRight: "clamp",
      });
      return <div key={asset} style={{
        position: "absolute", ...cardSlots[index], overflow: "hidden", borderRadius: 14, background: "#141e2b",
        border: "1px solid #ffffff32", boxShadow: "0 12px 24px #0007", opacity: progress,
        transform: `translate(${offsets[index][0] * (1 - progress)}px,${offsets[index][1] * (1 - progress)}px) scale(${.88 + .12 * progress})`,
      }}>
        {asset === "crm" || asset === "brand"
          ? <div style={{ width, height, transform: "scale(.305)", transformOrigin: "top left", position: "relative" }}>{asset === "crm" ? <Crm animation={false} /> : <Brand animation={false} />}</div>
          : <Img src={staticFile(asset)} style={{ ...cover, objectPosition: index === 0 ? "62% center" : "center" }} />}
        <span style={{
          position: "absolute", left: 14, bottom: 14, background: "#0b111bed", color: "#f5f8ff",
          borderRadius: 5, padding: "8px 11px", font: "600 17px Arial",
        }}>{services[index]}</span>
      </div>;
    })}
  </AbsoluteFill>;
}

function Fade({ children }: { children: ReactNode }) {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{
    opacity: interpolate(frame, [0, dissolve], [0, 1], { extrapolateRight: "clamp" }),
  }}>{children}</AbsoluteFill>;
}

function SceneTitle({ index }: { index: number }) {
  const frame = useCurrentFrame();
  const length = chapters[index].seconds * fps;
  const opacity = interpolate(frame, [6, 16, length - 11, length - 1], [0, 1, 1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  return <div style={{
    position: "absolute", right: 35, bottom: 38, opacity,
    transform: `translateY(${12 * (1 - opacity)}px)`,
    display: "flex", gap: 11, alignItems: "center", padding: "12px 17px",
    background: "#0b101be8", border: "1px solid #ffffff35", borderRadius: 7,
    color: "#f5f7ff", font: "600 22px Arial",
  }}>
    <span style={{ width: 8, height: 8, borderRadius: "50%", background: chapters[index].color }} />
    {services[index]}
  </div>;
}

function Reel() {
  return <AbsoluteFill style={{ backgroundColor: "#0b111a", overflow: "hidden" }}>
    {shots.flatMap((chapter, index) => chapter.map((shot, shotIndex) => {
      const from = Math.round((chapterStarts[index] + chapter.slice(0, shotIndex).reduce((t, part) => t + part.seconds, 0)) * fps);
      return <Sequence key={shot.asset} from={from} durationInFrames={Math.round(shot.seconds * fps) + dissolve}>
        <Visual shot={shot} fade={from !== 0} />
      </Sequence>;
    }))}
    <Sequence from={chapterStarts[4] * fps} durationInFrames={chapters[4].seconds * fps + dissolve}>
      <Fade><Crm /></Fade>
    </Sequence>
    <Sequence from={chapterStarts[5] * fps} durationInFrames={chapters[5].seconds * fps + dissolve}>
      <Fade><Brand /></Fade>
    </Sequence>
    <Sequence from={chapterStarts[6] * fps} durationInFrames={chapters[6].seconds * fps}>
      <Fade><Collage /></Fade>
    </Sequence>
    {services.map((service, index) => <Sequence key={service} from={chapterStarts[index] * fps} durationInFrames={chapters[index].seconds * fps}>
      <SceneTitle index={index} />
    </Sequence>)}
    <Sequence from={reelDuration * fps - dissolve} durationInFrames={dissolve}>
      <Visual shot={shots[0][0]} fade />
    </Sequence>
  </AbsoluteFill>;
}

registerRoot(() => <Composition id="KernShowreel" component={Reel} width={width} height={height} fps={fps} durationInFrames={reelDuration * fps} />);
