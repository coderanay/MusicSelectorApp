import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Spotify Music Selector",
  description: "Collaborative music voting using Spotify API",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-spotify-black text-white min-h-screen">
        {children}
      </body>
    </html>
  );
}
