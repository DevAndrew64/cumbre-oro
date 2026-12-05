import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { OrderProvider } from "@/components/providers/OrderProvider";
import { NoiseOverlay } from "@/components/ui/NoiseOverlay";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://cumbre-oro.vercel.app"),
  title: "Cumbre & Oro — Reserve Coffee Lab | Café de especialidad colombiano",
  description:
    "Micro-lotes colombianos de altura tostados frente a ti en Salento, Quindío. Geisha, Pink Bourbon, Tabi Honey y el Ritual Omakase del café con baristas Q-Grader.",
  keywords: ["café de especialidad", "Salento", "Quindío", "Geisha", "Pink Bourbon", "tostión", "cata de café", "Q-Grader"],
  openGraph: {
    title: "Cumbre & Oro — Reserve Coffee Lab",
    description: "Donde la montaña se vuelve oro. Micro-lotes de altura tostados en vivo.",
    locale: "es_CO",
    type: "website",
    images: [{ url: "https://images.unsplash.com/photo-1545665225-b23b99e4d45e?auto=format&fit=crop&w=1200&q=75", width: 1200, height: 630 }],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#080A09",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-CO" className={`${cormorant.variable} ${jakarta.variable}`}>
      <body className="bg-obsidian text-parchment antialiased">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-gold focus:px-5 focus:py-3 focus:text-obsidian"
        >
          Saltar al contenido
        </a>
        <SmoothScroll>
          <OrderProvider>{children}</OrderProvider>
        </SmoothScroll>
        <NoiseOverlay />
        <Toaster position="bottom-right" toastOptions={{ className: "lux-toast" }} />
      </body>
    </html>
  );
}
