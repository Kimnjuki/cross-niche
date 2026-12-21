import type { ReactNode } from 'react';
import { Layout } from '@/components/layout/Layout';
import { SEOHead } from '@/components/seo/SEOHead';
import { PlayerFunnelStrip } from '@/components/navigation/PlayerFunnelStrip';
import { Link } from 'react-router-dom';
import { listReadinessCards } from '@/lib/antiCheat/readinessCards';

const CARDS = listReadinessCards();

function Shell({
  title,
  description,
  url,
  h1,
  children,
}: {
  title: string;
  description: string;
  url: string;
  h1: string;
  children: ReactNode;
}) {
  return (
    <Layout>
      <SEOHead title={title} description={description} url={url} type="website" />
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <h1 className="font-display font-bold text-4xl mb-4">{h1}</h1>
        {children}
        <div className="mt-12">
          <PlayerFunnelStrip current="/" />
        </div>
      </div>
    </Layout>
  );
}

export function PrivacyTools() {
  return (
    <Shell
      title="Tool Privacy for Security Tools | The Grid Nexus"
      description="Plain-language disclosure of what the checkup, scam check, and IOC lookup collect, inspect, store, and never collect."
      url="https://thegridnexus.com/privacy/tools"
      h1="Tool privacy: what our tools collect"
    >
      <p className="text-muted-foreground mb-8">
        This page describes, in plain language, exactly what each security tool does and does not collect, inspect, store, or guarantee.
      </p>
      <h2 className="font-bold text-xl mb-3">Gaming Security Checkup</h2>
      <p className="text-muted-foreground mb-6">
        The checkup processes self-reported answers only. It does not scan your device, connect to your game accounts, or inspect your files. A score is a measure of your self-reported readiness — not a device or account audit.
      </p>
      <h2 className="font-bold text-xl mb-3">Scam check / domain triage</h2>
      <p className="text-muted-foreground mb-6">
        The scam check processes the domain, URL, or message you paste. Parsing happens in your browser; raw messages and full URLs are not persisted to analytics or logs.
      </p>
      <h2 className="font-bold text-xl mb-3">IOC lookup</h2>
      <p className="text-muted-foreground mb-6">
        The IOC lookup sends the indicator you submit to VirusTotal&apos;s public API. Review their terms before relying on results.
      </p>
      <h2 className="font-bold text-xl mb-3">What we never collect</h2>
      <ul className="list-disc list-inside text-muted-foreground mb-6 space-y-1">
        <li>Game account passwords</li>
        <li>Multi-factor or recovery codes</li>
        <li>Session cookies or tokens</li>
        <li>Crypto wallet seed phrases</li>
      </ul>
      <h2 className="font-bold text-xl mb-3">Storage and retention</h2>
      <p className="text-muted-foreground">
        Signed-in checkup answers are stored against your account so you can re-check your progress. Anonymous sessions expire. AI is not used to process tool inputs.
      </p>
    </Shell>
  );
}

export function EditorialStandards() {
  return (
    <Shell
      title="Editorial Standards | The Grid Nexus"
      description="How The Grid Nexus sources, labels, reviews, and corrects security guidance — evidence labels, confidence, official links only, no sentiment-derived grades."
      url="https://thegridnexus.com/editorial-standards"
      h1="Editorial standards"
    >
      <ul className="list-disc list-inside text-muted-foreground mb-8 space-y-2">
        <li><strong>Official links only.</strong> We link to a platform&apos;s official support/security pages; we never invent a support URL.</li>
        <li><strong>Evidence labels.</strong> Claims carry a source type and a confidence level.</li>
        <li><strong>Review dates.</strong> Official links and capability claims carry a verification date. Stale items are marked or removed.</li>
        <li><strong>No sentiment-derived grades.</strong> Game security grades are document-based guidance, not a safety certification.</li>
        <li><strong>Unverified is labeled.</strong> Speculation and watchlist items are labeled as such.</li>
        <li><strong>Corrections are public.</strong> Corrections are dated and linked from affected pages.</li>
      </ul>
      <h2 className="font-bold text-xl mb-3">How a page is reviewed</h2>
      <p className="text-muted-foreground mb-4">
        Player-facing security pages are checked against official platform documentation before they are treated as current. If a support URL moves, the page is updated and the old URL is not left in place.
      </p>
      <p className="text-muted-foreground">
        Dated corrections live on the <Link to="/corrections" className="text-tech hover:underline">corrections page</Link>. Vulnerability reports for this website go to <Link to="/security-disclosure" className="text-tech hover:underline">security disclosure</Link>.
      </p>
    </Shell>
  );
}

export function Corrections() {
  return (
    <Shell
      title="Corrections | The Grid Nexus"
      description="Dated corrections and updates to published guidance on The Grid Nexus."
      url="https://thegridnexus.com/corrections"
      h1="Corrections"
    >
      <p className="text-muted-foreground mb-6">
        When we correct or update published guidance, the change is recorded here with its date. No corrections have been recorded yet — this page is updated as corrections are made.
      </p>
      <h2 className="font-bold text-xl mb-3">What counts as a correction</h2>
      <p className="text-muted-foreground mb-6">
        A correction is a factual fix: a wrong official URL, an outdated 2FA path, a grade that no longer matches the documented controls, or a recovery step that a platform has changed.
      </p>
      <h2 className="font-bold text-xl mb-3">How to request a correction</h2>
      <p className="text-muted-foreground mb-4">
        Use the <Link to="/contact" className="text-tech hover:underline">contact page</Link> and include the URL, the claim you want checked, and a primary source. We do not recover accounts and we never ask for passwords or 2FA codes.
      </p>
      <p className="text-muted-foreground">
        See also <Link to="/editorial-standards" className="text-tech hover:underline">editorial standards</Link> and <Link to="/methodology" className="text-tech hover:underline">methodology</Link>.
      </p>
    </Shell>
  );
}

export function SecurityDisclosure() {
  return (
    <Shell
      title="Security Disclosure | The Grid Nexus"
      description="How to responsibly report a security vulnerability in The Grid Nexus."
      url="https://thegridnexus.com/security-disclosure"
      h1="Security disclosure"
    >
      <p className="text-muted-foreground mb-6">
        If you find a security issue in The Grid Nexus, report it responsibly. We investigate good-faith reports and do not pursue legal action against researchers who act in good faith and avoid harm to users.
      </p>
      <h2 className="font-bold text-xl mb-3">Scope</h2>
      <p className="text-muted-foreground mb-6">Issues affecting the confidentiality, integrity, or availability of the site or its users&apos; data.</p>
      <h2 className="font-bold text-xl mb-3">Out of scope</h2>
      <p className="text-muted-foreground mb-6">
        We do not provide anti-cheat bypass, exploit, or cheat-evasion guidance — requests for these are outside this disclosure program.
      </p>
      <h2 className="font-bold text-xl mb-3">How to report</h2>
      <p className="text-muted-foreground mb-4">
        Email the address on the <Link to="/contact" className="text-tech hover:underline">contact page</Link> with a clear subject line, the affected URL, reproduction steps, and impact. Do not include other people&apos;s personal data.
      </p>
      <p className="text-muted-foreground">
        If the issue is a stolen game account rather than a flaw in this site, use the <Link to="/recover" className="text-tech hover:underline">recovery navigator</Link>.
      </p>
    </Shell>
  );
}

export function AntiCheatTransparency() {
  return (
    <Shell
      title="Anti-Cheat Transparency | The Grid Nexus"
      description="What the major anti-cheat systems (Vanguard, EAC, BattlEye, Ricochet) do on your PC, the Windows security features they require, and where to get official help."
      url="https://thegridnexus.com/anti-cheat"
      h1="Anti-cheat transparency"
    >
      <p className="text-muted-foreground mb-8">
        Anti-cheat runs with deep system access to keep games fair. This page explains what the major systems do, what Windows security features they require, and where to get official help.
      </p>
      <h2 className="font-bold text-xl mb-3">The major anti-cheat systems</h2>
      <ul className="list-disc list-inside text-muted-foreground mb-8 space-y-2">
        <li>
          <strong>Riot Vanguard</strong> — kernel-level driver for VALORANT and League of Legends.{' '}
          <a href="https://support.riotgames.com/en-us/riot/performance/vanguard-security-requirements/" target="_blank" rel="noopener noreferrer" className="text-tech hover:underline">Official requirements ↗</a>
        </li>
        <li>
          <strong>Easy Anti-Cheat (EAC)</strong> — kernel-level anti-cheat used by Fortnite, Apex Legends, and many others.{' '}
          <a href="https://www.easy.ac/" target="_blank" rel="noopener noreferrer" className="text-tech hover:underline">Official site ↗</a>
        </li>
        <li>
          <strong>BattlEye</strong> — used by Rainbow Six Siege, PUBG, Escape from Tarkov, and others.{' '}
          <a href="https://www.battleye.com/" target="_blank" rel="noopener noreferrer" className="text-tech hover:underline">Official site ↗</a>
        </li>
        <li>
          <strong>Ricochet</strong> — Activision kernel-level driver for Call of Duty.{' '}
          <a href="https://support.activision.com/" target="_blank" rel="noopener noreferrer" className="text-tech hover:underline">Official support ↗</a>
        </li>
      </ul>
      <h2 className="font-bold text-xl mb-3">Windows security features, explained</h2>
      <ul className="list-disc list-inside text-muted-foreground mb-8 space-y-1">
        <li><strong>Secure Boot</strong> — verifies that boot files are signed before they run.</li>
        <li><strong>TPM 2.0</strong> — a hardware module that stores keys and measurements.</li>
        <li><strong>VBS</strong> — isolates sensitive processes from the rest of the OS.</li>
        <li><strong>HVCI</strong> — blocks unsigned or vulnerable drivers from loading.</li>
        <li><strong>IOMMU</strong> — isolates device memory access.</li>
      </ul>
      <h2 className="font-bold text-xl mb-3">We do not help bypass anti-cheat</h2>
      <p className="text-muted-foreground mb-8">
        The Grid Nexus publishes no bypass, exploit, or cheat-evasion guidance, and we do not recommend disabling core Windows security controls to make a game run.
      </p>
      <h2 className="font-bold text-xl mb-3">Per-game readiness cards</h2>
      <p className="text-muted-foreground mb-4">
        Each card lists the documented anti-cheat gates for one title. Start from the <Link to="/readiness" className="text-tech hover:underline">readiness hub</Link>.
      </p>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {CARDS.map((card) => (
          <li key={card.id}>
            <Link to={`/readiness/${card.id}`} className="text-tech hover:underline">{card.title} readiness card</Link>
          </li>
        ))}
      </ul>
    </Shell>
  );
}

export function DownloadCheck() {
  return (
    <Shell
      title="Download Check: Verify a File First | The Grid Nexus"
      description="How to verify a downloaded file before running it: official distributor, SHA-256 hash, code signature and update channel. Unknown hashes are never called clean."
      url="https://thegridnexus.com/tools/download-check"
      h1="Download check — verify a file before you run it"
    >
      <p className="text-muted-foreground mb-8">
        Fake launchers, cheats, mods and free-currency tools are the most common way player accounts get stolen. Verify a download before you run it.
      </p>
      <h2 className="font-bold text-xl mb-3">What to check</h2>
      <ul className="list-disc list-inside text-muted-foreground mb-8 space-y-1">
        <li><strong>Official distributor / publisher</strong> — download only from the official site or store.</li>
        <li><strong>SHA-256 file hash</strong> — compare against the publisher&apos;s published checksum.</li>
        <li><strong>Code signature</strong> — verify the file is signed by the vendor you expect.</li>
        <li><strong>Update channel</strong> — update only through the official launcher.</li>
      </ul>
      <h2 className="font-bold text-xl mb-3">What a result means</h2>
      <ul className="list-disc list-inside text-muted-foreground mb-8 space-y-1">
        <li><strong>Known bad</strong> — matches a reviewed bad hash. Do not run it.</li>
        <li><strong>No known indicators</strong> — nothing in our lists matched. This is not a guarantee of safety.</li>
        <li><strong>Insufficient evidence</strong> — we cannot verify it. Assume it is untrusted until you can verify it independently.</li>
      </ul>
      <p className="text-muted-foreground mb-8">We never label an unknown file &quot;clean&quot;.</p>
      <h2 className="font-bold text-xl mb-3">How to verify a download</h2>
      <ol className="list-decimal list-inside text-muted-foreground mb-8 space-y-2">
        <li>Download only from the official site or store.</li>
        <li>Compute the file&apos;s SHA-256 hash.</li>
        <li>Check the hash against the publisher&apos;s published checksum, or a reputable hash database, before you run the file.</li>
        <li>Check the signature — on Windows, right-click the file, Properties, then Digital Signatures.</li>
      </ol>
      <p className="text-muted-foreground">
        Related:{' '}
        <Link to="/article/pirated-games-emulators-malware-risk" className="text-tech hover:underline">pirated games and emulator malware</Link>
        {' · '}
        <Link to="/article/fake-game-cheats-infostealer-malware" className="text-tech hover:underline">fake game cheats</Link>
        {' · '}
        <Link to="/tools/scam-check" className="text-tech hover:underline">scam checker</Link>
      </p>
    </Shell>
  );
}

export function ReportThreat() {
  return (
    <Shell
      title="Report a Scam or Threat | The Grid Nexus"
      description="How to report a gaming scam or threat, what to include, and what happens to your report — private until reviewed, only redacted findings published."
      url="https://thegridnexus.com/report"
      h1="Report a scam or threat"
    >
      <p className="text-muted-foreground mb-6">How to report a gaming scam or threat, and what happens to your report.</p>
      <h2 className="font-bold text-xl mb-3">What to include</h2>
      <ul className="list-disc list-inside text-muted-foreground mb-6 space-y-1">
        <li>A text description of what happened.</li>
        <li>The platform or game involved.</li>
        <li>Any domains or links (paste them — do not click them).</li>
        <li>When it happened.</li>
      </ul>
      <p className="text-muted-foreground mb-6">Do not include attachments, screenshots containing personal data, or any credentials, tokens or codes.</p>
      <h2 className="font-bold text-xl mb-3">What happens to your report</h2>
      <ul className="list-disc list-inside text-muted-foreground mb-6 space-y-1">
        <li>Reports are private until a human reviewer checks them.</li>
        <li>Only redacted, reviewed findings are published.</li>
        <li>Community votes never confirm a threat — a reviewer does.</li>
      </ul>
      <p className="text-muted-foreground">
        Report via our <Link to="/contact" className="text-tech hover:underline">contact page</Link>. If your account was taken over, start with the <Link to="/recover" className="text-tech hover:underline">recovery navigator</Link>.
      </p>
    </Shell>
  );
}

export function ParentsGuide() {
  return (
    <Shell
      title="Parents' Guide to Gaming Safety | The Grid Nexus"
      description="Parental controls for Roblox, Minecraft, Fortnite, PlayStation, Xbox, Nintendo and Discord, plus what to lock down and how to talk about scams."
      url="https://thegridnexus.com/parents"
      h1="Parents' guide to gaming safety"
    >
      <p className="text-muted-foreground mb-8">
        How to set up parental controls on the games and platforms kids actually use, and what to lock down first.
      </p>
      <h2 className="font-bold text-xl mb-3">Set up parental controls</h2>
      <ul className="list-disc list-inside text-muted-foreground mb-8 space-y-2">
        <li><strong>Roblox</strong> — <a href="https://en.help.roblox.com/hc/en-us/articles/203313120" target="_blank" rel="noopener noreferrer" className="text-tech hover:underline">Official parental controls ↗</a></li>
        <li><strong>Minecraft</strong> — <a href="https://www.minecraft.net/en-us/article/parents--guide-minecraft" target="_blank" rel="noopener noreferrer" className="text-tech hover:underline">Official parents&apos; guide ↗</a></li>
        <li><strong>Fortnite</strong> — <a href="https://www.epicgames.com/site/en-US/parental-controls" target="_blank" rel="noopener noreferrer" className="text-tech hover:underline">Official parental controls ↗</a></li>
        <li><strong>PlayStation</strong> — <a href="https://www.playstation.com/support/account/parental-controls/" target="_blank" rel="noopener noreferrer" className="text-tech hover:underline">Official parental controls ↗</a></li>
        <li><strong>Xbox</strong> — <a href="https://www.xbox.com/family-hub" target="_blank" rel="noopener noreferrer" className="text-tech hover:underline">Official family hub ↗</a></li>
        <li><strong>Nintendo Switch</strong> — <a href="https://www.nintendo.com/us/switch/parental-controls/" target="_blank" rel="noopener noreferrer" className="text-tech hover:underline">Official parental controls ↗</a></li>
        <li><strong>Discord</strong> — <a href="https://discord.com/safety" target="_blank" rel="noopener noreferrer" className="text-tech hover:underline">Official safety center ↗</a></li>
      </ul>
      <h2 className="font-bold text-xl mb-3">If an account is already compromised</h2>
      <p className="text-muted-foreground">
        Start with the <Link to="/recover" className="text-tech hover:underline">account recovery navigator</Link>. See also the{' '}
        <Link to="/article/roblox-account-security-parental-controls" className="text-tech hover:underline">Roblox parental controls guide</Link>.
      </p>
    </Shell>
  );
}
