import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const viewport: Viewport = {
  themeColor: "#090D16",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "ANDREW PRIME GROUP | Excellence & Integrity • Pre-Owned Luxury Vehicles",
    template: "%s | ANDREW PRIME GROUP",
  },
  description:
    "Premium inspected pre-owned vehicles available for immediate pickup or delivery with low down payments starting at $250, easy approval, and 1-year warranty included.",
  keywords: [
    "Andrew Prime Group",
    "luxury pre-owned vehicles",
    "low down payment cars",
    "used cars USA",
    "easy approval auto financing",
    "verified auto dealership",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "ANDREW PRIME GROUP",
    title: "ANDREW PRIME GROUP | Excellence & Integrity • Drive Today",
    description:
      "Premium inspected pre-owned vehicles ready for immediate pickup or delivery with low down payments and fast, transparent deals.",
    images: [
      {
        url: "/images/kia-k5.jpg",
        width: 1200,
        height: 675,
        alt: "Andrew Prime Group Luxury Automotive Dealership",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ANDREW PRIME GROUP | Excellence & Integrity • Drive Today",
    description:
      "Premium inspected vehicles available for immediate pickup or delivery with low down payments.",
    images: ["/images/kia-k5.jpg"],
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
      <body className="font-sans bg-[#090D16] text-slate-100 antialiased selection:bg-[#DC2626] selection:text-white">
        {children}
      </body>
    </html>
  );
}
