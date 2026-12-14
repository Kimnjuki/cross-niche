import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { ToolPageSEO, ToolCrossLinks } from '@/components/tools/ToolPageSEO';
import { MATRIX_GAMES, getGameById, searchGames } from '@/lib/antiCheat/games';
import {
  BAND_LABELS,
  WEIGHTS,
  defaultAnswers,
  scoreReadiness,
} from '@/lib/antiCheat/scoring';
import type {
  DeviceAnswers,
  DeviceProfile,
  GameMatrixEntry,
  ReadinessBand,
  ReadinessResult,
} from '@/lib/antiCheat/types';
import {
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  HelpCircle,
  Ban,
  Search,
  Shield,
  Cpu,
  Monitor,
  Gamepad2,
  ExternalLink,
  RotateCcw,
  ChevronRight,
  Info,
  Lock,
  Check,
  Share2,
  BookmarkPlus,
  BookmarkCheck,
  Save,
} from 'lucide-react';
import {
  ERROR_GUIDE_LINKS,
  MOTHERBOARD_REMEDIATION_LINKS,
} from '@/lib/antiCheat/remediationLinks';
import {
  isWatched,
  loadDeviceProfile,
  loadWatchlist,
  removeWatchlistEntry,
  saveDeviceProfile,
  upsertWatchlistEntry,
  type WatchlistEntry,
} from '@/lib/antiCheat/profileStorage';
import { GamingNewsletterSignup } from '@/components/gaming/GamingNewsletterSignup';

type Phase = 'game' | 'device' | 'scan' | 'results';

const ERROR_SHORTCUTS = [
  { code: 'VAN 9001', gameId: 'valorant', hint: 'TPM 2.0 missing' },
  { code: 'VAN 9003', gameId: 'valorant', hint: 'Secure Boot off' },
  { code: 'VAN 9005', gameId: 'valorant', hint: 'UEFI / TPM / VBS stack' },
  { code: 'Failed Attestation', gameId: 'warzone', hint: 'COD TPM/Secure Boot' },
  { code: 'FACEIT TPM', gameId: 'faceit', hint: 'Platform anti-cheat gate' },
] as const;

const DEVICE_OPTIONS: { id: DeviceProfile; label: string; hint: string }[] = [
  { id: 'windows_pc', label: 'Windows PC', hint: 'Win10/11 · UEFI · TPM' },
  { id: 'linux_desktop', label: 'Linux desktop', hint: 'Ubuntu · Fedora · Bazzite' },
  { id: 'steam_deck', label: 'Steam Deck / handheld', hint: 'SteamOS · Proton · firmware' },
  { id: 'console', label: 'Console', hint: 'Account & cross-play risk' },
  { id: 'mobile', label: 'Mobile', hint: 'Store / APK / account risk' },
];

const BAND_STYLE: Record<
  ReadinessBand,
  { color: string; bg: string; border: string; icon: React.ElementType }
> = {
  ready: {
    color: 'text-emerald-500',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/40',
    icon: CheckCircle2,
  },
  fixable: {
    color: 'text-amber-500',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/40',
    icon: AlertTriangle,
  },
  conditional: {
    color: 'text-orange-500',
    bg: 'bg-orange-500/10',
    border: 'border-orange-500/40',
    icon: HelpCircle,
  },
  blocked: {
    color: 'text-red-500',
    bg: 'bg-red-500/10',
    border: 'border-red-500/40',
    icon: XCircle,
  },
  unknown: {
    color: 'text-slate-400',
    bg: 'bg-slate-500/10',
    border: 'border-slate-500/40',
    icon: HelpCircle,
  },
  not_supported: {
    color: 'text-red-400',
    bg: 'bg-red-500/10',
    border: 'border-red-500/40',
    icon: Ban,
  },
};

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <select
        className="w-full rounded-md border bg-background px-3 py-2 text-sm"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function ScoreBar({ label, value, weight }: { label: string; value: number; weight: number }) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span>
          {label}{' '}
          <span className="text-muted-foreground">×{(weight * 100).toFixed(0)}%</span>
        </span>
        <span className="font-mono">{value}</span>
      </div>
      <Progress value={value} className="h-1.5" />
    </div>
  );
}

export default function AntiCheatMatrix() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [phase, setPhase] = useState<Phase>('game');
  const [query, setQuery] = useState('');
  const [game, setGame] = useState<GameMatrixEntry | null>(null);
  const [answers, setAnswers] = useState<DeviceAnswers>(defaultAnswers('windows_pc'));
  const [result, setResult] = useState<ReadinessResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [profileSavedAt, setProfileSavedAt] = useState<string | null>(null);
  const [watchlist, setWatchlist] = useState<WatchlistEntry[]>([]);
  const [watching, setWatching] = useState(false);

  const filtered = useMemo(() => searchGames(query), [query]);

  useEffect(() => {
    const saved = loadDeviceProfile();
    if (saved?.answers) {
      setAnswers(saved.answers);
      setProfileSavedAt(saved.savedAt);
    }
    setWatchlist(loadWatchlist());
  }, []);

  useEffect(() => {
    const gameParam = searchParams.get('game');
    if (!gameParam) return;
    const match =
      getGameById(gameParam) ||
      MATRIX_GAMES.find((g) => g.id === gameParam.toLowerCase()) ||
      searchGames(gameParam)[0];
    if (match) {
      setGame(match);
      setPhase('device');
      setQuery(match.title);
      setWatching(isWatched(match.id));
    }
  }, [searchParams]);

  const patch = <K extends keyof DeviceAnswers>(key: K, value: DeviceAnswers[K]) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  };

  const selectGame = (g: GameMatrixEntry) => {
    setGame(g);
    setPhase('device');
    setResult(null);
    setWatching(isWatched(g.id));
    setSearchParams({ game: g.id }, { replace: true });
  };

  const selectDevice = (d: DeviceProfile) => {
    const saved = loadDeviceProfile();
    if (saved?.answers?.deviceProfile === d) {
      setAnswers(saved.answers);
      setProfileSavedAt(saved.savedAt);
    } else {
      setAnswers(defaultAnswers(d));
    }
    setPhase('scan');
    setResult(null);
  };

  const runScan = () => {
    if (!game) return;
    setResult(scoreReadiness(game, answers));
    setPhase('results');
  };

  const persistProfile = () => {
    const saved = saveDeviceProfile(answers);
    setProfileSavedAt(saved.savedAt);
  };

  const toggleWatch = () => {
    if (!game) return;
    if (watching) {
      setWatchlist(removeWatchlistEntry(game.id));
      setWatching(false);
      return;
    }
    const next = upsertWatchlistEntry({
      gameId: game.id,
      title: game.title,
      lastUpdated: game.lastUpdated,
      lastBand: result?.band,
      lastScore: result?.score ?? null,
    });
    setWatchlist(next);
    setWatching(true);
  };

  const reset = () => {
    setPhase('game');
    setGame(null);
    setQuery('');
    const saved = loadDeviceProfile();
    setAnswers(saved?.answers || defaultAnswers('windows_pc'));
    setResult(null);
    setCopied(false);
    setWatching(false);
    setSearchParams({}, { replace: true });
  };

  const shareResult = async () => {
    if (!game || !result) return;
    const url = new URL(window.location.href);
    url.pathname = '/tools/anti-cheat-matrix';
    url.search = `?game=${encodeURIComponent(game.id)}`;
    const summary = [
      `The Grid Nexus Anti-Cheat readiness: ${game.title}`,
      `Result: ${result.label}${result.score !== null ? ` (score ${result.score})` : ''}`,
      result.summary,
      `Scan your setup: ${url.toString()}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback: still expose the URL in the address bar via search params
      setSearchParams({ game: game.id }, { replace: true });
    }
  };

  const band = result?.band;
  const BandIcon = band ? BAND_STYLE[band].icon : Shield;

  return (
    <Layout>
      <ToolPageSEO
        title="Anti-Cheat Compatibility Matrix | The Grid Nexus"
        description="Check whether a game will run securely on your PC, Linux, or Steam Deck. TPM, Secure Boot, EAC, RICOCHET, BattlEye, and Vanguard readiness — source-linked, no credentials."
        appCategory="SecurityApplication"
        slug="/tools/anti-cheat-matrix"
        offerPrice="0"
        noindex={Boolean(searchParams.get('game'))}
      />

      <div className="container max-w-5xl py-8 md:py-12">
        <Link
          to="/tools"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> All tools
        </Link>

        <div className="mb-8">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <Badge variant="outline" className="border-gaming/40 text-gaming">
              Highest-value interactive product
            </Badge>
            <Badge variant="outline">Privacy-first · no credentials</Badge>
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight mb-3">
            Anti-Cheat Compatibility Matrix
          </h1>
          <p className="text-muted-foreground max-w-2xl leading-relaxed">
            Search a game, describe your device, and get a clear result: ready, fixable, conditional,
            blocked, or unknown — with exact fixes, trade-offs, and official sources. Client-side only.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {ERROR_SHORTCUTS.map((e) => (
              <button
                key={e.code}
                type="button"
                onClick={() => {
                  const g = getGameById(e.gameId);
                  if (g) selectGame(g);
                }}
                className="text-xs rounded-full border px-3 py-1.5 hover:border-gaming/50 hover:bg-gaming/5 transition-colors"
              >
                <span className="font-mono font-semibold">{e.code}</span>
                <span className="text-muted-foreground ml-1.5">{e.hint}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Progress steps */}
        <div className="flex flex-wrap gap-2 mb-8">
          {(
            [
              ['game', '1. Game'],
              ['device', '2. Device'],
              ['scan', '3. Scan'],
              ['results', '4. Result'],
            ] as const
          ).map(([id, label]) => (
            <div
              key={id}
              className={cn(
                'text-xs px-3 py-1.5 rounded-full border',
                phase === id
                  ? 'bg-gaming/15 border-gaming/40 text-gaming'
                  : 'border-border text-muted-foreground'
              )}
            >
              {label}
            </div>
          ))}
        </div>

        {/* ── Phase: Game ─────────────────────────────────────────────── */}
        {phase === 'game' && (
          <div className="space-y-4">
            {watchlist.length > 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Your watchlist</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                  {watchlist.map((w) => {
                    const live = getGameById(w.gameId);
                    const stale = Boolean(live && live.lastUpdated !== w.lastUpdated);
                    return (
                      <button
                        key={w.gameId}
                        type="button"
                        onClick={() => {
                          if (live) selectGame(live);
                        }}
                        className={cn(
                          'text-left rounded-lg border px-3 py-2 text-xs hover:border-gaming/50 hover:bg-gaming/5',
                          stale && 'border-amber-500/50 bg-amber-500/5'
                        )}
                      >
                        <span className="font-semibold block">{w.title}</span>
                        <span className="text-muted-foreground">
                          data {w.lastUpdated}
                          {w.lastBand ? ` · last: ${w.lastBand}` : ''}
                        </span>
                        {stale && (
                          <span className="block text-amber-600 dark:text-amber-400 mt-0.5 font-medium">
                            Matrix updated {live?.lastUpdated} — rescan
                          </span>
                        )}
                      </button>
                    );
                  })}
                </CardContent>
              </Card>
            )}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                aria-label="Search anti-cheat matrix"
                className="pl-9"
                placeholder="Search by title, publisher, launcher, or anti-cheat…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoFocus
              />
            </div>
            <p className="text-xs text-muted-foreground">
              {filtered.length} of {MATRIX_GAMES.length} launch-scope titles · verified / community /
              unverified statuses on every requirement ·{' '}
              <a href="/data/anti-cheat-matrix.json" className="text-gaming hover:underline">
                download JSON
              </a>
              {' · '}
              <Link to="/readiness" className="text-gaming hover:underline">
                readiness cards
              </Link>
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {filtered.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => selectGame(g)}
                  className="text-left rounded-xl border p-4 hover:border-gaming/50 hover:bg-gaming/5 transition-colors group"
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <h2 className="font-semibold leading-tight group-hover:text-gaming transition-colors">
                        {g.title}
                      </h2>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {g.publisher} · {g.releaseStatus}
                        {g.enforcementScope ? ` · ${g.enforcementScope.replace(/_/g, ' ')}` : ''}
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {g.antiCheat.map((ac) => (
                      <Badge key={ac} variant="secondary" className="text-[10px] font-mono">
                        {ac}
                      </Badge>
                    ))}
                    {g.launchers.slice(0, 3).map((l) => (
                      <Badge key={l} variant="outline" className="text-[10px]">
                        {l}
                      </Badge>
                    ))}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── Phase: Device ───────────────────────────────────────────── */}
        {phase === 'device' && game && (
          <div className="space-y-6">
            <Card>
              <CardContent className="pt-5 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-muted-foreground">Selected game</p>
                  <p className="font-semibold">{game.title}</p>
                  <Link
                    to={`/readiness/${game.id}`}
                    className="text-xs text-gaming hover:underline"
                  >
                    Open day-one readiness card
                  </Link>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setPhase('game')}>
                  Change
                </Button>
              </CardContent>
            </Card>
            <h2 className="font-display text-xl font-semibold flex items-center gap-2">
              <Monitor className="h-5 w-5 text-gaming" /> Select device profile
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {DEVICE_OPTIONS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => selectDevice(d.id)}
                  className="rounded-xl border p-4 text-left hover:border-gaming/50 hover:bg-gaming/5 transition-colors"
                >
                  <p className="font-semibold mb-1">{d.label}</p>
                  <p className="text-xs text-muted-foreground">{d.hint}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── Phase: Scan answers ─────────────────────────────────────── */}
        {phase === 'scan' && game && (
          <div className="space-y-6">
            <Card>
              <CardContent className="pt-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">{game.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {DEVICE_OPTIONS.find((d) => d.id === answers.deviceProfile)?.label}
                  </p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setPhase('device')}>
                  Change device
                </Button>
              </CardContent>
            </Card>

            <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground flex gap-2">
              <Lock className="h-4 w-4 shrink-0 mt-0.5 text-gaming" />
              <div className="space-y-2">
                <p>
                  Local self-report scan — browsers cannot safely read Secure Boot/TPM without elevated
                  access. Answers stay on this device; we never request game passwords, recovery codes, or
                  session tokens.
                </p>
                <p>
                  <span className="font-medium text-foreground">How to check on Windows: </span>
                  Run <code className="text-xs px-1 py-0.5 rounded bg-muted">msinfo32</code> → BIOS Mode
                  should be UEFI and Secure Boot State On. Run{' '}
                  <code className="text-xs px-1 py-0.5 rounded bg-muted">tpm.msc</code> → Status “ready for
                  use”, Specification Version 2.0.
                </p>
                {game.enforcementNotes && (
                  <p>
                    <span className="font-medium text-foreground">Enforcement: </span>
                    {game.enforcementNotes}
                  </p>
                )}
              </div>
            </div>

            {(answers.deviceProfile === 'windows_pc' ||
              answers.deviceProfile === 'linux_desktop' ||
              answers.deviceProfile === 'steam_deck') && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Cpu className="h-4 w-4" /> Boot security & hardware
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 sm:grid-cols-2">
                  {answers.deviceProfile === 'windows_pc' && (
                    <SelectField
                      label="Windows version"
                      value={answers.osVersion}
                      onChange={(v) => patch('osVersion', v)}
                      options={[
                        { value: 'windows_11', label: 'Windows 11' },
                        { value: 'windows_10_22h2', label: 'Windows 10 22H2+' },
                        { value: 'windows_10_older', label: 'Windows 10 (older)' },
                        { value: 'other', label: 'Other / unsure' },
                      ]}
                    />
                  )}
                  {answers.deviceProfile !== 'windows_pc' && (
                    <SelectField
                      label="OS / distro"
                      value={answers.osVersion}
                      onChange={(v) => patch('osVersion', v)}
                      options={[
                        { value: 'steamos', label: 'SteamOS' },
                        { value: 'ubuntu', label: 'Ubuntu' },
                        { value: 'fedora', label: 'Fedora' },
                        { value: 'bazzite', label: 'Bazzite' },
                        { value: 'other_linux', label: 'Other Linux' },
                      ]}
                    />
                  )}
                  <SelectField
                    label="Secure Boot"
                    value={answers.secureBoot}
                    onChange={(v) => patch('secureBoot', v as DeviceAnswers['secureBoot'])}
                    options={[
                      { value: 'enabled', label: 'Enabled' },
                      { value: 'disabled', label: 'Disabled' },
                      { value: 'unknown', label: 'Unknown' },
                    ]}
                  />
                  <SelectField
                    label="TPM"
                    value={answers.tpm}
                    onChange={(v) => patch('tpm', v as DeviceAnswers['tpm'])}
                    options={[
                      { value: '2.0', label: 'TPM 2.0 / fTPM / PTT' },
                      { value: '1.2', label: 'TPM 1.2 only' },
                      { value: 'disabled', label: 'Present but disabled' },
                      { value: 'absent', label: 'Absent' },
                      { value: 'unknown', label: 'Unknown' },
                    ]}
                  />
                  <SelectField
                    label="Boot mode"
                    value={answers.bootMode}
                    onChange={(v) => patch('bootMode', v as DeviceAnswers['bootMode'])}
                    options={[
                      { value: 'uefi', label: 'UEFI' },
                      { value: 'legacy', label: 'Legacy BIOS' },
                      { value: 'unknown', label: 'Unknown' },
                    ]}
                  />
                  <SelectField
                    label="Disk partition"
                    value={answers.diskPartition}
                    onChange={(v) => patch('diskPartition', v as DeviceAnswers['diskPartition'])}
                    options={[
                      { value: 'gpt', label: 'GPT' },
                      { value: 'mbr', label: 'MBR' },
                      { value: 'unknown', label: 'Unknown' },
                    ]}
                  />
                  <SelectField
                    label="Virtualization"
                    value={answers.virtualization}
                    onChange={(v) => patch('virtualization', v as DeviceAnswers['virtualization'])}
                    options={[
                      { value: 'none', label: 'Bare metal, hypervisor off' },
                      { value: 'hypervisor_on', label: 'Hypervisor features on' },
                      { value: 'in_vm', label: 'Running inside a VM' },
                      { value: 'unknown', label: 'Unknown' },
                    ]}
                  />
                  {(answers.deviceProfile === 'linux_desktop' ||
                    answers.deviceProfile === 'steam_deck') && (
                    <>
                      <SelectField
                        label="Signed kernel"
                        value={answers.signedKernel}
                        onChange={(v) => patch('signedKernel', v as DeviceAnswers['signedKernel'])}
                        options={[
                          { value: 'yes', label: 'Trusted signed kernel' },
                          { value: 'no', label: 'Custom / unsigned' },
                          { value: 'unknown', label: 'Unknown' },
                        ]}
                      />
                      <SelectField
                        label="IOMMU"
                        value={answers.iommu}
                        onChange={(v) => patch('iommu', v as DeviceAnswers['iommu'])}
                        options={[
                          { value: 'enabled', label: 'Enabled' },
                          { value: 'disabled', label: 'Disabled' },
                          { value: 'unknown', label: 'Unknown' },
                        ]}
                      />
                      <SelectField
                        label="Kernel lockdown"
                        value={answers.kernelLockdown}
                        onChange={(v) =>
                          patch('kernelLockdown', v as DeviceAnswers['kernelLockdown'])
                        }
                        options={[
                          { value: 'integrity', label: 'Integrity mode' },
                          { value: 'confidentiality', label: 'Confidentiality' },
                          { value: 'none', label: 'None / off' },
                          { value: 'unknown', label: 'Unknown' },
                        ]}
                      />
                      <SelectField
                        label="kexec disabled"
                        value={answers.kexecDisabled}
                        onChange={(v) =>
                          patch('kexecDisabled', v as DeviceAnswers['kexecDisabled'])
                        }
                        options={[
                          { value: 'yes', label: 'Yes (disabled)' },
                          { value: 'no', label: 'No (enabled)' },
                          { value: 'unknown', label: 'Unknown' },
                        ]}
                      />
                      <SelectField
                        label="BPF LSM"
                        value={answers.bpfLsm}
                        onChange={(v) => patch('bpfLsm', v as DeviceAnswers['bpfLsm'])}
                        options={[
                          { value: 'active', label: 'Active' },
                          { value: 'inactive', label: 'Inactive' },
                          { value: 'unknown', label: 'Unknown' },
                        ]}
                      />
                    </>
                  )}
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Shield className="h-4 w-4" /> Account & software risk
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {(
                  [
                    ['twoFactorEnabled', 'Authenticator 2FA enabled on the game/platform account'],
                    ['recoveryCodesSaved', 'Recovery codes saved offline'],
                    ['overlaysPresent', 'Overlays / RGB suites / injectors currently installed'],
                    ['dmaOrCaptureHardware', 'DMA board, second-PC cheat setup, or risky capture path'],
                  ] as const
                ).map(([key, label]) => (
                  <label
                    key={key}
                    className="flex items-start gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted/40"
                  >
                    <input
                      type="checkbox"
                      className="mt-1"
                      checked={Boolean(answers[key])}
                      onChange={(e) => patch(key, e.target.checked)}
                    />
                    <span className="text-sm">{label}</span>
                  </label>
                ))}
              </CardContent>
            </Card>

            <div className="flex flex-wrap gap-3 items-center">
              <Button onClick={runScan} className="bg-gaming hover:bg-gaming/90 text-white">
                Run readiness scan
              </Button>
              <Button type="button" variant="secondary" onClick={persistProfile}>
                <Save className="h-4 w-4 mr-1.5" />
                Save device profile
              </Button>
              <Button variant="outline" onClick={reset}>
                Start over
              </Button>
              {profileSavedAt && (
                <span className="text-xs text-muted-foreground">
                  Profile saved {new Date(profileSavedAt).toLocaleString()} — stays on this device only.
                </span>
              )}
            </div>
          </div>
        )}

        {/* ── Phase: Results ──────────────────────────────────────────── */}
        {phase === 'results' && game && result && band && (
          <div className="space-y-6">
            <Card className={cn('border-2', BAND_STYLE[band].border, BAND_STYLE[band].bg)}>
              <CardContent className="pt-6">
                <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                  <div className="flex items-start gap-3">
                    <BandIcon className={cn('h-8 w-8 shrink-0', BAND_STYLE[band].color)} />
                    <div>
                      <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">
                        {game.title}
                      </p>
                      <h2 className={cn('text-2xl font-display font-bold', BAND_STYLE[band].color)}>
                        {result.label}
                      </h2>
                      <p className="text-sm text-muted-foreground mt-2 max-w-xl">{result.summary}</p>
                    </div>
                  </div>
                  {result.score !== null && (
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Readiness score</p>
                      <p className="text-4xl font-display font-bold font-mono">{result.score}</p>
                      <p className="text-[10px] text-muted-foreground">Transparent weighted model</p>
                    </div>
                  )}
                </div>

                {result.score !== null && (
                  <div className="grid gap-3 sm:grid-cols-2 mt-4">
                    <ScoreBar label="Hardware" value={result.breakdown.hardware} weight={WEIGHTS.hardware} />
                    <ScoreBar
                      label="OS & boot security"
                      value={result.breakdown.osBoot}
                      weight={WEIGHTS.osBoot}
                    />
                    <ScoreBar
                      label="Anti-cheat policy"
                      value={result.breakdown.antiCheatPolicy}
                      weight={WEIGHTS.antiCheatPolicy}
                    />
                    <ScoreBar
                      label="Account security"
                      value={result.breakdown.accountSecurity}
                      weight={WEIGHTS.accountSecurity}
                    />
                    <ScoreBar
                      label="Software conflict risk"
                      value={result.breakdown.softwareConflict}
                      weight={WEIGHTS.softwareConflict}
                    />
                  </div>
                )}
              </CardContent>
            </Card>

            {result.findings.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-semibold flex items-center gap-2">
                  <Info className="h-4 w-4" /> Why this result
                </h3>
                {result.findings.map((f) => (
                  <div
                    key={f.id}
                    className={cn(
                      'rounded-lg border p-4',
                      f.severity === 'blocker' && 'border-red-500/40 bg-red-500/5',
                      f.severity === 'warning' && 'border-amber-500/40 bg-amber-500/5',
                      f.severity === 'info' && 'border-border bg-muted/20'
                    )}
                  >
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <Badge variant="outline" className="text-[10px] uppercase">
                        {f.severity}
                      </Badge>
                      <h4 className="font-semibold text-sm">{f.title}</h4>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{f.detail}</p>
                    {f.fix && (
                      <p className="text-sm">
                        <span className="font-medium">Fix: </span>
                        {f.fix}
                      </p>
                    )}
                    {f.tradeoff && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Trade-off: {f.tradeoff}
                      </p>
                    )}
                    {f.sourceUrl && (
                      <a
                        href={f.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-gaming hover:underline mt-2"
                      >
                        {f.sourceLabel || 'Official source'} <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}

            {result.actions.length > 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Recommended actions</CardTitle>
                </CardHeader>
                <CardContent>
                  <ol className="list-decimal list-inside space-y-2 text-sm">
                    {result.actions.map((a) => (
                      <li key={a}>{a}</li>
                    ))}
                  </ol>
                  <p className="text-xs text-muted-foreground mt-4 flex gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    Changing boot mode, converting MBR→GPT, or modifying kernel settings can brick a
                    boot path — backup first and prefer motherboard-vendor instructions.
                  </p>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Motherboard & Windows remediation</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {MOTHERBOARD_REMEDIATION_LINKS.map((link) => (
                  <div key={link.id} className="space-y-1">
                    {link.guideHref ? (
                      <Link
                        to={link.guideHref}
                        className="flex items-start gap-2 text-sm text-gaming hover:underline"
                      >
                        <ChevronRight className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                        <span>
                          {link.label}
                          <span className="block text-[10px] text-muted-foreground no-underline">
                            {link.note}
                          </span>
                        </span>
                      </Link>
                    ) : (
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-start gap-2 text-sm text-gaming hover:underline"
                      >
                        <ExternalLink className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                        <span>
                          {link.label}
                          <span className="block text-[10px] text-muted-foreground no-underline">
                            {link.note}
                          </span>
                        </span>
                      </a>
                    )}
                    {link.guideHref && link.url.startsWith('http') && (
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-5 inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-gaming"
                      >
                        Vendor support page <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Related error-code guides</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {ERROR_GUIDE_LINKS.map((g) => (
                  <Link key={g.href} to={g.href}>
                    <Badge variant="outline" className="text-xs hover:border-gaming/50 cursor-pointer">
                      {g.label}
                    </Badge>
                  </Link>
                ))}
              </CardContent>
            </Card>

            {(result.officialSources.length > 0 || game.riskSignals.length > 0) && (
              <div className="grid gap-4 md:grid-cols-2">
                {result.officialSources.length > 0 && (
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base">Official sources</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {result.officialSources.map((s) => (
                        <a
                          key={s.url}
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-start gap-2 text-sm text-gaming hover:underline"
                        >
                          <ExternalLink className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                          <span>
                            {s.label}
                            <span className="block text-[10px] text-muted-foreground no-underline">
                              {s.status} · verified {s.verifiedAt}
                            </span>
                          </span>
                        </a>
                      ))}
                    </CardContent>
                  </Card>
                )}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Risk signals</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-1.5 text-sm text-muted-foreground">
                      {game.riskSignals.map((r) => (
                        <li key={r} className="flex gap-2">
                          <span className="text-gaming">·</span> {r}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </div>
            )}

            <div className="rounded-lg border p-4 text-xs text-muted-foreground space-y-1">
              <p className="font-medium text-foreground">Trust controls</p>
              <p>
                Result bands: Ready 85–100 · Fixable 60–84 · Conditional 40–59 · Blocked 0–39 · Unknown
                when publisher docs are missing. A secure account never compensates for missing required
                Secure Boot/TPM. Cheat-adjacent software is framed as detection / ToS / malware risk — not
                an accusation.
              </p>
              <p>
                Anti-cheat vendors are policy profiles, not universal rules. BattlEye and Windows EAC stay
                title-dependent; EAC Linux v2 is never merged with Windows EAC.
              </p>
            </div>

            <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4 text-sm space-y-1">
              <p className="font-semibold">Watch for policy changes</p>
              <p className="text-muted-foreground text-xs leading-relaxed">
                Anti-cheat gates move fast (FACEIT IOMMU waves, CoD attestation, Fortnite tournament
                rules). Add this title to your local watchlist and subscribe below — we never store
                credentials; the watchlist stays in your browser.
              </p>
              {game.lastUpdated && (
                <p className="text-xs text-muted-foreground">
                  Matrix row last verified: <span className="font-mono">{game.lastUpdated}</span>
                  {game.enforcementScope
                    ? ` · enforcement: ${game.enforcementScope.replace(/_/g, ' ')}`
                    : ''}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-3">
              <Button onClick={shareResult} variant="secondary">
                {copied ? (
                  <Check className="h-4 w-4 mr-1.5" />
                ) : (
                  <Share2 className="h-4 w-4 mr-1.5" />
                )}
                {copied ? 'Copied summary' : 'Copy shareable result'}
              </Button>
              <Button type="button" variant="secondary" onClick={toggleWatch}>
                {watching ? (
                  <BookmarkCheck className="h-4 w-4 mr-1.5" />
                ) : (
                  <BookmarkPlus className="h-4 w-4 mr-1.5" />
                )}
                {watching ? 'Watching' : 'Watch this game'}
              </Button>
              <Button type="button" variant="outline" onClick={persistProfile}>
                <Save className="h-4 w-4 mr-1.5" /> Save profile
              </Button>
              <Button
                onClick={() => {
                  setPhase('scan');
                  setResult(null);
                }}
              >
                <RotateCcw className="h-4 w-4 mr-1.5" /> Adjust answers & rescan
              </Button>
              <Button variant="outline" onClick={reset}>
                Check another game
              </Button>
              <Button variant="outline" asChild>
                <Link to="/tools/gaming-security-checkup">
                  <Gamepad2 className="h-4 w-4 mr-1.5" /> Account checkup
                </Link>
              </Button>
            </div>

            <div className="pt-2">
              <GamingNewsletterSignup source="tools" />
              <p className="text-[11px] text-muted-foreground mt-2">
                Email alerts for Secure Boot/TPM policy changes, scam waves, and urgent patches.
                Pair with your local watchlist for titles you actually play.
              </p>
            </div>

            <ToolCrossLinks
              related={[
                '/tools/gaming-security-checkup',
                '/tools/steam-scanner',
                '/tools/patch-risk-tracker',
                '/tools/scam-check',
              ]}
            />
          </div>
        )}

        {/* Reference strip */}
        <div className="mt-12 pt-8 border-t">
          <h3 className="text-sm font-semibold mb-3">Result bands</h3>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 text-xs">
            {(Object.keys(BAND_LABELS) as ReadinessBand[]).map((b) => (
              <div key={b} className={cn('rounded-md border px-3 py-2', BAND_STYLE[b].border)}>
                <span className={cn('font-semibold', BAND_STYLE[b].color)}>{BAND_LABELS[b]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
