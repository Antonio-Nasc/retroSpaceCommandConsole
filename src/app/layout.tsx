import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AETHERIA // Space Tactical Command Console",
  description: "Advanced tactical space exploration, weather telemetry, exoplanet Discovery, and mission launch systems dashboard.",
  authors: [{ name: "Aetheria Command Systems" }],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <div className="crt-monitor">
          <div className="crt-flicker-layer"></div>
          <div className="crt-vignette"></div>
          <div className="vector-grid"></div>
          {children}
        </div>
      </body>
    </html>
  );
}
