import type { Metadata } from "next";
import { SafeLink as Link } from "@/app/components/SafeLink";
import { ArticleHero, PageShell } from "@/app/components/PageShell";
import { site } from "@/app/lib/site";

export const metadata: Metadata = { title: "Press kit", description: "Approved descriptions, product facts, screenshots, icons, and contact details for ShrpWare, WavePlume, and DeltaTxt.", alternates: { canonical: "/press" } };

export default function PressPage() {
  return <PageShell><ArticleHero title="ShrpWare press kit." intro="Product descriptions, facts, screenshots, icons, and contact information for coverage and app listings." />
    <article className="article-body wrap press-body">
      <h2>ShrpWare</h2><p><strong>Boilerplate:</strong> {site.legalName} makes WavePlume, a meeting recorder and transcriber, and DeltaTxt, a Mac and Windows text editor, under the {site.name} brand.</p>
      <h2>WavePlume</h2><p><strong>One line:</strong> WavePlume records and transcribes meetings on your device, without a meeting bot, WavePlume account, or subscription. Online summaries are optional.</p><ul><li>macOS and Windows: $14.99 one-time purchase</li><li>iPhone (iOS 18 or later): $9.99 one-time purchase</li><li>14-day standalone Windows trial</li><li>Local audio recording and transcription; see the <Link href="/apps/waveplume/privacy">privacy policy</Link> for optional summaries and network access</li></ul>
      <div className="press-assets"><a href="/apps/waveplume/app-assets/png/waveplume-128.png" download>Download icon</a><a href="/apps/waveplume/hero-windows-transcript-20260907.webp" download>Download product image</a><Link href="/apps/waveplume">Product page</Link></div>
      <h2>DeltaTxt</h2><p><strong>One line:</strong> DeltaTxt is a free text and code workbench built natively for Mac in Swift and available on Windows, with workspace search, comparison, and merge tools.</p><ul><li>macOS 13 or later, Windows 10 and 11</li><li>Native Swift and AppKit Mac edition</li><li>Freeware</li><li>No account, telemetry, advertising, or subscription</li></ul>
      <div className="press-assets"><a href="/apps/deltatxt/icon.png" download>Download icon</a><a href="/apps/deltatxt/gallery/mac-code-editor.webp" download>Download product image</a><Link href="/apps/deltatxt">Product page</Link></div>
      <h2>Contact</h2><p>Send product and press inquiries for {site.legalName} to <a href="mailto:support@shrpware.com">support@shrpware.com</a>.</p>
    </article>
  </PageShell>;
}
