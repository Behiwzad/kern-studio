import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/vazirmatn";
import "@fontsource-variable/archivo";
import "@fontsource-variable/inter";
import "../globals.css";
import { copy } from "../content";

export const metadata: Metadata = {
  ...copy.en.metadata,
  icons: { icon: "/icon.svg" },
};

export default function EnglishLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
