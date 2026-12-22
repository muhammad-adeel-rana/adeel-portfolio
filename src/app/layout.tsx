import localFont from "next/font/local";

import Link from "next/link";
import { Header, Tools } from "../controls";
import { canNotifyOwner } from "../credentials";
import { ResumeProvider } from "../resume";
import { profile as p, github } from "../data";
import "./globals.css";
// The Latin subset keeps the headline and portrait from competing with a full font download.
const GeistSans = localFont({
  src: "../../node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const GeistMono = localFont({
  src: "../../node_modules/geist/dist/fonts/geist-mono/GeistMono-Variable.woff2",
  variable: "--font-geist-mono",
  weight: "100 900",
  preload: false,
});
const display = localFont({
  src: "../../node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2",
  variable: "--font-display",
  weight: "400",
});
const handwriting = localFont({
  src: "../../node_modules/@fontsource-variable/caveat/files/caveat-latin-wght-normal.woff2",
  variable: "--font-pen",
  preload: false,
  weight: "400 700",
});
const heading = localFont({
  src: "../../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2",
  variable: "--font-heading",
  preload: false,
  weight: "200 800",
});
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={[GeistSans, GeistMono, heading, display, handwriting]
        .map((f) => f.variable)
        .join(" ")}
    >
      <body id="top">
        <a className="skip" href="#main">
          Skip to content
        </a>
        <ResumeProvider canNotify={canNotifyOwner()}>
          <Header />
          <main id="main">{children}</main>
          <footer className="wrap flex flex-wrap items-center gap-6">
            <span>
              © {new Date().getFullYear()} {p.name} · {p.role}
            </span>
            <a href={github}>GitHub</a>
            <a href={p.linkedin}>LinkedIn</a>
            <a href={"mailto:" + p.email}>Email</a>
            <Link href="/projects">Projects</Link>
            <a href="#top">Back to top ↑</a>
          </footer>
          <Tools />
        </ResumeProvider>
      </body>
    </html>
  );
}
