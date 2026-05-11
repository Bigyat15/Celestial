import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

import prisma from "@/lib/prisma";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await prisma.systemSettings.findUnique({
    where: { id: 1 },
  });

  return {
    title: settings?.storeName || "Celestial Beauty",
    description:
      settings?.description ||
      "Celestial Beauty offers carefully selected skincare and makeup products inspired by effortless beauty and everyday radiance.",
    icons: {
      icon: "/favicon.ico",
      apple: "/icon.png",
    },
  };
}

import ChatWidget from "@/components/chat/ChatWidget";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await prisma.systemSettings.findUnique({
    where: { id: 1 },
  });

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Navbar
          storeName={settings?.storeName}
          announcement={settings?.announcement}
        />
        {children}
        <ChatWidget />
        <Footer
          storeName={settings?.storeName}
          description={settings?.description}
        />
      </body>
    </html>
  );
}
