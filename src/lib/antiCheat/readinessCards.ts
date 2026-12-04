/**
 * Security Readiness Cards — pre-launch / day-one summaries derived from the
 * Anti-Cheat Compatibility Matrix. Document-based; not a live device scan.
 */
import { MATRIX_GAMES, getGameById } from './games';
import type { EnforcementScope, GameMatrixEntry, SourceLink } from './types';

export interface GateSummary {
  label: string;
  value: string;
  status?: string;
}

export interface SecurityReadinessCard {
  id: string;
  title: string;
  publisher: string;
  releaseStatus: GameMatrixEntry['releaseStatus'];
  genre: string;
  launchers: string[];
  antiCheat: string[];
  enforcementScope: EnforcementScope | null;
  enforcementNotes: string | null;
  windowsGates: GateSummary[];
  linuxSupport: string;
  steamDeckSupport: string;
  knownErrors: { code: string; meaning: string }[];
  riskSignals: string[];
  recommendedActions: string[];
  accountAdvice: string[];
  officialSources: SourceLink[];
  lastUpdated: string;
  matrixHref: string;
}

function fieldValue(raw: unknown): string {
  if (raw == null) return 'unverified';
  if (typeof raw === 'boolean') return raw ? 'supported' : 'not supported';
  return String(raw).replace(/_/g, ' ');
}

function collectSources(game: GameMatrixEntry): SourceLink[] {
  const seen = new Set<string>();
  const out: SourceLink[] = [];
  const push = (s?: SourceLink) => {
    if (!s?.url || seen.has(s.url)) return;
    seen.add(s.url);
    out.push(s);
  };

  const win = game.platformRequirements.windows;
  if (win) {
    push(win.minimumOs?.source);
    push(win.secureBoot?.source);
    push(win.tpm?.source);
    push(win.bootMode?.source);
    push(win.diskPartition?.source);
  }
  for (const profile of game.antiCheatProfiles) {
    for (const s of profile.sources ?? []) push(s);
  }
  return out;
}

function windowsGates(game: GameMatrixEntry): GateSummary[] {
  const win = game.platformRequirements.windows;
  if (!win) return [{ label: 'Windows requirements', value: 'unverified' }];
  const gates: GateSummary[] = [];
  if (win.minimumOs) {
    gates.push({
      label: 'Minimum OS',
      value: fieldValue(win.minimumOs.value),
      status: win.minimumOs.status,
    });
  }
  if (win.secureBoot) {
    gates.push({
      label: 'Secure Boot',
      value: fieldValue(win.secureBoot.value),
      status: win.secureBoot.status,
    });
  }
  if (win.tpm) {
    gates.push({
      label: 'TPM',
      value: win.tpm.version ? `TPM ${win.tpm.version} · ${win.tpm.status}` : win.tpm.status,
      status: win.tpm.source?.status,
    });
  }
  if (win.bootMode) {
    gates.push({
      label: 'Boot mode',
      value: fieldValue(win.bootMode.value),
      status: win.bootMode.status,
    });
  }
  if (win.diskPartition) {
    gates.push({
      label: 'Disk partition',
      value: fieldValue(win.diskPartition.value),
      status: win.diskPartition.status,
    });
  }
  if (win.virtualization) {
    gates.push({
      label: 'Virtualization',
      value: fieldValue(win.virtualization.value),
      status: win.virtualization.status,
    });
  }
  return gates;
}

function platformSupportLabel(
  support?: { value?: unknown; status?: string; notes?: string },
): string {
  if (!support) return 'unverified';
  const base = fieldValue(support.value);
  return support.notes ? `${base} — ${support.notes}` : base;
}

export function buildReadinessCard(game: GameMatrixEntry): SecurityReadinessCard {
  return {
    id: game.id,
    title: game.title,
    publisher: game.publisher,
    releaseStatus: game.releaseStatus,
    genre: game.genre,
    launchers: game.launchers,
    antiCheat: game.antiCheat,
    enforcementScope: game.enforcementScope ?? null,
    enforcementNotes: game.enforcementNotes ?? null,
    windowsGates: windowsGates(game),
    linuxSupport: platformSupportLabel(game.platformRequirements.linux?.support),
    steamDeckSupport: platformSupportLabel(
      game.platformRequirements.steamDeck?.support ?? game.platformRequirements.linux?.support,
    ),
    knownErrors: (game.errorCodes ?? []).map((e) => ({ code: e.code, meaning: e.meaning })),
    riskSignals: game.riskSignals.slice(0, 8),
    recommendedActions: game.recommendedActions.slice(0, 8),
    accountAdvice: (game.accountAdvice ?? []).slice(0, 6),
    officialSources: collectSources(game),
    lastUpdated: game.lastUpdated,
    matrixHref: `/tools/anti-cheat-matrix?game=${encodeURIComponent(game.id)}`,
  };
}

export function listReadinessCards(): SecurityReadinessCard[] {
  return MATRIX_GAMES.map(buildReadinessCard);
}

export function getReadinessCard(id: string): SecurityReadinessCard | undefined {
  const game = getGameById(id);
  return game ? buildReadinessCard(game) : undefined;
}
