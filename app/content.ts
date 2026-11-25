export type Language = "en" | "fa";

export const email = "aysanzeinalvand@gmail.com";


export const copy = {
  en: {
    metadata: {
      title: "KERN Studio — Design & Software Engineering",
      description: "Independent studio for brand identity, product design and software engineering. From your first sketch to a working product.",
    },
    nav: { services: "Services", process: "Process", contact: "Start a project", open: "Open menu", close: "Close menu", skip: "Skip to content", home: "KERN Studio home" },
    hero: {
      label: "Independent design & engineering studio",
      headline: ["Design with intent.", "Build with depth."],
      summary: "From brand identity and software to interactive 3D, we design and build the work your business needs.",
    },
    services: {
      label: "Services",
      title: "From identity to infrastructure.",
      summary: "One studio for the visual identity, the product experience and the engineering that brings them together.",
      items: [
        { id: "brand", title: "Brand & graphic design", body: "Give your brand a visual identity that holds together across screens and in print.", list: ["Logo & visual identity", "Catalogues, brochures & print", "Motion, video & campaign graphics"] },
        { id: "product", title: "Product & interface design", body: "Shape how people experience your product, from their first visit to the tasks they come back for.", list: ["UX research, flows & prototypes", "Responsive web & mobile UI", "Design systems"] },
        { id: "engineering", title: "Software engineering", body: "Build and launch web and mobile products, with the infrastructure and documentation to run them.", list: ["Next.js, React Native & Python", "Real-time video & data with WebRTC", "n8n, AI agents, CRM & ERP", "Web GIS, interactive 3D & 360° tours"] },
      ],
    },
    process: {
      label: "How we work",
      title: "From the first conversation to launch.",
      summary: "We agree on the brief together, share working previews as the project takes shape and give your team the tools to run it after launch.",
      phase: "Phase",
      steps: [
        { title: "Define the brief", body: "We talk through what you need, who it’s for and how you’ll know it works. Then we agree on scope, deliverables and milestones.", tags: ["Brief", "Scope & deliverables", "Milestones"] },
        { title: "Design the experience", body: "We establish the visual direction, map the key flows and share designs or prototypes for feedback before committing to the build.", tags: ["Visual direction", "Key flows", "Prototype"] },
        { title: "Build and test", body: "We develop the product in working increments, share previews and test the journeys your users depend on.", tags: ["Working previews", "Journey testing", "Iteration"] },
        { title: "Launch and hand over", body: "We deploy the software or prepare final design files, document the decisions and walk your team through what it needs to manage the work.", tags: ["Deployment", "Documentation", "Team walkthrough"] },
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
      meta: ["Brand & graphic design", "Product & interface", "Software engineering"],
      languages: "We work in any language",
    },
    footer: { description: "Independent design & engineering studio", rights: "KERN Studio", top: "Back to top" },
  },
  fa: {
    metadata: {
      title: "استودیو کرن | طراحی و مهندسی نرم‌افزار",
      description: "استودیو مستقل طراحی هویت بصری، طراحی محصول و توسعه نرم‌افزار. از اولین طرح تا محصول آماده استفاده.",
    },
    nav: { services: "خدمات", process: "روند همکاری", contact: "شروع پروژه", open: "باز کردن منو", close: "بستن منو", skip: "رفتن به محتوا", home: "صفحه اصلی استودیو کرن" },
    hero: {
      label: "استودیو مستقل طراحی و مهندسی",
      headline: ["با فکر طراحی می‌کنیم.", "با دقت می‌سازیم."],
      summary: "در کرن، از هویت بصری و توسعه‌ی نرم‌افزار تا بازسازی سه‌بعدی و تور ۳۶۰ درجه، ایده‌تان را به تجربه‌ای قابل استفاده تبدیل می‌کنیم.",
    },
    services: {
      label: "خدمات",
      title: "از هویت برند تا زیرساخت نرم‌افزار.",
      summary: "هویت بصری برند، تجربه کار با محصول و مهندسی نرم‌افزار را در یک استودیو کنار هم انجام می‌دهیم.",
      items: [
        { id: "brand", title: "هویت بصری و طراحی گرافیک", body: "برای برند شما زبانی بصری طراحی می‌کنیم که در رسانه‌های دیجیتال و چاپی یکپارچه بماند.", list: ["طراحی لوگو و هویت بصری", "طراحی کاتالوگ، بروشور و اقلام چاپی", "موشن‌گرافیک، ویدئو و طراحی کمپین"] },
        { id: "product", title: "طراحی محصول و رابط کاربری", body: "تجربه کار با محصول را از اولین برخورد تا کارهایی که کاربران هر روز انجام می‌دهند طراحی می‌کنیم.", list: ["تحقیق کاربر، مسیر کاربری و پروتوتایپ", "طراحی رابط واکنش‌گرا برای وب و موبایل", "طراحی دیزاین سیستم"] },
        { id: "engineering", title: "مهندسی نرم‌افزار", body: "محصول وب یا موبایل را می‌سازیم، راه‌اندازی می‌کنیم و با زیرساخت و مستندات تحویل می‌دهیم.", list: ["Next.js، React Native و Python", "ویدئو و داده بلادرنگ با WebRTC", "اتوماسیون n8n، ایجنت هوش مصنوعی، CRM و ERP", "نقشه وب، سه‌بعدی تعاملی و تور ۳۶۰ درجه"] },
      ],
    },
    process: {
      label: "روند همکاری",
      title: "از اولین گفت‌وگو تا انتشار.",
      summary: "با هم محدوده پروژه را مشخص می‌کنیم، در طول کار پیش‌نمایش می‌دهیم و برای مدیریت محصول بعد از انتشار، تیم شما را آماده می‌کنیم.",
      phase: "مرحله",
      steps: [
        { title: "تعریف پروژه", body: "درباره نیازها، مخاطبان و معیار موفقیت گفت‌وگو می‌کنیم و روی محدوده، خروجی‌ها و نقاط تحویل به توافق می‌رسیم.", tags: ["شرح پروژه", "محدوده و خروجی‌ها", "نقاط تحویل"] },
        { title: "طراحی تجربه", body: "مسیر بصری و جریان‌های اصلی را مشخص می‌کنیم و پیش از ساخت، طرح یا پروتوتایپ را برای دریافت بازخورد به اشتراک می‌گذاریم.", tags: ["مسیر بصری", "جریان‌های کاربری", "پروتوتایپ"] },
        { title: "ساخت و تست", body: "محصول را مرحله‌به‌مرحله توسعه می‌دهیم، پیش‌نمایش ارائه می‌کنیم و مسیرهای اصلی کاربران را می‌آزماییم.", tags: ["پیش‌نمایش مرحله‌ای", "تست مسیرهای اصلی", "اصلاح و بهبود"] },
        { title: "انتشار و تحویل", body: "نرم‌افزار را منتشر می‌کنیم یا فایل‌های نهایی طراحی را تحویل می‌دهیم. تصمیم‌ها را مستند می‌کنیم و شیوه مدیریت محصول را به تیم شما نشان می‌دهیم.", tags: ["انتشار", "مستندات", "آموزش تیم"] },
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
      meta: ["هویت بصری و گرافیک", "طراحی محصول", "مهندسی نرم‌افزار"],
      languages: "به هر زبانی کار می‌کنیم",
    },
    footer: { description: "استودیو مستقل طراحی و مهندسی", rights: "استودیو کرن", top: "بازگشت به بالا" },
  },
} as const;

export type StudioCopy = (typeof copy)[Language];
