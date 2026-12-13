import "./globals.css";
import { Bricolage_Grotesque, IBM_Plex_Sans } from "next/font/google";
import ViewportFix from "@/components/ViewportFix";

const display = Bricolage_Grotesque({ subsets: ["latin"], weight: ["500", "700", "800"], display: "swap", variable: "--font-display" });
const body = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], display: "swap", variable: "--font-body" });

export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#f2f0eb" };

const title = "North Room Studio: selected work";
const description = "A small design and build studio. Websites, apps and 3D on the web.";

export const metadata = {
  title,
  description,
  openGraph: { title, description, type: "website", siteName: "North Room Studio" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <ViewportFix />
        {children}
      </body>
    </html>
  );
}
