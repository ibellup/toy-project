import type { Metadata } from "next";
import Script from "next/script";
import { Geist, Geist_Mono, IBM_Plex_Sans, Source_Sans_3 } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

const sourceSans3Heading = Source_Sans_3({subsets:['latin'],variable:'--font-heading'});

const ibmPlexSans = IBM_Plex_Sans({subsets:['latin'],variable:'--font-sans'});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "내 마음대로 메모장",
  description: "한 줄 메모를 종류별로 모아 잔디와 트리맵으로 돌아보는 메모장",
  // Opened from the iPhone home screen without the browser bar, so web push can reach it.
  appleWebApp: { capable: true, title: "메모장", statusBarStyle: "default" },
};

// Follow the system color scheme by toggling the `.dark` class the theme tokens use.
const themeScript = `(()=>{const m=matchMedia("(prefers-color-scheme: dark)");const a=()=>document.documentElement.classList.toggle("dark",m.matches);a();m.addEventListener("change",a)})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      suppressHydrationWarning
      className={cn("h-full", "antialiased", geistSans.variable, geistMono.variable, "font-sans", ibmPlexSans.variable, sourceSans3Heading.variable)}
    >
      <body className="min-h-full flex flex-col">
        <Script id="system-theme" strategy="beforeInteractive">
          {themeScript}
        </Script>
        <Toaster>{children}</Toaster>
      </body>
    </html>
  );
}
