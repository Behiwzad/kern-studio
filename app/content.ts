export type Language = "en" | "fa";

export const email = "aysanzeinalvand@gmail.com";
export const portfolio = "https://aysanz.dev/";

const projects = [
  { id: "rhythm", name: "Rhythm To", url: "https://aysanz.dev/#projects" },
  { id: "nili", name: "Nili Design System", url: "https://nili-storybook.aysanz.dev/" },
  { id: "alidade", name: "Alidade", url: "https://alidade.aysanz.dev/" },
] as const;

export type ProjectId = (typeof projects)[number]["id"];

export const copy = {
  en: {
    metadata: {
      title: "KERN Studio — Design & Software Engineering",
      description: "Independent studio for brand identity, product design and software engineering. From your first sketch to a working product.",
    },
    nav: { services: "Services", work: "Work", process: "Process", contact: "Start a project", open: "Open menu", close: "Close menu", skip: "Skip to content", home: "KERN Studio home" },
    hero: {
      label: "Independent design & engineering studio",
      headline: ["Design with intent.", "Build with depth."],
      summary: "We design identities and build digital products. From the first sketch to the software people use every day.",
      work: "Explore our work",
      explore: "Explore the studio",
      pause: "Pause motion",
      play: "Play motion",
    },
    services: {
      label: "Services",
      title: "From identity to infrastructure.",
      summary: "One studio for the visual identity, the product experience and the engineering that brings them together.",
      items: [
        { id: "brand", title: "Brand & graphic design", body: "Give your brand a visual identity that holds together across screens and in print.", list: ["Logo & visual identity", "Catalogues, brochures & print", "Campaign & social graphics"] },
        { id: "product", title: "Product & interface design", body: "Shape how people experience your product, from their first visit to the tasks they come back for.", list: ["UX research, flows & prototypes", "Responsive web & mobile UI", "Design systems"] },
        { id: "engineering", title: "Software engineering", body: "Build and launch web and mobile products, with the infrastructure and documentation to run them.", list: ["Next.js, React Native & Python", "Real-time video & data with WebRTC", "AI automation, Web GIS & interactive 3D"] },
      ],
    },
    work: {
      label: "Selected work",
      title: "Products in the wild.",
      summary: "Projects designed and engineered by Aysan Zeinalvand, KERN’s software engineer.",
      portfolio: "Aysan’s full portfolio",
      illustrations: ["Interface illustration", "Interface illustration", "Terrain illustration"],
      items: [
        { ...projects[0], category: "Mobile app · Product design", body: "A bilingual personal planner for tasks, habits and goals that keeps data on the device.", action: "View in portfolio" },
        { ...projects[1], category: "Design systems · Open source", body: "A themeable React component library with shared tokens and support for right-to-left layouts.", action: "Open Storybook" },
        { ...projects[2], category: "Web GIS · Open source", body: "A geospatial platform for managing map layers, editing features and tracking assets live.", action: "Explore Alidade" },
      ],
    },
    process: {
      label: "How we work",
      title: "From the first conversation to launch.",
      summary: "We agree on the brief together, share working previews as the project takes shape and give your team the tools to run it after launch.",
      steps: [
        { title: "Define the brief", body: "We talk through what you need, who it’s for and how you’ll know it works. Then we agree on scope, deliverables and milestones." },
        { title: "Design the experience", body: "We establish the visual direction, map the key flows and share designs or prototypes for feedback before committing to the build." },
        { title: "Build and test", body: "We develop the product in working increments, share previews and test the journeys your users depend on." },
        { title: "Launch and hand over", body: "We deploy the software or prepare final design files, document the decisions and walk your team through what it needs to manage the work." },
      ],
    },
    contact: {
      label: "Contact",
      title: "Let’s get your project moving.",
      summary: "Tell us what you’re building and what you need help with. A short brief is enough to begin.",
      button: "Write a project brief",
      copy: "Copy email",
      copied: "Email copied",
      fallback: "Select the email address to copy it.",
      dialog: "Your project brief",
      close: "Close",
      name: "Your name",
      email: "Your email",
      service: "What do you need?",
      options: ["Brand & graphic design", "Product & interface design", "Website or app development", "AI, real-time, GIS or 3D", "Several services / still deciding"],
      placeholder: "Choose a service",
      brief: "A little about your project",
      hint: "This opens a draft in your email app so you can review it before sending.",
      submit: "Open email draft",
      subject: "New project for KERN",
    },
    footer: { description: "Independent design & engineering studio", rights: "KERN Studio", top: "Back to top" },
  },
  fa: {
    metadata: {
      title: "استودیو کرن | طراحی و مهندسی نرم‌افزار",
      description: "استودیو مستقل طراحی هویت بصری، طراحی محصول و توسعه نرم‌افزار. از اولین طرح تا محصول آماده استفاده.",
    },
    nav: { services: "خدمات", work: "نمونه‌کارها", process: "روند همکاری", contact: "شروع پروژه", open: "باز کردن منو", close: "بستن منو", skip: "رفتن به محتوا", home: "صفحه اصلی استودیو کرن" },
    hero: {
      label: "استودیو مستقل طراحی و مهندسی",
      headline: ["با فکر طراحی می‌کنیم.", "با دقت می‌سازیم."],
      summary: "از لوگو و هویت برند تا طراحی و ساخت وب‌سایت و اپلیکیشن، ایده‌تان را به محصول قابل استفاده تبدیل می‌کنیم.",
      work: "دیدن نمونه‌کارها",
      explore: "آشنایی با استودیو",
      pause: "توقف انیمیشن",
      play: "پخش انیمیشن",
    },
    services: {
      label: "خدمات",
      title: "از هویت برند تا زیرساخت نرم‌افزار.",
      summary: "هویت بصری برند، تجربه کار با محصول و مهندسی نرم‌افزار را در یک استودیو کنار هم انجام می‌دهیم.",
      items: [
        { id: "brand", title: "هویت بصری و طراحی گرافیک", body: "برای برند شما زبانی بصری طراحی می‌کنیم که در رسانه‌های دیجیتال و چاپی یکپارچه بماند.", list: ["طراحی لوگو و هویت بصری", "طراحی کاتالوگ، بروشور و اقلام چاپی", "گرافیک کمپین و شبکه‌های اجتماعی"] },
        { id: "product", title: "طراحی محصول و رابط کاربری", body: "تجربه کار با محصول را از اولین برخورد تا کارهایی که کاربران هر روز انجام می‌دهند طراحی می‌کنیم.", list: ["تحقیق کاربر، مسیر کاربری و پروتوتایپ", "طراحی رابط واکنش‌گرا برای وب و موبایل", "طراحی دیزاین سیستم"] },
        { id: "engineering", title: "مهندسی نرم‌افزار", body: "محصول وب یا موبایل را می‌سازیم، راه‌اندازی می‌کنیم و با زیرساخت و مستندات تحویل می‌دهیم.", list: ["Next.js، React Native و Python", "ویدئو و داده بلادرنگ با WebRTC", "اتوماسیون هوش مصنوعی، نقشه وب و سه‌بعدی تعاملی"] },
      ],
    },
    work: {
      label: "نمونه‌کارهای منتخب",
      title: "محصولاتی که ساخته‌ایم.",
      summary: "منتخبی از پروژه‌های آیسان زینالوند، مهندس نرم‌افزار استودیو کرن.",
      portfolio: "پورتفولیوی آیسان",
      illustrations: ["تصویرسازی رابط کاربری", "تصویرسازی رابط کاربری", "تصویرسازی نقشه توپوگرافی"],
      items: [
        { ...projects[0], category: "اپلیکیشن موبایل · طراحی محصول", body: "برنامه‌ریز شخصی دوزبانه برای کارها، عادت‌ها و اهداف که داده‌ها را روی دستگاه نگه می‌دارد.", action: "دیدن در پورتفولیو" },
        { ...projects[1], category: "دیزاین سیستم · متن‌باز", body: "کتابخانه کامپوننت React با تم قابل تغییر، توکن‌های مشترک و پشتیبانی از رابط راست‌به‌چپ.", action: "باز کردن استوری‌بوک" },
        { ...projects[2], category: "نقشه تحت وب · متن‌باز", body: "پلتفرم اطلاعات مکانی برای مدیریت لایه‌های نقشه، ویرایش عوارض و ردیابی زنده دارایی‌ها.", action: "دیدن Alidade" },
      ],
    },
    process: {
      label: "روند همکاری",
      title: "از اولین گفت‌وگو تا انتشار.",
      summary: "با هم محدوده پروژه را مشخص می‌کنیم، در طول کار پیش‌نمایش می‌دهیم و برای مدیریت محصول بعد از انتشار، تیم شما را آماده می‌کنیم.",
      steps: [
        { title: "تعریف پروژه", body: "درباره نیازها، مخاطبان و معیار موفقیت گفت‌وگو می‌کنیم و روی محدوده، خروجی‌ها و نقاط تحویل به توافق می‌رسیم." },
        { title: "طراحی تجربه", body: "مسیر بصری و جریان‌های اصلی را مشخص می‌کنیم و پیش از ساخت، طرح یا پروتوتایپ را برای دریافت بازخورد به اشتراک می‌گذاریم." },
        { title: "ساخت و تست", body: "محصول را مرحله‌به‌مرحله توسعه می‌دهیم، پیش‌نمایش ارائه می‌کنیم و مسیرهای اصلی کاربران را می‌آزماییم." },
        { title: "انتشار و تحویل", body: "نرم‌افزار را منتشر می‌کنیم یا فایل‌های نهایی طراحی را تحویل می‌دهیم. تصمیم‌ها را مستند می‌کنیم و شیوه مدیریت محصول را به تیم شما نشان می‌دهیم." },
      ],
    },
    contact: {
      label: "تماس",
      title: "با هم پروژه‌تان را شروع کنیم.",
      summary: "بگویید چه چیزی می‌خواهید بسازید و کجا به کمک نیاز دارید. توضیحی کوتاه برای شروع کافی است.",
      button: "نوشتن شرح پروژه",
      copy: "کپی ایمیل",
      copied: "ایمیل کپی شد",
      fallback: "برای کپی، آدرس ایمیل را انتخاب کنید.",
      dialog: "شرح پروژه شما",
      close: "بستن",
      name: "نام شما",
      email: "ایمیل شما",
      service: "چه خدمتی نیاز دارید؟",
      options: ["هویت بصری و طراحی گرافیک", "طراحی محصول و رابط کاربری", "توسعه سایت یا اپلیکیشن", "هوش مصنوعی، بلادرنگ، نقشه یا سه‌بعدی", "چند خدمت یا هنوز مشخص نیست"],
      placeholder: "انتخاب خدمت",
      brief: "کمی درباره پروژه بگویید",
      hint: "یک پیش‌نویس در برنامه ایمیل شما باز می‌شود تا پیش از ارسال آن را مرور کنید.",
      submit: "باز کردن پیش‌نویس ایمیل",
      subject: "پروژه جدید برای استودیو کرن",
    },
    footer: { description: "استودیو مستقل طراحی و مهندسی", rights: "استودیو کرن", top: "بازگشت به بالا" },
  },
} as const;

export type StudioCopy = (typeof copy)[Language];
