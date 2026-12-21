import type { Metadata } from "next";
import { Archivo_Black, Fraunces, Manrope } from "next/font/google";
import "./globals.css";

const display = Archivo_Black({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const body = Fraunces({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const ui = Manrope({
  subsets: ["latin"],
  variable: "--font-ui",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Dingeman — John Dingeman",
  description:
    "Personal home of John Dingeman: Detroit Tigers card collecting, TigerVault, and useful hobby links.",
  metadataBase: new URL("https://dingeman.com"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${body.variable} ${ui.variable}`}>
        {children}
      </body>
    </html>
  );
}
