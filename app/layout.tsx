import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Cormorant_Garamond } from "next/font/google";
import { Header, Footer } from "../components/shell";
import { business, config, chat } from "../lib/config";
import { RouteTransition } from "../components/route-transition";
import { PersistentStage } from "../components/engine/persistent-stage";
import { PremiumCursor } from "../components/premium-cursor";
import { MobileBottomNav } from "../components/mobile-bottom-nav";
import { PublicChromeOnly } from "../components/public-chrome";
import "./styles.css";

const sans = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-sans", display: "swap" });
const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["italic"], variable: "--font-serif", display: "swap" });

export const metadata: Metadata = {
  title: {default:"Dev Satya | Event Staffing Across Gujarat",template:"%s | Dev Satya"},
  description:"Vadodara-based event staffing for weddings, corporate events, exhibitions and festivals across Gujarat.",
  ...(config.url ? { metadataBase: new URL(config.url), openGraph: { images: ["/logo.jpeg"] } } : {}),
  icons: { icon: "/monogram.webp" }
};
export default async function Layout({children}: {children: React.ReactNode}) {
  const details=await business();
  return <html lang="en" className={`${sans.variable} ${serif.variable}`}><body><PublicChromeOnly><PersistentStage/><PremiumCursor/><Header whatsapp={chat(details.whatsapp)} phone={details.phone} aiEnabled={Boolean(process.env.OPENAI_API_KEY)}/><RouteTransition/></PublicChromeOnly><main id="main" tabIndex={-1}>{children}</main><PublicChromeOnly><Footer email={details.email} phone={details.phone} instagram={details.instagram}/><MobileBottomNav/></PublicChromeOnly></body></html>;
}
