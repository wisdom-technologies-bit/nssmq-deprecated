import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import "katex/dist/katex.min.css"
import { Suspense } from "react"
import { Toaster } from "@/components/ui/toaster"
import { SpeedInsights } from "@vercel/speed-insights/next"

export const metadata: Metadata = {
  title: "WCF Mathematics Scholarship Competition 2025 | ₦400,000 Prize Pool",
  description:
    "Join Nigeria's premier mathematics scholarship competition for university students. Compete for ₦400,000 in prizes. Organized by Wisdom Care Foundation.",
  generator: "WCF Scholarship Platform",
  keywords: [
    "mathematics",
    "scholarship",
    "competition",
    "Nigeria",
    "university",
    "students",
    "prizes",
    "WCF",
    "Wisdom Care Foundation",
  ],
  authors: [{ name: "Wisdom Care Foundation" }],
  creator: "Wisdom Care Foundation",
  publisher: "Wisdom Care Foundation",
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || "https://scholarships.care.wisdomdigitaltech.com"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_NG",
    url: "/",
    title: "WCF Mathematics Scholarship Competition 2025",
    description:
      "Join Nigeria's premier mathematics scholarship competition for university students. Compete for ₦400,000 in prizes.",
    siteName: "WCF Scholarship Platform",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "WCF Mathematics Scholarship Competition 2025",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "WCF Mathematics Scholarship Competition 2025",
    description:
      "Join Nigeria's premier mathematics scholarship competition for university students. Compete for ₦400,000 in prizes.",
    images: ["/og-image.jpg"],
    creator: "@WisdomCareFoundation",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "https://care.wisdomdigitaltech.com/logo.png",
    shortcut: "https://care.wisdomdigitaltech.com/logo.png",
    apple: "https://care.wisdomdigitaltech.com/logo.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
  <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <Suspense>{children}</Suspense>
        <Toaster />
        <Analytics />
      </body>
    </html>
  )
}
