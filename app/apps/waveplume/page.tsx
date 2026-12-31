import type { Metadata } from "next";
import { SafeLink as Link } from "@/app/components/SafeLink";
import { PageShell } from "@/app/components/PageShell";
import { ScreenshotGallery } from "@/app/components/ScreenshotGallery";
import { links, releaseStatus, site } from "@/app/lib/site";

export const metadata: Metadata = {
  title: "WavePlume — Private on-device AI meeting transcription",
  description: "Record and transcribe meetings on your Mac, Windows PC or iPhone with on-device AI. No meeting bot, account, or subscription. Online summaries are optional.",
  alternates: { canonical: "/apps/waveplume" },
  openGraph: { images: ["/apps/waveplume/hero-windows-transcript-20260907.webp"] },
  twitter: { card: "summary_large_image", images: ["/apps/waveplume/hero-windows-transcript-20260907.webp"] },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: "WavePlume",
      applicationCategory: "BusinessApplication",
      operatingSystem: "macOS, Windows 10, Windows 11",
      description: "Private meeting recording with on-device AI transcription (Whisper), and on Mac, on-device or optional online meeting summaries.",
      offers: { "@type": "Offer", price: "14.99", priceCurrency: "USD" },
      publisher: { "@type": "Organization", name: site.legalName, url: site.url },
      url: "https://shrpware.com/apps/waveplume",
      image: "https://shrpware.com/apps/waveplume/hero-windows-transcript-20260907.webp",
    },
    ...(releaseStatus.waveplumeIphoneReady ? [{
      "@type": "SoftwareApplication",
      name: "WavePlume: Meeting Notes",
      applicationCategory: "BusinessApplication",
      operatingSystem: "iOS 18 or later (iPhone)",
      description: "Meeting recording and on-device transcription on iPhone, with on-device summaries on compatible devices or optional online summaries.",
      offers: { "@type": "Offer", price: "9.99", priceCurrency: "USD" },
      publisher: { "@type": "Organization", name: site.legalName, url: site.url },
      url: "https://shrpware.com/apps/waveplume",
      installUrl: `${site.url}${links.waveplume.iphone}`,
    }] : []),
  ],
};

const features = [
  ["Bot-free recording", "Capture system audio and your microphone without inviting an assistant into the meeting."],
  ["On-device AI transcription", "Turn recordings into searchable text with Whisper, an AI speech model that runs on your computer, instead of uploading audio for processing."],
  ["A library for your meetings", "Keep recordings and transcripts together, browse past sessions, and search meeting names in the Windows library."],
  ["Find the part you need", "Search transcript text and use timestamps to return to the corresponding moment in a recording."],
  ["Correct and export", "Edit a transcript on Windows, save your corrections, and keep text and subtitle files alongside the original media."],
  ["Bring existing recordings", "Import an audio or video file on Windows and transcribe it locally with the same Whisper workflow."],
];

const capabilities = [
  ["Choose sound, picture, or both", "Record computer audio and your microphone, with optional screen or window capture. Use audio only when you just need the conversation."],
  ["Set up a Windows recording quickly", "Choose Quick Note, Standard Meeting, or Archival Quality, then adjust the sources and quality for the meeting."],
  ["Check before you record", "Use the Windows live preview and audio meters to check the selected source before starting a recording."],
  ["Handle pauses in longer meetings", "Windows break-pause controls split a long session into parts while keeping its recordings and transcript associated with the meeting."],
  ["Choose speed or accuracy", "Select a local transcription quality tier on Windows. Larger models take more time and memory; each model downloads on first use."],
  ["Keep a folder you can open", "Choose your Windows recording library location, open session folders in Explorer, and keep your files accessible outside the app."],
];

const macScreenshots = [
  { src: "/apps/waveplume/gallery/mac-ready-20261022.webp", alt: "WavePlume for Mac ready for the next meeting, with Record Setup set to record the meeting automatically, no microphone, Standard quality, and Start by itself off", caption: "Ready for your next meeting", width: 1749, height: 1460, thumbnail: "/apps/waveplume/gallery/mac-ready-20261022-thumb.webp" },
  { src: "/apps/waveplume/gallery/mac-transcript-20261022.webp", alt: "WavePlume for Mac displaying a fictional client kickoff transcript, transcribed locally with Whisper, with clickable timestamps, search, and Email, Copy, Save As, and Edit controls", caption: "Read and search the transcript", width: 1749, height: 1460, thumbnail: "/apps/waveplume/gallery/mac-transcript-20261022-thumb.webp" },
  { src: "/apps/waveplume/gallery/mac-summary-20261022.webp", alt: "WavePlume for Mac displaying a summary of the fictional client kickoff, written by WavePlume’s internal model, with an overview, decisions, action items, and open questions", caption: "A summary written on your Mac", width: 1749, height: 1460, thumbnail: "/apps/waveplume/gallery/mac-summary-20261022-thumb.webp" },
  { src: "/apps/waveplume/gallery/mac-sessions-20261022.webp", alt: "WavePlume for Mac Sessions and Tools library containing five fictional meetings, with playback, transcript, summary, trim, and export audio controls for the selected session", caption: "Keep your meetings together", width: 1749, height: 1460, thumbnail: "/apps/waveplume/gallery/mac-sessions-20261022-thumb.webp" },
  { src: "/apps/waveplume/gallery/mac-settings-20261022.webp", alt: "WavePlume for Mac Settings on the Recording tab, with the recording library folder and options for recording mode, source, video size and quality, audio quality, frame rate, and microphone", caption: "Set the source and quality once", width: 1366, height: 1460, thumbnail: "/apps/waveplume/gallery/mac-settings-20261022-thumb.webp" },
];

const screenshots = [
  { src: "/apps/waveplume/gallery/windows-transcript-20260907.webp", alt: "WavePlume for Windows displaying a fictional product planning transcript with clickable timestamps, search, and edit controls", caption: "Find the words you need", width: 1920, height: 1080, thumbnail: "/apps/waveplume/gallery/windows-transcript-20260907-thumb.webp" },
  { src: "/apps/waveplume/gallery/windows-record-20260907.webp", alt: "WavePlume recording setup with Quick Note, Standard Meeting, and Archival Quality presets", caption: "Set up your next recording", width: 1920, height: 1080, thumbnail: "/apps/waveplume/gallery/windows-record-20260907-thumb.webp" },
  { src: "/apps/waveplume/gallery/windows-library-20260907.webp", alt: "WavePlume Windows session library containing five fictional meetings", caption: "Keep your meetings together", width: 1920, height: 1080, thumbnail: "/apps/waveplume/gallery/windows-library-20260907-thumb.webp" },
  { src: "/apps/waveplume/gallery/windows-edit-20260907.webp", alt: "WavePlume transcript editor with a fictional meeting transcript and Save and Cancel controls", caption: "Correct and save your transcript", width: 1920, height: 1080, thumbnail: "/apps/waveplume/gallery/windows-edit-20260907-thumb.webp" },
];

function StoreLinks({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`store-link-group${compact ? " store-link-group-compact" : ""}`}>
      <div className="store-actions" aria-label="Get WavePlume">
        <Link className="store-button store-button-primary" href={links.waveplume.mac}><strong>Mac App Store</strong><span>$14.99 once</span><i aria-hidden="true">↗</i></Link>
        <Link className="store-button" href={links.waveplume.windows}><strong>Microsoft Store</strong><span>$14.99 once</span><i aria-hidden="true">↗</i></Link>
        {releaseStatus.waveplumeIphoneReady && <Link className="store-button store-button-iphone" href={links.waveplume.iphone}><strong>iPhone App Store</strong><span>WavePlume: Meeting Notes · $9.99 once</span><i aria-hidden="true">↗</i></Link>}
      </div>
      <p className="direct-download">{releaseStatus.waveplumeTrialReady ? <Link href={links.waveplume.trial}>Try 14 days on Windows <span aria-hidden="true">↓</span></Link> : "New Windows trial coming"}</p>
    </div>
  );
}

export default function WavePlumePage() {
  return (
    <PageShell accent="waveplume">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="product-hero product-hero-waveplume wrap">
        <div className="product-hero-copy">
          <div className="app-title-lockup">
            <img src="/apps/waveplume/app-assets/png/waveplume-128.png" alt="" />
            <h1>WavePlume</h1>
          </div>
          <h2>Your meetings, recorded and transcribed by AI on your device.</h2>
          <p>Capture the conversation and turn it into searchable text with on-device AI on Mac, Windows, or iPhone. No meeting bot, WavePlume account, or subscription. Recording and transcription stay on your device. Online summaries are optional.</p>
          <StoreLinks />
          <p className="fine-print">Separate purchases for each platform. Prices shown in USD.</p>
        </div>
        <div className="product-hero-debugger product-hero-waveplume-screen"><figure><img src="/apps/waveplume/hero-windows-transcript-20260907.webp" alt="WavePlume on Windows showing a sample meeting transcript with timestamps and editing tools" width={1424} height={861} fetchPriority="high" /></figure></div>
      </section>

      {releaseStatus.waveplumeIphoneReady && <section className="content-section wrap" aria-labelledby="waveplume-iphone">
        <div className="section-heading" data-arrival><h2 id="waveplume-iphone">WavePlume in your pocket.</h2><p>WavePlume: Meeting Notes for iPhone · iOS 18 or later · $9.99 once</p></div>
        <div className="feature-card-grid" data-arrival>
          <article><h3>Record wherever you meet</h3><p>Record with your iPhone microphone, even with the screen locked. Import audio, flag moments, search and edit transcripts, then export your notes. It does not record a call on the same iPhone.</p></article>
          <article><h3>Transcribe on your iPhone</h3><p>Uses Apple’s on-device speech recognition on iOS 26 in supported languages, or Whisper in English on iOS 18–25 after a one-time model download.</p></article>
          <article><h3>Summaries when you need them</h3><p>Compatible iPhones (iPhone 15 Pro or later) can summarize on-device using supported settings or WavePlume’s Compact model. On older iPhones, summaries require the optional online service Groq and your own API key; WavePlume asks before sending a transcript.</p></article>
        </div>
        <div className="inline-actions"><Link className="button button-primary" href={links.waveplume.iphone}>Get Meeting Notes for iPhone ↗</Link><Link className="text-link" href="/apps/waveplume/privacy">Privacy details →</Link></div>
      </section>}

      <section className="content-section wrap">
        <div className="section-heading" data-arrival><h2>From conversation to words you can use on desktop.</h2></div>
        <div className="feature-card-grid" data-arrival>
          {features.map(([title, body]) => <article key={title}><h3>{title}</h3><p>{body}</p></article>)}
        </div>
      </section>

      <section className="content-section wrap">
        <div className="section-heading" data-arrival><h2>The controls behind a useful desktop recording.</h2></div>
        <ol className="workflow-list" data-arrival>{capabilities.map(([title, body]) => <li key={title}><h3>{title}</h3><p>{body}</p></li>)}</ol>
      </section>

      <section className="gallery-section platform-gallery-section wrap">
        <div className="section-heading" data-arrival><h2>See the Mac and Windows workflows.</h2></div>
        <div className="platform-gallery-group" data-arrival aria-labelledby="waveplume-mac-gallery">
          <div className="platform-gallery-heading"><div><h3 id="waveplume-mac-gallery">Record. Transcribe. Summarize.</h3><p>The Mac edition, version 1.5.0, shown with fictional meeting content.</p></div></div>
          <ScreenshotGallery items={macScreenshots} label="WavePlume for Mac" layout="featured" />
        </div>
        <div className="platform-gallery-group" data-arrival aria-labelledby="waveplume-windows-gallery">
          <div className="platform-gallery-heading"><div><h3 id="waveplume-windows-gallery">Record. Find. Revisit.</h3><p>The Windows edition, shown with fictional meeting content.</p></div></div>
          <ScreenshotGallery items={screenshots} label="WavePlume for Windows" layout="featured" />
        </div>
      </section>

      <section className="comparison-section wrap">
        <div className="section-heading" data-arrival><h2>How WavePlume compares with cloud meeting bots.</h2></div>
        <div className="comparison-table" data-arrival role="table" aria-label="WavePlume and cloud meeting bot comparison">
          <div className="comparison-row comparison-head" role="row"><span>Capability</span><strong>WavePlume</strong><span>Typical cloud bot</span></div>
          <div className="comparison-row" role="row"><span>Joins the call</span><strong>No</strong><span>Usually</span></div>
          <div className="comparison-row" role="row"><span>Audio processing</span><strong>On your device</strong><span>Remote servers</span></div>
          <div className="comparison-row" role="row"><span>Account required</span><strong>No</strong><span>Usually</span></div>
          <div className="comparison-row" role="row"><span>Pricing</span><strong>$14.99 desktop; $9.99 iPhone</strong><span>Often recurring</span></div>
        </div>
        <Link className="text-link" href="/compare/waveplume-vs-cloud-meeting-bots">Read the full comparison →</Link>
      </section>

      <section className="faq-section wrap">
        <div className="section-heading" data-arrival><h2>Frequently asked questions.</h2></div>
        <div className="faq-list" data-arrival>
          <details><summary>Does WavePlume use AI?</summary><p>Yes, on your device. Transcription uses Whisper on Mac and Windows, and Apple’s on-device speech recognition on iOS 26 or Whisper on iOS 18–25 on iPhone. On Mac, WavePlume’s built-in AI model writes meeting summaries locally by default; you can choose Apple Intelligence or an online service with your own key. On iPhone, local summaries depend on your device and software; Groq is optional and requires your own key. The app asks before sending the transcript to an online summary service.</p></details>
          <details><summary>Does WavePlume upload my meeting audio?</summary><p>No. Recording and transcription happen locally. An internet connection is needed to download a selected speech model before its first use. On Mac and iPhone, a transcript may go to an online summary service only if you choose one and give permission. Optional connected features and content you choose to share may also use the network. See the <Link href="/apps/waveplume/privacy">privacy policy</Link>.</p></details>
          <details><summary>Can I edit and reuse a transcript?</summary><p>Yes. On Windows, search the transcript, correct its text, and save your changes. Transcription produces text and SRT subtitle files; timestamp links can return you to the source recording when that media is present.</p></details>
          <details><summary>Are the Mac and Windows editions identical?</summary><p>Both provide local recording and Whisper transcription. The screenshots on this page show each edition separately, and the detailed controls listed above describe the Windows edition; platform interfaces and individual tools differ.</p></details>
          <details><summary>Is the trial really 14 days?</summary><p>Yes. The Windows trial gives you 14 days to test the workflow before buying through the Microsoft Store.</p></details>
          <details><summary>Can I record any meeting?</summary><p>Mac and Windows can capture system and microphone audio. WavePlume: Meeting Notes uses your iPhone microphone and cannot record calls on that same iPhone. You are responsible for following the recording and consent laws that apply to you and the people in the meeting.</p></details>
          <details><summary>Where can I get help?</summary><p>Visit <Link href="/apps/waveplume/support">WavePlume support</Link> or email <a href="mailto:support@shrpware.com">support@shrpware.com</a>.</p></details>
        </div>
      </section>

      <section className="closing-cta wrap" data-arrival><h2>Get WavePlume.</h2><StoreLinks compact /><div className="inline-actions closing-links"><Link className="text-link" href="/apps/waveplume/changelog">Release notes →</Link><Link className="text-link" href="/apps/waveplume/privacy">Privacy →</Link><Link className="text-link" href="/apps/waveplume/support">Support →</Link></div></section>
    </PageShell>
  );
}
