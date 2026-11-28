import type { Metadata } from "next";
import { Archivo, DM_Serif_Display, Manrope, Yellowtail } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { CartDrawer } from "@/components/CartDrawer";
import { TripleClickSelect } from "@/components/TripleClickSelect";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

const sans = Manrope({ subsets: ["latin"], variable: "--font-sans", weight: ["300", "400", "500", "600", "700", "800"] });
// Headlines: Archivo, set condensed and heavy, like a team shirt.
const display = Archivo({ subsets: ["latin"], variable: "--font-display", axes: ["wdth"] });
// Serif and script below are only used inside the shirt artwork mockups.
const serif = DM_Serif_Display({ subsets: ["latin"], variable: "--font-serif", weight: "400", style: ["normal", "italic"] });
const script = Yellowtail({ subsets: ["latin"], variable: "--font-script", weight: "400" });

export const metadata: Metadata = {
  title: { default: "WobbleStrong: Own Your Wobble", template: "%s | WobbleStrong" },
  description:
    "Shirts for anyone who has ever stumbled. Which is everybody. From the memoir Still Moving. 25% of profits fund rare disease research.",
  // Pre-launch: keep search engines out. Remove at launch.
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} ${serif.variable} ${script.variable}`}>
      <body>
        <CartProvider>
          <Header />
          <main>{children}</main>
          <Footer />
          <CartDrawer />
          <TripleClickSelect />
        </CartProvider>
      </body>
    </html>
  );
}
