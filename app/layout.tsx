import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Luz de Luna Accesorios · Joyería Lunar Minimalista",
  description:
    "Brazaletes en acero quirúrgico 316L, relojería con cristal mineral y joyería ultraligera tejida en mostacilla checa. Santiago de Cali.",
  openGraph: {
    title: "Luz de Luna Accesorios · Joyería Lunar Minimalista",
    description:
      "Brazaletes en acero quirúrgico 316L, relojería con cristal mineral y joyería ultraligera tejida en mostacilla checa.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="es"
      className={cn(
        plusJakarta.variable,
        playfair.variable,
        jetbrainsMono.variable,
        "dark"
      )}
    >
      <body className="min-h-screen bg-[#07080B] font-sans text-[#F3F1EC] antialiased selection:bg-[#C8A464]/30 selection:text-[#F3F1EC]">
        {children}
      </body>
    </html>
  );
}
