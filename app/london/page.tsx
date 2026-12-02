import type { Metadata } from "next";
import { Libre_Caslon_Display, Libre_Caslon_Text } from "next/font/google";
import LondonTrip from "./LondonTrip";
import "./london.css";

// A private family page. Nothing links here, it stays out of the sitemap and
// search, and the trip itself only loads after the family passcode
// (see docs/LONDON-TRIP-PAGE.md). Keep trip details out of this code.

const caslonDisplay = Libre_Caslon_Display({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-caslon-display",
  display: "swap",
});

const caslonText = Libre_Caslon_Text({
  weight: ["400", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-caslon-text",
  display: "swap",
});

export const metadata: Metadata = {
  title: { absolute: "London" },
  description: "A family trip page.",
  robots: { index: false, follow: false },
};

export default function LondonPage() {
  return (
    <div className={`${caslonDisplay.variable} ${caslonText.variable}`}>
      <LondonTrip />
    </div>
  );
}
