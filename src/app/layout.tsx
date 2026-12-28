import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Other Form | Specialty Coffee Roastery",
  description:
    "Small-batch specialty coffee roastery crafting single-origin, botanical infused, and micro-lot reserve beans with warm, deliberate precision.",
  icons: {
    icon: "/images/otherform-favicon.png",
    shortcut: "/images/otherform-favicon.png",
    apple: "/images/otherform-favicon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jakarta.variable}`}>
      <body className="min-h-screen bg-[#F6EFE6] text-[#231A14] selection:bg-[#B8864B]/25 selection:text-[#231A14]">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
