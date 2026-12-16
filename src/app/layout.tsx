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
  themeColor: "#0A0B0D",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: siteUrlObj,
  title: {
    default: "CARLOS CLASSIC MOTORS | Vintage & American Muscle Cars • Nationwide",
    template: "%s | CARLOS CLASSIC MOTORS",
  },
  description:
    "Handpicked restored classics and legendary American muscle cars with financing available, certified restorations, and nationwide enclosed delivery.",
  keywords: [
    "Carlos Classic Motors",
    "classic American muscle cars",
    "collector classic cars for sale",
    "1969 Dodge Charger R/T",
    "1967 Shelby GT500",
    "nationwide enclosed classic car delivery",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "CARLOS CLASSIC MOTORS",
    title: "CARLOS CLASSIC MOTORS | Legendary American Muscle. Drive History.",
    description:
      "Handpicked, certified restored classics & American muscle cars ready for nationwide enclosed delivery.",
    images: [
      {
        url: "/images/carlos-hero-showroom.jpg",
        width: 1600,
        height: 760,
        alt: "Carlos Classic Motors Vintage & Muscle Car Gallery",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "CARLOS CLASSIC MOTORS | Legendary American Muscle. Drive History.",
    description:
      "Restored classics and collector American muscle cars with financing and nationwide enclosed delivery.",
    images: ["/images/carlos-hero-showroom.jpg"],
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
      <body className="font-sans bg-[#0A0B0D] text-[#CBD5E1] antialiased selection:bg-[#B91C1C] selection:text-white">
        {children}
      </body>
    </html>
  );
}
