import type { Metadata, Viewport } from "next";
import { Archivo, IBM_Plex_Mono, Russo_One } from "next/font/google";
import "./globals.css";
import { basePath } from "@/basePath";
import { Wordmark } from "@/components/Wordmark";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

/** Rounded-square bowls and a tall x-height: the nearest open font to the Fostex logotype. */
const russo = Russo_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-russo",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://zagarzg.github.io/fostex-tape-museum"),
  title: "Fostex Tape Museum",
  description: "Every Fostex open-reel tape recorder from 1981 to 1991, from the A-2 to the G-24S, on one scrolling timeline.",
  openGraph: {
    title: "Fostex Tape Museum",
    description: "Every Fostex open-reel machine from 1981 to 1991, one at a time.",
    type: "website",
    images: ["/images/cutouts/b-16-1400.webp"],
  },
  icons: { icon: `${basePath}/icon.svg` },
};

export const viewport: Viewport = {
  themeColor: "#12100e",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${russo.variable} ${plexMono.variable}`}>
      <body>
        <a
          href="#main"
          className="sr-only z-[70] rounded-full bg-amber px-5 py-3 font-semibold text-ground focus:not-sr-only focus:fixed focus:left-4 focus:top-3"
        >
          Skip to content
        </a>
        <header className="pointer-events-none fixed inset-x-0 top-0 z-40">
          <div className="wrap flex h-16 items-center">
            <a href={`${basePath}/`} className="pointer-events-auto text-xl md:text-2xl" aria-label="Fostex Tape Museum, back to the start">
              <Wordmark compact />
            </a>
          </div>
        </header>
        <main id="main" tabIndex={-1} className="overflow-x-clip focus:outline-none">
          {children}
        </main>
        <div className="grain" aria-hidden="true" />
      </body>
    </html>
  );
}
