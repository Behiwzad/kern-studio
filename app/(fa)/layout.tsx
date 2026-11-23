import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/vazirmatn";
import "@fontsource-variable/archivo";
import "@fontsource-variable/inter";
import "../globals.css";
import { copy } from "../content";

export const metadata: Metadata = {
  ...copy.fa.metadata,
  icons: { icon: "/icon.svg" },
};

export default function PersianLayout({ children }: { children: ReactNode }) {
  return <html lang="fa" dir="rtl"><body>{children}</body></html>;
}
