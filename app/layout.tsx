import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Melbon Blog",
  description: "Movie reviews and everyday notes in a sharp monochrome journal."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
