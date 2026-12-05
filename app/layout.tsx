import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Noto_Sans_Tirhuta } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/navigation/Navbar";
import MobileBottomNav from "@/components/navigation/MobileBottomNav";
import { AuthProvider } from "@/context/AuthContext";
import { WishlistProvider } from "@/context/WishlistContext";
import Footer from "@/components/navigation/Footer";
import { Toaster } from "@/components/ui/sonner";
import ScrollProgress from "@/components/motion/ScrollProgress";
import ScrollToTop from "@/components/navigation/ScrollToTop";
import Script from "next/script";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

const notoSansTirhuta = Noto_Sans_Tirhuta({
  weight: "400",
  subsets: ["tirhuta"],
  variable: "--font-tirhuta",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#09090b",
};

export const metadata: Metadata = {
  title: "MaithilHaat — Curated Mithila Art & Artisan Storefront",
  description:
    "Handcrafted Madhubani paintings, Maithil textiles, bamboo & sikki decor, and traditional crafts direct from Bihar.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} ${notoSansTirhuta.variable} min-h-screen bg-[#09090b] text-zinc-100 antialiased selection:bg-indigo-500/30 selection:text-indigo-200`}
      >
        <AuthProvider>
          <WishlistProvider>
            <div className="relative flex min-h-screen flex-col pb-16 lg:pb-0">
              <ScrollProgress />
              <ScrollToTop />
              <Navbar />
              <div className="flex flex-1 flex-col">
                <div className="flex-1">{children}</div>
              </div>
              <Footer />
              <MobileBottomNav />
              <Toaster position="top-center" />
            </div>
          </WishlistProvider>
        </AuthProvider>
        <Script
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
