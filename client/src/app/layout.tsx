import type { Metadata } from "next";
import { Orbitron } from "next/font/google";
import "./globals.css";
import TargetCursorLoader from "@/components/TargetCursorLoader";
import Navbar from "@/components/layout/Navbar";
import LenisProvider from "@/components/root/LenisProvider";
import Footer from "@/components/layout/Footer";
import AuthProvider from "@/components/AuthProvider";
import ThemeProvider from "@/components/ThemeProvider";
import { Toaster } from "react-hot-toast";
import { ReactNode } from "react";

const globalFont = Orbitron({
  subsets: ["latin"],
  variable: "--font-orbitron",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_CLIENT_URL || "https://masc-apsit.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  verification: {
    google: "30HlZJIENrDvG-Ga-ypOqLDLpBRQEC_gfMnAxwRUk-k",
  },

  title: {
    default: "MASC APSIT | Maths & Applied Sciences Club",
    template: "%s | MASC APSIT",
  },
  icons: {
    icon: "/favicon.ico",
  },

  description:
    "Maths & Applied Sciences Club at APSIT. Explore mathematics, science, technology, events, workshops, projects, and ideas.",

  applicationName: "MASC WEBSITE",

  authors: [
    {
      name: "Shree Bavachikar",
      url: "https://ssb.is-a.dev",
    },
  ],

  creator: "Shree Bavachikar",
  publisher: "Shree Bavachikar",

  robots: {
    index: true,
    follow: true,
  },

  openGraph: {
    type: "website",
    siteName: "MASC",
    title: "MASC | Maths & Applied Sciences Club",
    description: "Explore mathematics, science, technology, events, workshops, projects, and ideas with MASC.",
    url: SITE_URL,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "MASC | Maths & Applied Sciences Club",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "MASC | Maths & Applied Sciences Club",
    description: "Maths, science, technology, events, workshops, and ideas.",
    images: ["/og-image.png"],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "MASC",
  alternateName: "Maths & Applied Sciences Club",
  url: "https://masc-apsit.vercel.app",
  description:
    "Maths & Applied Sciences Club at APSIT, bringing students together through mathematics, science, technology, events, workshops, and exploration.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="dark" className={`dark ${globalFont.className} ${globalFont.variable}`} suppressHydrationWarning>
      <body className="flex flex-col min-h-screen bg-[var(--background,#020512)] text-[var(--foreground,#ffffff)] overflow-x-hidden transition-colors duration-300">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd),
          }}
        />
        <LenisProvider>
          <Toaster
            position="bottom-right"
            reverseOrder={false}
            toastOptions={{
              duration: 4000,
            }}
          />
          <TargetCursorLoader />
          <AuthProvider>
            <ThemeProvider>
              <Navbar />
              <main className="flex-1 w-full">{children}</main>
              <Footer />
            </ThemeProvider>
          </AuthProvider>
        </LenisProvider>
      </body>
    </html>
  );
}
