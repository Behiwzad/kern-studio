import { sitePath } from "../site-path";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "../globals.css";
import { copy } from "../content";
import { ThemeScript } from "../theme-script";

export const metadata: Metadata = {
  ...copy.en.metadata,
  icons: { icon: sitePath("/icon.svg") },
};

export const viewport: Viewport = {
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#f3f6fb" }, { media: "(prefers-color-scheme: dark)", color: "#060a12" }],
};

export default function EnglishLayout({ children }: { children: ReactNode }) {
  return <html lang="en" suppressHydrationWarning><head><ThemeScript /></head><body suppressHydrationWarning>{children}</body></html>;
}
