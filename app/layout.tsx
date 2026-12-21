import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Fraunces, Caveat } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import { CartProvider } from "@/lib/cart-context";
import { CartDrawer } from "@/components/cart-drawer";
import { ScrollToTop } from "@/components/scroll-to-top";
import { PageTransition } from "@/components/page-transition";
import { LeadAttribution } from "@/components/lead-attribution";
import { GoogleTagManager } from "@/components/analytics/google-tag-manager";
import { gtmId } from "@/lib/analytics";
import "./globals.css";

// GA4 runs inside the GTM container (Dec 21). Vercel Analytics stays beside it.
const GTM_ID = gtmId(process.env.NEXT_PUBLIC_GTM_ID);

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://yotravelholic.com";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Serif display font — editorial headlines, stat numbers, card titles
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz"],
});

// Script accent — sparingly: hero tagline, Yolanda signatures, contact tagline
// Caveat: casual/handwritten, truer to the "sharpie on a postcard" vibe in the mockup
const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "Travelholics",
  title: {
    default: "Travelholics | Cruise Planning by Yolanda",
    template: "%s | Travelholics",
  },
  description:
    "Travelholics helps families, couples, and groups plan cruise vacations with expert guidance from Certified Cruise Specialist Yolanda.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Travelholics | Cruise Planning by Yolanda",
    description:
      "Cruise planning support, destination insights, and trusted travel recommendations from Yolanda at Travelholics.",
    url: "/",
    siteName: "Travelholics",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Travelholics | Cruise Planning by Yolanda",
    description:
      "Certified cruise expertise and personalized travel planning for your next getaway.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-video-preview": -1,
      "max-snippet": -1,
    },
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/images/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/images/favicon-64.png", sizes: "64x64", type: "image/png" },
    ],
    shortcut: "/images/favicon-32.png",
    apple: [{ url: "/images/apple-touch-icon-180.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Travelholics",
      url: siteUrl,
      sameAs: [
        "https://www.tiktok.com/@rjsmom1",
        "https://www.instagram.com/yotravelholic",
        "https://www.youtube.com/@yotravelholic",
        "https://www.facebook.com/yotravelholic",
      ],
      founder: {
        "@id": `${siteUrl}/#person`,
      },
    },
    {
      "@type": "Person",
      "@id": `${siteUrl}/#person`,
      name: "Yolanda Harris",
      jobTitle: "Certified Cruise Specialist",
      worksFor: {
        "@id": `${siteUrl}/#organization`,
      },
      url: siteUrl,
      sameAs: [
        "https://www.tiktok.com/@rjsmom1",
        "https://www.instagram.com/yotravelholic",
        "https://www.youtube.com/@yotravelholic",
        "https://www.facebook.com/yotravelholic",
      ],
      description:
        "Yolanda Harris is a Certified Cruise Specialist helping travelers book family, group, and couples cruise vacations.",
    },
    {
      "@type": "Service",
      "@id": `${siteUrl}/#service`,
      name: "Cruise Planning",
      description:
        "Expert cruise planning for families, couples, and groups. Same price as booking direct — no fees.",
      provider: { "@id": `${siteUrl}/#organization` },
      areaServed: "Worldwide",
      serviceType: "Travel Agency",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} ${caveat.variable} antialiased bg-sand`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <CartProvider>
          <PageTransition>
            {children}
          </PageTransition>
          <CartDrawer />
        </CartProvider>
        <ScrollToTop />
        <LeadAttribution />
        <Analytics />
        {GTM_ID ? <GoogleTagManager id={GTM_ID} /> : null}
      </body>
    </html>
  );
}
