import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MoodDock FM",
  description: "A local AI music radio dock that adapts to mood, weather, time, and feedback."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
