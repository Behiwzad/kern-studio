import type { Language } from "./content";
import type { ServiceId } from "./service-gallery-content";
import { SHAPES } from "./core-shapes";

/** Order of the scroll tour. */
export const tour = ["property", "corporate", "mobile", "agents", "automation", "systems", "gis", "spatial", "identity"] as const satisfies readonly ServiceId[];

export const shapeIndex = (id: ServiceId) => SHAPES.indexOf(id);

export const tints: Record<ServiceId, string> = {
  corporate: "#79deff", mobile: "#b6acff", agents: "#b1a7ff", automation: "#8bddff", systems: "#83dcdf",
  gis: "#75e5ea", spatial: "#9bbdff", property: "#97ddfa", identity: "#a1a7ff",
};

/** Real footage rendered with Remotion (`npm run render:work`). */
export const reels: Partial<Record<ServiceId, { src: string; kind: "browser" | "phone" | "film"; ratio: number; sample?: boolean }>> = {
  corporate: { src: "/media/work/nili", kind: "browser", ratio: 16 / 10 },
  mobile: { src: "/media/work/rhythm", kind: "phone", ratio: 720 / 1558 },
  agents: { src: "/media/work/chat", kind: "browser", ratio: 16 / 10 },
  automation: { src: "/media/work/automation", kind: "browser", ratio: 16 / 10, sample: true },
  systems: { src: "/media/work/systems", kind: "browser", ratio: 16 / 10, sample: true },
  gis: { src: "/media/work/alidade", kind: "browser", ratio: 2 },
  spatial: { src: "/media/work/kouman", kind: "browser", ratio: 16 / 10 },
  property: { src: "/media/work/property", kind: "browser", ratio: 16 / 10 },
  identity: { src: "/media/work/identity", kind: "film", ratio: 16 / 9, sample: true },
};

type Link = { label: string; href: string };
type Work = { name: string; line: string; links?: readonly Link[]; address?: string };
type Extra = {
  category: string;
  metrics: readonly (readonly [string, string])[];
  stack: readonly string[];
  work?: Work;
};

const extras: Record<Language, Record<ServiceId, Extra>> = {
  en: {
    corporate: {
      category: "Web · Design systems",
      metrics: [["41", "Components in Nili, our open design system"], ["374", "Passing tests"], ["4", "Languages from one component tree"]],
      stack: ["Next.js", "React", "TypeScript", "Tailwind", "Storybook"],
      work: { name: "Nili Design System", line: "A React library where direction, script and numerals are inputs, not afterthoughts.", links: [{ label: "Website", href: "https://nili.aysanz.dev/" }, { label: "Storybook", href: "https://nili-storybook.aysanz.dev/" }, { label: "GitHub", href: "https://github.com/AysanZ/Nili-Design-System" }], address: "nili.aysanz.dev" },
    },
    mobile: {
      category: "iOS · Android",
      metrics: [["0", "Accounts needed — data stays on the device"], ["RTL + LTR", "Bilingual from day one"]],
      stack: ["React Native", "Expo", "TypeScript", "SQLite", "Drizzle", "Zustand"],
      work: { name: "Rhythm To", line: "A privacy-first planner for tasks, habits and goals — live on Cafe Bazaar.", links: [{ label: "Cafe Bazaar", href: "https://cafebazaar.ir/app/com.aysanz.rhythm" }] },
    },
    agents: {
      category: "AI · LLM",
      metrics: [["50+", "Daily users on a self-hosted assistant"], ["Cited", "Every answer links to its source page"]],
      stack: ["Python", "FastAPI", "Self-hosted LLMs", "Streaming", "RAG"],
      work: { name: "Document AI chat", line: "Streaming answers, reasoning and a sources panel. Shown with demo data.", address: "chat · demo workspace" },
    },
    automation: {
      category: "Workflows · n8n",
      metrics: [["Cron · Hook", "Scheduled or event-driven runs"], ["Approvals", "Human review, retries and logs"]],
      stack: ["n8n", "Python", "Webhooks", "REST & gRPC", "Message brokers"],
      work: { name: "Lead intake → CRM", line: "A sample workflow designed by KERN: webhook, AI triage, approval and CRM sync.", address: "flow · lead-intake" },
    },
    systems: {
      category: "CRM · ERP",
      metrics: [["Role-based", "Access, approvals and audit trails"], ["Live", "Dashboards over real-time data"]],
      stack: ["React", "Django", "PostgreSQL", "Redis", "WebSockets"],
      work: { name: "Northwind CRM & ERP", line: "A sample dashboard designed by KERN: pipeline, revenue, inventory and orders.", address: "app · northwind" },
    },
    gis: {
      category: "Web GIS · Open source",
      metrics: [["10+", "Layer types in Alidade"], ["3", "Organisations running our GIS platform"], ["3 mo", "Architecture to production"]],
      stack: ["MapLibre GL", "PostGIS", "GeoServer", "GeoNetwork", "Three.js"],
      work: { name: "Alidade", line: "Open-source layers, a real globe, 3D buildings and a live fleet.", links: [{ label: "Live demo", href: "https://alidade.aysanz.dev/" }, { label: "GitHub", href: "https://github.com/AysanZ/alidade" }], address: "alidade.aysanz.dev" },
    },
    spatial: {
      category: "Three.js · WebGL",
      metrics: [["8", "Spaces reconstructed, streamed room by room"], ["1st person", "Walkable on desktop and touch"]],
      stack: ["Three.js", "WebGL", "glTF", "KTX2", "Vite"],
      work: { name: "Kouman Studio", line: "A walkable first-person reconstruction of a recording studio.", links: [{ label: "Walk through it", href: "https://kouman-studio.aysanz.dev/" }], address: "kouman-studio.aysanz.dev" },
    },
    property: {
      category: "3D · 360°",
      metrics: [["360° × 180°", "Full-sphere room panoramas"], ["Cutaway", "Floors, units and floor plans"]],
      stack: ["Three.js", "Panoramas", "Floor plans", "Hotspots"],
      work: { name: "KERN Residences", line: "A sample property experience by KERN: pick a home on the facade, read the details, step into the 360° tour.", address: "residences · 360° tour" },
    },
    identity: {
      category: "Brand · Motion",
      metrics: [["Print", "Brochures, catalogues, print-ready files"], ["Motion", "Promo films rendered with Remotion"]],
      stack: ["Logo systems", "Guidelines", "Print", "Remotion", "Motion"],
      work: { name: "Ember Coffee Roasters", line: "A sample identity designed by KERN: sketch, mark, guidelines, print and motion." },
    },
  },
  fa: {
    corporate: {
      category: "وب · دیزاین سیستم",
      metrics: [["۴۱", "کامپوننت در نیلی، دیزاین سیستم متن‌باز ما"], ["۳۷۴", "تست موفق"], ["۴", "زبان با یک درخت کامپوننت"]],
      stack: ["Next.js", "React", "TypeScript", "Tailwind", "Storybook"],
      work: { name: "Nili Design System", line: "کتابخانه‌ی React که جهت، خط و اعداد را از اول در نظر می‌گیرد.", links: [{ label: "وب‌سایت", href: "https://nili.aysanz.dev/" }, { label: "استوری‌بوک", href: "https://nili-storybook.aysanz.dev/" }, { label: "گیت‌هاب", href: "https://github.com/AysanZ/Nili-Design-System" }], address: "nili.aysanz.dev" },
    },
    mobile: {
      category: "iOS · Android",
      metrics: [["۰", "حساب کاربری لازم نیست؛ داده روی دستگاه می‌ماند"], ["RTL + LTR", "دوزبانه از روز اول"]],
      stack: ["React Native", "Expo", "TypeScript", "SQLite", "Drizzle", "Zustand"],
      work: { name: "Rhythm To", line: "برنامه‌ریز شخصی با اولویت حریم خصوصی برای کارها، عادت‌ها و اهداف؛ منتشرشده در کافه‌بازار.", links: [{ label: "کافه‌بازار", href: "https://cafebazaar.ir/app/com.aysanz.rhythm" }] },
    },
    agents: {
      category: "هوش مصنوعی · LLM",
      metrics: [["+۵۰", "کاربر روزانه‌ی یک دستیار روی سرور اختصاصی"], ["با منبع", "هر پاسخ به صفحه‌ی منبعش لینک دارد"]],
      stack: ["Python", "FastAPI", "LLM اختصاصی", "Streaming", "RAG"],
      work: { name: "چت هوشمند اسناد", line: "پاسخ زنده، روند تفکر و پنل منابع. با داده‌ی نمونه.", address: "chat · demo workspace" },
    },
    automation: {
      category: "گردش‌کار · n8n",
      metrics: [["زمان · رویداد", "اجرای زمان‌بندی‌شده یا رویدادمحور"], ["تأیید انسانی", "نقطه‌ی تأیید، تلاش مجدد و گزارش"]],
      stack: ["n8n", "Python", "Webhook", "REST و gRPC", "Message broker"],
      work: { name: "Lead intake → CRM", line: "نمونه گردش‌کار طراحی‌شده توسط کرن: وب‌هوک، دسته‌بندی با AI، تأیید انسانی و ثبت در CRM.", address: "flow · lead-intake" },
    },
    systems: {
      category: "CRM · ERP",
      metrics: [["نقش‌محور", "سطح دسترسی، تأیید و گزارش عملیات"], ["زنده", "داشبورد روی داده‌ی بلادرنگ"]],
      stack: ["React", "Django", "PostgreSQL", "Redis", "WebSockets"],
      work: { name: "Northwind CRM & ERP", line: "نمونه داشبورد طراحی‌شده توسط کرن: قیف فروش، درآمد، موجودی انبار و سفارش‌ها.", address: "app · northwind" },
    },
    gis: {
      category: "نقشه تحت وب · متن‌باز",
      metrics: [["+۱۰", "نوع لایه در Alidade"], ["۳", "سازمان در حال استفاده از پلتفرم GIS ما"], ["۳ ماه", "از معماری تا انتشار"]],
      stack: ["MapLibre GL", "PostGIS", "GeoServer", "GeoNetwork", "Three.js"],
      work: { name: "Alidade", line: "لایه‌ها، کره‌ی واقعی، ساختمان‌های سه‌بعدی و ردیابی زنده؛ متن‌باز.", links: [{ label: "دموی زنده", href: "https://alidade.aysanz.dev/" }, { label: "گیت‌هاب", href: "https://github.com/AysanZ/alidade" }], address: "alidade.aysanz.dev" },
    },
    spatial: {
      category: "Three.js · WebGL",
      metrics: [["۸", "فضای بازسازی‌شده با بارگذاری اتاق‌به‌اتاق"], ["اول‌شخص", "قابل گشت‌وگذار در دسکتاپ و موبایل"]],
      stack: ["Three.js", "WebGL", "glTF", "KTX2", "Vite"],
      work: { name: "Kouman Studio", line: "بازسازی اول‌شخص و قابل گشت‌وگذار یک استودیوی ضبط.", links: [{ label: "گشت‌وگذار", href: "https://kouman-studio.aysanz.dev/" }], address: "kouman-studio.aysanz.dev" },
    },
    property: {
      category: "سه‌بعدی · ۳۶۰°",
      metrics: [["۳۶۰° × ۱۸۰°", "پانورامای کامل اتاق‌ها"], ["نمای برش", "طبقه، واحد و پلان"]],
      stack: ["Three.js", "پانوراما", "پلان", "Hotspot"],
      work: { name: "KERN Residences", line: "نمونه تجربه‌ی ملک طراحی‌شده توسط کرن: انتخاب واحد روی نما، دیدن جزئیات و ورود به تور ۳۶۰ درجه.", address: "residences · 360° tour" },
    },
    identity: {
      category: "برند · موشن",
      metrics: [["چاپ", "بروشور، کاتالوگ و فایل آماده‌ی چاپ"], ["موشن", "فیلم معرفی ساخته‌شده با Remotion"]],
      stack: ["سیستم لوگو", "راهنمای برند", "چاپ", "Remotion", "موشن"],
      work: { name: "Ember Coffee Roasters", line: "نمونه هویت بصری طراحی‌شده توسط کرن: اسکچ، لوگو، راهنمای برند، اقلام چاپی و موشن." },
    },
  },
};

export function getExtra(language: Language, id: ServiceId) {
  return extras[language][id];
}

export const journeyText = {
  en: {
    scroll: "Scroll to explore",
    tour: "Service tour",
    work: "Selected work",
    stack: "Tools",
    index: "What we do",
    finale: ["Nine disciplines.", "One studio."],
    finaleBody: "Identity, product and engineering under one roof — scroll on to see how we work together.",
    contact: "Start a project",
    goTo: "Go to",
    live: "Real footage",
    sample: "Sample interface",
  },
  fa: {
    scroll: "برای کاوش اسکرول کنید",
    tour: "تور خدمات",
    work: "نمونه‌کار",
    stack: "ابزارها",
    index: "کارهایی که انجام می‌دهیم",
    finale: ["نُه تخصص.", "یک استودیو."],
    finaleBody: "هویت بصری، طراحی محصول و مهندسی زیر یک سقف — ادامه دهید تا روند همکاری را ببینید.",
    contact: "شروع پروژه",
    goTo: "رفتن به",
    live: "ویدئوی واقعی",
    sample: "رابط نمونه",
  },
} as const;


