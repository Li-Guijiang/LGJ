import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Noto_Serif_SC } from "next/font/google";
import "./globals.css";
import "highlight.js/styles/vs2015.css";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { ToastProvider } from "@/components/providers/ToastProvider";
import { BackgroundProvider } from "@/components/providers/BackgroundProvider";
import { MusicProvider } from "@/components/providers/MusicProvider";
import { EffectProvider } from "@/components/providers/EffectProvider";
import BackgroundRenderer from "@/components/layout/BackgroundRenderer";
import Navbar from "@/components/layout/Navbar";
import ClientWidgets from "@/components/layout/ClientWidgets";
import ClickEffect from "@/components/ui/ClickEffect";
import RadialMenu from "@/components/ui/RadialMenu";
import MouseTrail from "@/components/ui/MouseTrail";
import SeasonalEffect from "@/components/ui/SeasonalEffect";
import KiraSparkle from "@/components/ui/KiraSparkle";
import WelcomeScreen from "@/components/layout/WelcomeScreen";
import BeianBar from "@/components/layout/BeianBar";
import VisitorTracker from "@/components/layout/VisitorTracker";
import CacheHealer from "@/components/layout/CacheHealer";
import DeveloperAnnouncement from "@/components/developer/DeveloperAnnouncement";
import { siteConfig } from "@/siteConfig";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoSerifSC = Noto_Serif_SC({
  variable: "--font-noto-serif-sc",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const siteUrl = "https://liguijiang.com/dream";
const shareImage = "/dream/images/dream/dreamai-og.png";

export const metadata: Metadata = {
  metadataBase: new URL("https://liguijiang.com"),
  title: {
    default: "Dream · 个人空间",
    template: "%s · Dream Space",
  },
  description: siteConfig.bio,
  applicationName: "Dream Space",
  authors: [{ name: siteConfig.authorName, url: siteConfig.social.github }],
  creator: siteConfig.authorName,
  publisher: siteConfig.authorName,
  keywords: ["李贵江", "Dream", "DreamAI", "LGJ", "AI", "全栈开发", "个人空间", "Skyline Express", "3DGS"],
  alternates: {
    types: {
      "application/rss+xml": "https://liguijiang.com/dream/feed",
    },
  },
  openGraph: {
    type: "website",
    locale: "zh_CN",
    url: siteUrl,
    siteName: "Dream Space",
    title: "Dream · 个人空间",
    description: siteConfig.bio,
    images: [
      {
        url: shareImage,
        width: 1200,
        height: 630,
        alt: "DreamAI · 把想法交给 Dream，让每个灵感都有回响",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Dream · 个人空间",
    description: siteConfig.bio,
    images: [shareImage],
  },
  icons: {
    icon: "/dream/images/dream/dreamai-icon.png",
    apple: "/dream/images/dream/dreamai-icon.png",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#06182f",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-CN"
      className={`${geistSans.variable} ${geistMono.variable} ${notoSerifSC.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col font-sans">
        <ThemeProvider>
          <EffectProvider>
            <WelcomeScreen />
            <BackgroundProvider>
              <MusicProvider>
                <ToastProvider>
                  <BackgroundRenderer />
                  <CacheHealer />
                  <VisitorTracker />
                  <DeveloperAnnouncement />
                  <ClickEffect />
                  <RadialMenu />
                  <MouseTrail />
                  <SeasonalEffect />
                  <KiraSparkle />
                  <Navbar />
                  <main className="flex-1 pt-16">
                    {children}
                  </main>
                  <ClientWidgets />
                  <BeianBar />
                </ToastProvider>
              </MusicProvider>
            </BackgroundProvider>
          </EffectProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
