import type { Language } from "./content";

export const tiles = [
  { id: "corporate", imageSpan: 102, tint: "#79deff", x: 39.0, y: 20.4, size: 11, labelPosition: -19, glyph: "▤" },
  { id: "mobile", imageSpan: 96, tint: "#b6acff", x: 53.2, y: 27.2, size: 11.5, labelPosition: -24, glyph: "▯", href: "https://aysanz.dev/#projects" },
  { id: "agents", imageSpan: 114, tint: "#b1a7ff", x: 65.2, y: 22.8, size: 13, labelPosition: -41, glyph: "◎" },
  { id: "spatial", imageSpan: 100, tint: "#9bbdff", x: 81.3, y: 32.8, size: 13, labelPosition: -24, glyph: "◇", href: "https://kouman-studio.aysanz.dev/" },
  { id: "gis", imageSpan: 115, tint: "#75e5ea", x: 42.5, y: 46.7, size: 14, labelPosition: -15, glyph: "⊕", href: "https://alidade.aysanz.dev/" },
  { id: "systems", imageSpan: 141, tint: "#83dcdf", x: 65.2, y: 49.7, size: 15, labelPosition: 88, glyph: "▦" },
  { id: "automation", imageSpan: 115, tint: "#8bddff", x: 50.2, y: 72.3, size: 16, labelPosition: 96, glyph: "⌁" },
  { id: "property", imageSpan: 123, tint: "#97ddfa", x: 85.1, y: 64.3, size: 19, labelPosition: 98, glyph: "⌂" },
  { id: "identity", imageSpan: 108, tint: "#a1a7ff", x: 67.7, y: 77.7, size: 14, labelPosition: 94, glyph: "◈" },
] as const;

export type ServiceId = (typeof tiles)[number]["id"];
type Service = {
  label: string;
  title: string;
  description: string;
  highlights: readonly string[];
  example?: string;
};

const services = {
  en: {
    automation: {
      label: "n8n Automation",
      title: "Workflow automation with n8n",
      description: "Connect the tools your team already uses. We build workflows that run on a schedule or when an event arrives, validate the data and send exceptions to the right person.",
      highlights: ["API and webhook integrations", "Data routing, validation and scheduled jobs", "Approval steps, retries and execution logs"],
    },
    agents: {
      label: "AI Agents",
      title: "AI agents and assistants",
      description: "Build assistants that use your documents, call approved tools and carry a task through to a result. Deploy on your own infrastructure where the workflow requires it.",
      highlights: ["Document retrieval with citations", "Tool calls and structured outputs", "Human review and audit trails"],
      example: "Sample project in the showreel: an AI workspace with a document references panel.",
    },
    gis: {
      label: "Web GIS",
      title: "Geospatial development for the web",
      description: "Build browser-based maps that bring layers, 3D terrain and live data into one workspace. Give teams the tools to edit features and export the results.",
      highlights: ["MapLibre, PostGIS and vector tiles", "Layer styling and round-trip GeoJSON editing", "3D terrain and live asset tracking"],
      example: "Alidade is our open-source Web GIS example.",
    },
    systems: {
      label: "CRM & ERP",
      title: "CRM, ERP and operations software",
      description: "Connect customer records, sales pipelines and internal operations. We design the dashboards, permissions and integrations around the information your teams share.",
      highlights: ["CRM for customers, leads and deals", "ERP workflows for finance, inventory and operations", "Role-based access, reporting and integrations"],
      example: "The showreel includes a CRM concept with sample data.",
    },
    property: {
      label: "Property & 360° Tours",
      title: "3D property reconstruction and 360° tours",
      description: "We build reference-based property explorers. Building and apartment models let visitors choose a residence, walk the interior in first person, view a cutaway and open full-sphere room tours.",
      highlights: ["Exterior and interior reconstruction from references and plans", "Interactive 360° × 180° panoramas and room hotspots", "Floor and unit selection, floor plans and cutaway views"],
      example: "The showreel includes a sample residence designed by KERN.",
    },
    corporate: {
      label: "Websites & Design Systems",
      title: "Websites and design systems",
      description: "Design and build company sites and the component systems behind them — from services and case studies to enquiries, multilingual content and a shared UI kit your team can grow.",
      highlights: ["Next.js development and responsive layouts", "Design systems with shared tokens and Storybook", "Bilingual and right-to-left content, search visibility and performance"],
    },
    identity: {
      label: "Brand & Motion",
      title: "Brand identity, print and video",
      description: "Develop a visual identity and apply it across print, digital and moving images. We design the logo, build the brand guidelines and prepare the assets your team can use.",
      highlights: ["Logos and visual identity systems", "Brochures, catalogues and print-ready artwork", "Motion graphics and promotional video"],
      example: "KERN identity and print concepts.",
    },
    mobile: {
      label: "iOS & Android Apps",
      title: "Mobile apps with React Native",
      description: "Design and build iOS and Android apps with one shared React Native codebase and platform-specific details where they matter.",
      highlights: ["Product design, prototyping and development", "Offline-first data, notifications and localization", "Device testing and release support"],
      example: "Rhythm To is a local-first planning app.",
    },
    spatial: {
      label: "Interactive 3D & Games",
      title: "3D environments and game experiences",
      description: "Model and light interactive environments for the browser or for game prototypes. Add first-person navigation, collisions and interactions as needed.",
      highlights: ["Spatial reconstruction and 3D modeling", "Lighting, materials and interactive props", "Three.js experiences and game prototypes"],
      example: "Kouman Studio is a first-person reconstruction of a recording studio.",
    },
  },
  fa: {
    automation: {
      label: "اتوماسیون با n8n",
      title: "اتوماسیون فرایندها با n8n",
      description: "ابزارهای فعلی تیم را به هم وصل می‌کنیم. گردش‌کارها می‌توانند زمان‌بندی‌شده یا با یک رویداد اجرا شوند، داده را اعتبارسنجی کنند و موارد نیازمند بررسی را به فرد درست ارجاع دهند.",
      highlights: ["اتصال سرویس‌ها با API و وب‌هوک", "انتقال و اعتبارسنجی داده و اجرای زمان‌بندی‌شده", "تأیید انسانی، تلاش مجدد و گزارش اجرا"],
    },
    agents: {
      label: "ایجنت هوش مصنوعی",
      title: "ایجنت‌ها و دستیارهای هوش مصنوعی",
      description: "دستیارهایی می‌سازیم که از اسناد شما پاسخ می‌دهند، ابزارهای مجاز را به کار می‌گیرند و یک کار را تا رسیدن به نتیجه پیش می‌برند. در صورت نیاز روی زیرساخت خودتان اجرا می‌شوند.",
      highlights: ["جست‌وجو در اسناد همراه با ارجاع به منبع", "فراخوانی ابزار و خروجی ساختاریافته", "بازبینی انسانی و گزارش عملیات"],
      example: "در شوریل، یک نمونه‌ی محیط چت هوشمند با پنل ارجاع به منابع نمایش داده می‌شود.",
    },
    gis: {
      label: "نقشه تحت وب",
      title: "توسعه‌ی Web GIS",
      description: "نقشه‌هایی می‌سازیم که لایه‌ها، زمین سه‌بعدی و داده‌ی زنده را در مرورگر کنار هم می‌آورند. تیم می‌تواند عوارض نقشه را ویرایش و نتیجه را خروجی بگیرد.",
      highlights: ["MapLibre، PostGIS و کاشی‌های برداری", "استایل‌دهی لایه‌ها و ویرایش و خروجی GeoJSON", "زمین سه‌بعدی و ردیابی زنده‌ی دارایی‌ها"],
      example: "Alidade نمونه‌ی متن‌باز ما در این حوزه است.",
    },
    systems: {
      label: "نرم‌افزار CRM و ERP",
      title: "CRM، ERP و نرم‌افزار عملیاتی",
      description: "اطلاعات مشتریان، مسیر فروش و فرایندهای داخلی را به هم وصل می‌کنیم. داشبورد، سطح دسترسی و ارتباط با ابزارهای دیگر را بر اساس نیاز تیم طراحی می‌کنیم.",
      highlights: ["CRM برای مدیریت مشتری، سرنخ و فرصت فروش", "فرایندهای ERP برای مالی، موجودی و عملیات", "دسترسی نقش‌محور، گزارش‌گیری و یکپارچه‌سازی"],
      example: "شوریل شامل یک طرح مفهومی CRM با داده‌ی نمونه است.",
    },
    property: {
      label: "املاک و تور ۳۶۰°",
      title: "بازسازی سه‌بعدی ملک و تور ۳۶۰ درجه",
      description: "محیط‌های تعاملی بازدید از ملک را از روی تصاویر مرجع و پلان‌ها می‌سازیم. کاربر واحد را انتخاب می‌کند، در فضای داخلی قدم می‌زند و می‌تواند نمای برش سه‌بعدی یا تور ۳۶۰ درجه‌ی اتاق‌ها را باز کند.",
      highlights: ["بازسازی نمای بیرونی و فضای داخلی از تصاویر مرجع و پلان", "پانورامای تعاملی ۳۶۰ × ۱۸۰ درجه با نقاط رفت‌وآمد بین اتاق‌ها", "انتخاب طبقه و واحد، نمایش پلان و نمای برش"],
      example: "نمونه‌ای از این خدمت: یک واحد مسکونی طراحی‌شده توسط کرن.",
    },
    corporate: {
      label: "وب‌سایت و دیزاین سیستم",
      title: "وب‌سایت و دیزاین سیستم",
      description: "سایت شرکت و سیستم کامپوننتی پشت آن را طراحی و پیاده می‌کنیم؛ از معرفی خدمات و نمونه‌کارها تا محتوای چندزبانه و کیت رابط کاربری مشترکی که تیم شما بتواند گسترشش دهد.",
      highlights: ["توسعه با Next.js و طراحی واکنش‌گرا", "دیزاین سیستم با توکن‌های مشترک و Storybook", "محتوای دوزبانه و راست‌به‌چپ، سئو و سرعت بارگذاری"],
    },
    identity: {
      label: "هویت بصری و ویدئو",
      title: "طراحی برند، اقلام چاپی و ویدئو",
      description: "هویت بصری برند را طراحی می‌کنیم و برای استفاده در چاپ، رسانه‌های دیجیتال و ویدئو توسعه می‌دهیم. فایل‌های نهایی و راهنمای استفاده را هم تحویل می‌دهیم.",
      highlights: ["طراحی لوگو و سیستم هویت بصری", "طراحی بروشور، کاتالوگ و فایل آماده‌ی چاپ", "موشن‌گرافیک و ویدئوی معرفی و تبلیغاتی"],
      example: "هویت بصری کرن و نمونه‌های مفهومی چاپی آن.",
    },
    mobile: {
      label: "اپ اندروید و آیفون",
      title: "طراحی اپ اندروید و آیفون با React Native",
      description: "اپلیکیشن iOS و Android را با کد مشترک React Native طراحی و توسعه می‌دهیم و جزئیات هر پلتفرم را جداگانه در نظر می‌گیریم.",
      highlights: ["طراحی تجربه، پروتوتایپ و توسعه", "داده‌ی آفلاین، اعلان‌ها و چندزبانگی", "تست روی دستگاه و آماده‌سازی انتشار"],
      example: "Rhythm To یک اپ برنامه‌ریزی با ذخیره‌ی محلی داده‌هاست.",
    },
    spatial: {
      label: "سه‌بعدی و بازی",
      title: "طراحی محیط سه‌بعدی و تجربه‌ی بازی",
      description: "برای مرورگر و نمونه‌ی اولیه‌ی بازی، فضاهای سه‌بعدی را مدل‌سازی و نورپردازی می‌کنیم. بر اساس پروژه می‌توان حرکت اول‌شخص، برخورد و تعامل با اشیا را اضافه کرد.",
      highlights: ["بازسازی فضا و مدل‌سازی سه‌بعدی", "نورپردازی، متریال و اشیای تعاملی", "تجربه‌ی Three.js و پروتوتایپ بازی"],
      example: "Kouman Studio یک بازسازی اول‌شخص از استودیوی ضبط است.",
    },
  },
} as const satisfies Record<Language, Record<ServiceId, Service>>;

export function getService(language: Language, id: ServiceId): Service {
  return services[language][id];
}
