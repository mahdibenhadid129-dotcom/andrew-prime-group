import type { Metadata, Viewport } from "next";
import "./globals.css";

function getSafeSiteUrl(): URL {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || "").trim();
  if (raw) {
    try {
      const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
      return new URL(normalized);
    } catch {
      // Fall through to safe localhost default
    }
  }
  return new URL("http://localhost:3000");
}

const siteUrlObj = getSafeSiteUrl();
const siteUrl = siteUrlObj.toString().replace(/\/$/, "");

export const viewport: Viewport = {
  themeColor: "#0B1014",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: siteUrlObj,
  title: {
    default: "MICHEAL'S AUTO SALES | Affordable Used Cars • Easy Financing",
    template: "%s | MICHEAL'S AUTO SALES",
  },
  description:
    "Quality pre-owned vehicles for a limited budget with low down payments starting at $300, fast & transparent deals, and ready for immediate pickup.",
  keywords: [
    "Micheal's Auto Sales",
    "affordable used cars",
    "low down payment cars",
    "easy auto financing",
    "quality pre-owned pickup trucks and sedans",
    "verified auto dealership",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "MICHEAL'S AUTO SALES",
    title: "MICHEAL'S AUTO SALES | Affordable Cars. Drive Today.",
    description:
      "Handpicked quality pre-owned vehicles with low down payments from $300 and easy approval.",
    images: [
      {
        url: "/images/micheals-hero-showroom.jpg",
        width: 1600,
        height: 760,
        alt: "Micheal's Auto Sales Dealership Showroom",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "MICHEAL'S AUTO SALES | Affordable Cars. Drive Today.",
    description:
      "Quality pre-owned vehicles available for immediate pickup with low down payments from $300.",
    images: ["/images/micheals-hero-showroom.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans bg-[#0B1014] text-[#CBD5E1] antialiased selection:bg-[#059669] selection:text-white">
        {children}
      </body>
    </html>
  );
}
