import { Cinzel, Inter } from "next/font/google";
import TopBar from "../components/TopBar.js";
import "./globals.css";

// Cinzel (engraved Roman capitals) for headings, Inter for easy-to-read body text.
const cinzel = Cinzel({ variable: "--font-cinzel", subsets: ["latin"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata = {
  title: "SG First-Timer",
  description: "Plan your first trip to Singapore on a 3D map.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${cinzel.variable} ${inter.variable} h-full antialiased`}>
      <body className="flex h-full flex-col font-sans">
        <TopBar />
        <main className="min-h-0 flex-1">{children}</main>
      </body>
    </html>
  );
}
