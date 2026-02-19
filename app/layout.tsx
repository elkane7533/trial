import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "FixIt – AI Home Repair Diagnostic",
  description:
    "Snap a photo or video of any home issue. Get an AI diagnosis and connect with vetted local pros instantly.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "FixIt",
  },
  formatDetection: { telephone: false },
  openGraph: {
    title: "FixIt – AI Home Repair Diagnostic",
    description: "Snap, diagnose, fix. Your AI-powered home handyman.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#1d4ed8",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
      </head>
      <body className="antialiased bg-gray-50 min-h-screen">
        <Toaster
          position="top-center"
          toastOptions={{
            style: { fontSize: "14px", maxWidth: "340px" },
          }}
        />
        {children}
      </body>
    </html>
  );
}
