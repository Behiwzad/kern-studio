import type { Language } from "./content";
import type { ServiceId } from "./service-gallery-content";

/** Strings for the redesigned page. Service, work and process copy still lives in content.ts,
 * service-gallery-content.ts and journey-content.ts. */
export const site = {
  en: {
    nav: { work: "Work", faq: "FAQ", light: "Switch to light theme", dark: "Switch to dark theme" },
    hero: {
      badge: "Independent design & engineering studio",
      badgeTag: "Open for projects",
      lines: [
        { text: "Design with ", em: "intent", after: "." },
        { text: "Build with depth.", em: "", after: "" },
      ],
      cardsLabel: "Recent work",
      scroll: "Scroll",
    },
    stack: "Tools we ship with",
    services: {
      label: "Services",
      title: ["From identity", "to infrastructure."],
      summary: "One studio for the visual identity, the product experience and the engineering that brings them together.",
      drag: "Drag to rotate",
      model: "Model: Camera 01 by Poly Haven (CC0)",
      chat: ["Where is the 2024 safety manual?", "Section 4.2 covers it — opened in references.", "Summarise the changes"],
      flow: ["Webhook", "AI triage", "Approval", "CRM"],
      revenue: "Pipeline",
      live: "Live",
    },
    work: {
      label: "Selected work",
      title: ["Real products,", "shipped and running."],
      summary: "A few of the projects we have designed, engineered and put in front of real users.",
      open: "Open",
    },
    numbers: {
      label: "Studio",
      title: "One team from the first sketch to production.",
      body: "Identity, interface and engineering are designed together, so the brand, the product and the code tell the same story.",
      photo: "Studio at work",
      items: [
        ["9", "Disciplines under one roof"],
        ["41", "Components in Nili, our open design system"],
        ["3", "Organisations running our GIS platform"],
        ["50+", "Daily users on a self-hosted AI assistant"],
      ],
    },
    faq: {
      label: "FAQ",
      title: "Questions, answered.",
      items: [
        ["Which services do you offer?", "Brand identity and graphic design, product and interface design, and software engineering — websites and design systems, iOS and Android apps, AI assistants, n8n automation, CRM and ERP, Web GIS, interactive 3D and 360° property tours."],
        ["How does a project start?", "Send a short brief. We talk through what you need, who it is for and how you will know it works, then agree on scope, deliverables and milestones before any design work begins."],
        ["Will we see the work before launch?", "Yes. We share designs or prototypes for feedback before the build, then working previews in increments while we develop and test."],
        ["Can AI tools run on our own servers?", "Where the workflow requires it, we deploy assistants and automations on your own infrastructure, with human review steps and audit trails."],
        ["What happens after launch?", "We document the decisions and walk your team through what it needs to manage the product, the design files or the infrastructure."],
        ["Which languages do you work in?", "We work in any language and build bilingual, right-to-left and left-to-right interfaces from day one."],
      ],
      asideTitle: "Still have questions?",
      asideBody: "Tell us about your project and we will reply with next steps.",
      asideCta: "Contact us",
    },
    footer: { studio: "Studio", follow: "Elsewhere", made: "Designed & built by KERN" },
    placeholder: "Image placeholder",
  },
  fa: {
    nav: { work: "نمونه‌کار", faq: "سؤالات", light: "تم روشن", dark: "تم تیره" },
    hero: {
      badge: "استودیو مستقل طراحی و مهندسی",
      badgeTag: "پذیرش پروژه",
      lines: [
        { text: "با ", em: "فکر", after: " طراحی می‌کنیم." },
        { text: "با دقت می‌سازیم.", em: "", after: "" },
      ],
      cardsLabel: "کارهای اخیر",
      scroll: "اسکرول",
    },
    stack: "ابزارهایی که با آن‌ها می‌سازیم",
    services: {
      label: "خدمات",
      title: ["از هویت برند", "تا زیرساخت نرم‌افزار."],
      summary: "هویت بصری برند، تجربه کار با محصول و مهندسی نرم‌افزار را در یک استودیو کنار هم انجام می‌دهیم.",
      drag: "برای چرخاندن بکشید",
      model: "مدل: Camera 01 از Poly Haven (CC0)",
      chat: ["دفترچه ایمنی ۲۰۲۴ کجاست؟", "بخش ۴.۲ — در پنل منابع باز شد.", "تغییرات را خلاصه کن"],
      flow: ["وب‌هوک", "دسته‌بندی AI", "تأیید", "CRM"],
      revenue: "قیف فروش",
      live: "زنده",
    },
    work: {
      label: "نمونه‌کارها",
      title: ["محصولات واقعی،", "منتشرشده و در حال اجرا."],
      summary: "چند پروژه که طراحی و مهندسی کرده‌ایم و امروز کاربران واقعی از آن‌ها استفاده می‌کنند.",
      open: "مشاهده",
    },
    numbers: {
      label: "استودیو",
      title: "یک تیم، از اولین اسکچ تا انتشار.",
      body: "هویت بصری، رابط کاربری و مهندسی را با هم طراحی می‌کنیم تا برند، محصول و کد یک داستان را روایت کنند.",
      photo: "استودیو در حال کار",
      items: [
        ["۹", "تخصص زیر یک سقف"],
        ["۴۱", "کامپوننت در نیلی، دیزاین سیستم متن‌باز ما"],
        ["۳", "سازمان در حال استفاده از پلتفرم GIS ما"],
        ["+۵۰", "کاربر روزانه‌ی دستیار هوش مصنوعی اختصاصی"],
      ],
    },
    faq: {
      label: "سؤالات متداول",
      title: "پاسخ سؤال‌های رایج.",
      items: [
        ["چه خدماتی ارائه می‌دهید؟", "هویت بصری و طراحی گرافیک، طراحی محصول و رابط کاربری، و مهندسی نرم‌افزار — وب‌سایت و دیزاین سیستم، اپ اندروید و آیفون، دستیار هوش مصنوعی، اتوماسیون n8n، CRM و ERP، نقشه تحت وب، سه‌بعدی تعاملی و تور ۳۶۰ درجه ملک."],
        ["پروژه چطور شروع می‌شود؟", "یک شرح کوتاه بفرستید. درباره نیاز، مخاطب و معیار موفقیت گفت‌وگو می‌کنیم و پیش از شروع طراحی، روی محدوده، خروجی‌ها و نقاط تحویل توافق می‌کنیم."],
        ["قبل از انتشار کار را می‌بینیم؟", "بله. پیش از ساخت، طرح یا پروتوتایپ را برای بازخورد می‌فرستیم و در طول توسعه پیش‌نمایش مرحله‌ای ارائه می‌دهیم."],
        ["ابزارهای هوش مصنوعی روی سرور خودمان اجرا می‌شوند؟", "اگر فرایند شما لازم داشته باشد، دستیارها و اتوماسیون‌ها را روی زیرساخت خودتان راه‌اندازی می‌کنیم؛ همراه با بازبینی انسانی و گزارش عملیات."],
        ["بعد از انتشار چه اتفاقی می‌افتد؟", "تصمیم‌ها را مستند می‌کنیم و شیوه مدیریت محصول، فایل‌های طراحی یا زیرساخت را به تیم شما آموزش می‌دهیم."],
        ["به چه زبان‌هایی کار می‌کنید؟", "به هر زبانی کار می‌کنیم و رابط‌های دوزبانه، راست‌به‌چپ و چپ‌به‌راست را از روز اول می‌سازیم."],
      ],
      asideTitle: "سؤال دیگری دارید؟",
      asideBody: "درباره پروژه‌تان بگویید تا مراحل بعدی را برایتان بفرستیم.",
      asideCta: "تماس با ما",
    },
    footer: { studio: "استودیو", follow: "لینک‌ها", made: "طراحی و توسعه توسط کرن" },
    placeholder: "جای تصویر",
  },
} as const;

export type SiteCopy = (typeof site)[Language];

/** Bento layout of the nine services. */
export const bento: readonly { id: ServiceId; span: string; visual: "browser" | "phone" | "model" | "chat" | "flow" | "map" | "chart" | "photo" }[] = [
  { id: "corporate", span: "wide", visual: "browser" },
  { id: "mobile", span: "narrow", visual: "phone" },
  { id: "spatial", span: "third", visual: "model" },
  { id: "agents", span: "third", visual: "chat" },
  { id: "automation", span: "third", visual: "flow" },
  { id: "gis", span: "narrow", visual: "map" },
  { id: "systems", span: "wide", visual: "chart" },
  { id: "property", span: "half", visual: "photo" },
  { id: "identity", span: "half", visual: "photo" },
];

export const posters: Partial<Record<ServiceId, string>> = {
  corporate: "/media/work/nili",
  mobile: "/media/work/rhythm",
  gis: "/media/work/alidade",
  property: "/media/work/property",
  identity: "/media/work/identity",
  spatial: "/media/work/kouman",
  agents: "/media/work/chat",
  systems: "/media/work/systems",
  automation: "/media/work/automation",
};

/** Real, shipped projects shown in the work grid. */
export const featured: readonly ServiceId[] = ["corporate", "gis", "spatial", "mobile"];

export const stack = ["Next.js", "React", "TypeScript", "React Native", "Three.js", "Python", "Django", "FastAPI", "PostgreSQL", "PostGIS", "MapLibre", "n8n", "Figma", "Storybook", "Remotion", "WebRTC"];
