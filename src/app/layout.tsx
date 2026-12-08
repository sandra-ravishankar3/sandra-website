import type { Metadata, Viewport } from "next";
import { Inter_Tight } from "next/font/google";
import SmoothScroll from "@/components/SmoothScroll";
import Dock from "@/components/Dock";
import ScrollMeter from "@/components/ScrollMeter";
import "./globals.css";

const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter-tight",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Sandra Ravishankar",
    template: "%s | Sandra Ravishankar",
  },
  description: "Sandra Ravishankar studies computer science and AI at Duke. Software engineering at Visa, ML research and Pyrovue.",
  openGraph: {
    title: "Sandra Ravishankar",
    description: "Computer science and AI at Duke.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
};

const themeScript = `(function(){try{var t=sessionStorage.getItem('theme');if(t!=='light'&&t!=='dark')t='dark';document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme='dark';}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="dark" className={interTight.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <SmoothScroll />
        {children}
        <ScrollMeter />
        <Dock />
      </body>
    </html>
  );
}
