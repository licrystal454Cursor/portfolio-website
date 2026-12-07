import type { Metadata } from "next";
import { IBM_Plex_Mono, Press_Start_2P, VT323 } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const arcade = Press_Start_2P({ variable: "--font-arcade", subsets: ["latin"], weight: "400" });
const pixel = VT323({ variable: "--font-pixel", subsets: ["latin"], weight: "400" });
const plex = IBM_Plex_Mono({ variable: "--font-plex", subsets: ["latin"], weight: ["400", "600"] });

export const metadata: Metadata = {
  title: "Crystal Li",
  description: "Ask a question about Crystal Li and get an answer Crystal wrote.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${arcade.variable} ${pixel.variable} ${plex.variable}`}>
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
