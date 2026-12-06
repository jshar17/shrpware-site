import type { Metadata } from "next";
import { ArticleHero, PageShell } from "@/app/components/PageShell";
import { site } from "@/app/lib/site";

export const metadata: Metadata = { title: "Phlox support", description: "Help with Phlox, a little falling-block game for iPhone: controls, modes, personalizing, saved games, seasonal looks and tips.", alternates: { canonical: "/apps/phlox/support" } };

export default function PhloxSupport() {
  return <PageShell accent="phlox">
    <ArticleHero title="Phlox support." intro={`A little falling-block game, by ${site.legalName}.`} />
    <article className="article-body wrap">
      <p>Need a hand, found a bug, or have an idea? Email <a href={`mailto:${site.email}`}>{site.email}</a> and we’ll get back to you.</p>
      <h2>FAQ</h2>
      <div className="faq-list">
        <details open><summary>How do I play?</summary><p>Drag to move a piece, tap to rotate it, flick down to drop it and flick up to hold it. Fill a row to clear it; clear four at once for a Full Bloom. You can replay the tutorial any time in Settings → Show how to play.</p></details>
        <details><summary>What are the modes?</summary><p>Classic gets a little faster every level. Zen has no game over. Dash is 40 lines against the clock. Blitz is three minutes for as many points as you can get.</p></details>
        <details><summary>How do I change my name, birthday or card messages?</summary><p>Go to Settings → Personalize. You can change your name and dates, add a signature, and rewrite the message on any card.</p></details>
        <details><summary>Will I lose my game if I close the app?</summary><p>No. Phlox saves your game automatically, and you can pick it up from the menu with Continue.</p></details>
        <details><summary>The seasonal look replaced my theme</summary><p>Holiday looks take over for a few days around each holiday. To keep your own theme, turn off Settings → Seasonal looks.</p></details>
        <details><summary>I sent a tip. Did I get anything?</summary><p>Tips are just a thank-you and don’t unlock anything; the whole game is free. Thank you for supporting it!</p></details>
      </div>
    </article>
  </PageShell>;
}
