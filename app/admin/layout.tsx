import type { ReactNode } from "react";
import type { Metadata } from "next";
import { BRAND_NAME } from "@/lib/brand";
import "../globals.css";
import "../journal.css";
import "./studio.css";

export const metadata: Metadata = {
  title: "Panel del blog | " + BRAND_NAME,
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false, noimageindex: true } }
};
export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="es"><body>{children}</body></html>;
}
