import type { Metadata } from "next";
import { ArticleHero, PageShell } from "@/app/components/PageShell";
import { site } from "@/app/lib/site";

export const metadata: Metadata = { title: "Phlox privacy policy", description: "Phlox doesn’t collect, store or share any of your data. Everything stays on your iPhone.", alternates: { canonical: "/apps/phlox/privacy" } };

export default function PhloxPrivacy() {
  return <PageShell accent="phlox">
    <ArticleHero title="Privacy policy." intro={`Phlox, by ${site.legalName}. Last updated December 6, 2026.`} />
    <article className="article-body wrap policy-copy">
      <p className="callout"><strong>Short version:</strong> Phlox doesn’t collect, store or share any of your data. Everything stays on your iPhone.</p>
      <p>This policy covers Phlox and every edition of it published by {site.legalName} on the App Store.</p>
      <h2>What stays on your device</h2><p>Phlox keeps a few things on your iPhone so the game works the way you expect: your scores and stats, your saved game, your settings, and anything you choose to enter to personalize it (a name, a birthday, an anniversary and card messages). None of it is sent to us or to anyone else. Deleting the app deletes all of it.</p>
      <h2>What we collect</h2><p>Nothing. Phlox has no accounts, no ads, no analytics and no tracking, and it doesn’t connect to any servers of ours.</p>
      <h2>Tips</h2><p>Phlox has an optional tip jar. Tips are processed entirely by Apple through the App Store. We never see your payment details, and <a href="https://www.apple.com/legal/privacy/">Apple’s own privacy policy</a> applies to those purchases.</p>
      <h2>Children</h2><p>Phlox is suitable for all ages and collects no information from anyone, including children.</p>
      <h2>Changes</h2><p>If this policy ever changes, we’ll update this page and the date above.</p>
      <h2>Contact</h2><p>Questions? Email <a href={`mailto:${site.email}`}>{site.email}</a>.</p>
    </article>
  </PageShell>;
}
