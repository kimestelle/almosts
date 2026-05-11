import type { Metadata } from "next";
import { Bonbon, Hanken_Grotesk } from "next/font/google";
import "./globals.css";

const bonbon = Bonbon({
  subsets: ["latin"],
  variable: "--font-bonbon",
  weight: "400",
});

const hankenGrotesk = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-hanken-grotesk",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "almosts",
  description: "almosts",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bonbon.variable} ${hankenGrotesk.variable} h-full antialiased`}
    >
      <body className="h-full overflow-hidden">{children}</body>
    </html>
  );
}
