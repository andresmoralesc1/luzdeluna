import type { Metadata } from "next";
import { Inter, Playfair_Display, Caveat_Brush, Geist, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const caveatBrush = Caveat_Brush({ subsets: ["latin"], weight: "400", variable: "--font-brush", display: "swap" });
const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Luz de Luna Accesorios",
  description: "Brazaletes acero quirúrgico 316L, relojes cristal mineral y aretes checos",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="es"
      className={cn(
        inter.variable,
        playfair.variable,
        caveatBrush.variable,
        geist.variable,
        instrumentSerif.variable
      )}
    >
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}
