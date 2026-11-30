import type { Metadata } from "next";
import { Merriweather, Open_Sans } from "next/font/google";
import { Footer } from "@/components/Footer";
import "./globals.css";

const merriweather = Merriweather({
  variable: "--font-merriweather",
  subsets: ["latin"],
  weight: ["400", "700"],
});
const openSans = Open_Sans({ variable: "--font-open-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Crystal Li",
  description: "Ask a question about Crystal Li and get an answer Crystal wrote.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${merriweather.variable} ${openSans.variable}`}>
      <body className="mx-auto flex min-h-dvh max-w-2xl flex-col px-4">
        {children}
        <Footer />
      </body>
    </html>
  );
}
