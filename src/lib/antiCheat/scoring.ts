import type {
  DeviceAnswers,
  DeviceProfile,
  Finding,
  GameMatrixEntry,
  PlatformRequirements,
  ReadinessBand,
  ReadinessResult,
  RequirementLevel,
  ScoreBreakdown,
  SourceLink,
} from './types';

const WEIGHTS = {
  hardware: 0.3,
  osBoot: 0.25,
  antiCheatPolicy: 0.2,
  accountSecurity: 0.15,
  softwareConflict: 0.1,
} as const;

function isRequired(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  const v = value.toLowerCase().trim();
  // Exact match only — "not_required" must never count as required.
  return v === 'required' || v === 'must_be_disabled' || v.startsWith('required ');
}

function reqStatus(field?: { value?: unknown; status?: string }): RequirementLevel | string {
  if (!field) return 'unverified';
  if (typeof field.value === 'string') return field.value;
  if (typeof field.value === 'boolean') return field.value ? 'supported' : 'not_supported';
  return 'unverified';
}

function collectSources(game: GameMatrixEntry): SourceLink[] {
  const links: SourceLink[] = [];
  const seen = new Set<string>();
  for (const profile of game.antiCheatProfiles) {
    for (const s of profile.sources) {
      if (!seen.has(s.url)) {
        seen.add(s.url);
        links.push(s);
      }
    }
  }
  const platforms = Object.values(game.platformRequirements);
  for (const p of platforms) {
    if (!p) continue;
    for (const field of Object.values(p)) {
      if (field && typeof field === 'object' && 'source' in field && field.source) {
        const s = field.source as SourceLink;
        if (!seen.has(s.url)) {
          seen.add(s.url);
          links.push(s);
        }
      }
    }
    if (p.tpm?.source && !seen.has(p.tpm.source.url)) {
      seen.add(p.tpm.source.url);
      links.push(p.tpm.source);
    }
  }
  return links;
}

function platformForDevice(
  game: GameMatrixEntry,
  device: DeviceProfile
): PlatformRequirements | undefined {
  switch (device) {
    case 'windows_pc':
      return game.platformRequirements.windows;
    case 'linux_desktop':
      return game.platformRequirements.linux;
    case 'steam_deck':
      return game.platformRequirements.steamDeck ?? game.platformRequirements.linux;
    case 'console':
      return game.platformRequirements.console;
    case 'mobile':
      return game.platformRequirements.mobile;
    default:
      return undefined;
  }
}

function bandFromScore(score: number, hasBlocker: boolean, unknownHeavy: boolean): ReadinessBand {
  // Mandatory firmware/anti-cheat gaps are always blocked — account hygiene cannot compensate.
  if (hasBlocker) return 'blocked';
  if (unknownHeavy && score >= 60) return 'conditional';
  if (score >= 85) return 'ready';
  if (score >= 60) return 'fixable';
  if (score >= 40) return 'conditional';
  return 'blocked';
}

const BAND_LABELS: Record<ReadinessBand, string> = {
  ready: 'Ready to play',
  fixable: 'Fixable before launch',
  conditional: 'Conditional / high caution',
  blocked: 'Blocked / high risk',
  unknown: 'Unknown — verify with publisher',
  not_supported: 'Not supported',
};

/**
 * Transparent readiness score:
 * Hardware×0.30 + OS/Boot×0.25 + Anti-Cheat Policy×0.20 + Account×0.15 + Software Conflict×0.10
 */
export function scoreReadiness(game: GameMatrixEntry, answers: DeviceAnswers): ReadinessResult {
  const findings: Finding[] = [];
  const actions: string[] = [];
  const platform = platformForDevice(game, answers.deviceProfile);
  const sources = collectSources(game);

  // Console / mobile: firmware gates do not apply the same way
  if (answers.deviceProfile === 'console' || answers.deviceProfile === 'mobile') {
    const support = platform?.support;
    const supported =
      support?.value === true ||
      String(support?.value).toLowerCase() === 'supported' ||
      String(support?.value).toLowerCase() === 'true';

    if (platform && support && !supported && support.value !== undefined) {
      return {
        band: 'not_supported',
        score: null,
        label: BAND_LABELS.not_supported,
        summary: `${game.title} is not documented as supported on this device class.`,
        breakdown: { hardware: 0, osBoot: 0, antiCheatPolicy: 0, accountSecurity: 0, softwareConflict: 0 },
        findings: [
          {
            id: 'unsupported',
            severity: 'blocker',
            title: 'Platform not supported',
            detail: platform.notes || 'Publisher does not list this device profile as supported.',
          },
        ],
        actions: game.recommendedActions.slice(0, 3),
        officialSources: sources,
      };
    }

    let account = 50;
    if (answers.twoFactorEnabled) account += 35;
    else {
      account -= 10;
      findings.push({
        id: '2fa',
        severity: 'warning',
        title: '2FA not confirmed',
        detail: 'Console and mobile play still depend on account security.',
        fix: 'Enable authenticator-based 2FA on the platform account.',
      });
    }
    if (answers.recoveryCodesSaved) account += 15;
    account = clamp(account);

    const hardware = 90;
    const osBoot = 90;
    const antiCheatPolicy = 85;
    const softwareConflict = 80;
    const breakdown: ScoreBreakdown = {
      hardware,
      osBoot,
      antiCheatPolicy,
      accountSecurity: account,
      softwareConflict,
    };
    const score = weighted(breakdown);
    if (platform?.crossPlayRisk) {
      findings.push({
        id: 'crossplay',
        severity: 'info',
        title: 'Cross-play exposure',
        detail: String(platform.crossPlayRisk.notes || platform.crossPlayRisk.value),
      });
    }
    return {
      band: bandFromScore(score, false, false),
      score,
      label: BAND_LABELS[bandFromScore(score, false, false)],
      summary: `Account and social risk matter more than firmware for ${answers.deviceProfile.replace('_', ' ')} play.`,
      breakdown,
      findings,
      actions: [...(game.accountAdvice || []), ...game.recommendedActions].slice(0, 6),
      officialSources: sources,
    };
  }

  // No platform requirements documented
  if (!platform) {
    return {
      band: 'unknown',
      score: null,
      label: BAND_LABELS.unknown,
      summary: `Publisher has not published a verifiable requirement set for this device profile.`,
      breakdown: { hardware: 0, osBoot: 0, antiCheatPolicy: 0, accountSecurity: 0, softwareConflict: 0 },
      findings: [
        {
          id: 'unknown-platform',
          severity: 'info',
          title: 'No verified matrix row',
          detail: 'Avoid false certainty. Check official support links before buying or installing.',
        },
      ],
      actions: game.recommendedActions,
      officialSources: sources,
    };
  }

  const supportVal = String(reqStatus(platform.support)).toLowerCase();
  if (
    supportVal.includes('not_supported') ||
    supportVal === 'false' ||
    supportVal === 'unsupported'
  ) {
    return {
      band: 'not_supported',
      score: null,
      label: BAND_LABELS.not_supported,
      summary: `${game.title} is marked not supported on this OS/device path.`,
      breakdown: { hardware: 0, osBoot: 0, antiCheatPolicy: 0, accountSecurity: 0, softwareConflict: 0 },
      findings: [
        {
          id: 'not-supported',
          severity: 'blocker',
          title: 'Not supported',
          detail: platform.notes || 'Official or verified guidance indicates this configuration is unsupported.',
        },
      ],
      actions: ['Do not buy/install expecting anti-cheat compatibility', ...game.recommendedActions.slice(0, 3)],
      officialSources: sources,
    };
  }

  let hardware = 100;
  let osBoot = 100;
  let antiCheatPolicy = 100;
  let accountSecurity = 100;
  let softwareConflict = 100;
  let hasBlocker = false;
  let unknownCount = 0;

  const needsSecureBoot = isRequired(platform.secureBoot?.value) ||
    game.antiCheatProfiles.some((p) => p.secureBoot === 'required');
  const needsTpm = platform.tpm?.status === 'required' ||
    game.antiCheatProfiles.some((p) => p.tpm20 === 'required');
  const needsUefi = String(platform.bootMode?.value || '').toUpperCase().includes('UEFI');
  const needsGpt = String(platform.diskPartition?.value || '').toUpperCase().includes('GPT');

  // ── OS / Boot ──────────────────────────────────────────────────────────
  if (needsSecureBoot) {
    if (answers.secureBoot === 'disabled') {
      hasBlocker = true;
      osBoot -= 45;
      antiCheatPolicy -= 30;
      findings.push({
        id: 'secure-boot',
        severity: 'blocker',
        title: 'Secure Boot required but disabled',
        detail: 'This title’s anti-cheat profile expects Secure Boot enabled.',
        fix: 'Enable Secure Boot in UEFI firmware, then rescan.',
        tradeoff: 'Usually no FPS cost; may require re-enrolling boot keys on custom setups.',
        sourceUrl: platform.secureBoot?.source?.url || sources[0]?.url,
        sourceLabel: platform.secureBoot?.source?.label || sources[0]?.label,
      });
      actions.push('Enable Secure Boot in UEFI');
    } else if (answers.secureBoot === 'unknown') {
      unknownCount += 1;
      osBoot -= 20;
      findings.push({
        id: 'secure-boot-unknown',
        severity: 'warning',
        title: 'Secure Boot status unknown',
        detail: 'Verify in UEFI or Windows → System Information → Secure Boot State.',
        fix: 'Confirm Secure Boot is On before purchase if this title requires it.',
      });
    }
  }

  if (needsTpm) {
    if (answers.tpm === 'disabled' || answers.tpm === 'absent' || answers.tpm === '1.2') {
      hasBlocker = true;
      hardware -= 40;
      antiCheatPolicy -= 25;
      findings.push({
        id: 'tpm',
        severity: 'blocker',
        title: answers.tpm === '1.2' ? 'TPM 1.2 is insufficient' : 'TPM 2.0 required but missing',
        detail: 'RICOCHET / Vanguard-class profiles require TPM 2.0 (Intel PTT or AMD fTPM).',
        fix: 'Enable TPM 2.0 / fTPM / PTT in UEFI. Supported Intel starts ~8th Gen; AMD ~Ryzen 2000.',
        tradeoff: 'No measurable FPS impact for enabling fTPM/PTT.',
        sourceUrl: platform.tpm?.source?.url || sources[0]?.url,
        sourceLabel: platform.tpm?.source?.label || sources[0]?.label,
      });
      actions.push('Enable TPM 2.0 in UEFI');
    } else if (answers.tpm === 'unknown') {
      unknownCount += 1;
      hardware -= 18;
      findings.push({
        id: 'tpm-unknown',
        severity: 'warning',
        title: 'TPM status unknown',
        detail: 'Check Windows Security → Device security → Security processor, or `tpm.msc`.',
      });
    }
  }

  if (needsUefi && answers.bootMode === 'legacy') {
    hasBlocker = true;
    osBoot -= 35;
    findings.push({
      id: 'boot-mode',
      severity: 'blocker',
      title: 'UEFI boot required',
      detail: 'Legacy BIOS boot is incompatible with Secure Boot / GPT requirements for this title.',
      fix: 'Switch boot mode from Legacy to UEFI (backup first).',
      tradeoff: 'May require OS reinstall or careful repair if the disk is still MBR.',
    });
    actions.push('Switch boot mode from Legacy to UEFI');
  } else if (needsUefi && answers.bootMode === 'unknown') {
    unknownCount += 1;
    osBoot -= 12;
  }

  if (needsGpt && answers.diskPartition === 'mbr') {
    hasBlocker = true;
    osBoot -= 30;
    findings.push({
      id: 'gpt',
      severity: 'blocker',
      title: 'GPT disk partitioning required',
      detail: 'MBR disks block Secure Boot / UEFI requirements used by hardware-rooted anti-cheat.',
      fix: 'Convert MBR → GPT only after a full backup (e.g. Microsoft MBR2GPT where eligible).',
      tradeoff: 'Conversion is risky without backups; plan downtime.',
    });
    actions.push('Convert disk partitioning from MBR to GPT only after backup');
  }

  // Linux / Deck hard requirements for EAC Linux v2 style profiles
  const linuxStrict = answers.deviceProfile === 'linux_desktop' || answers.deviceProfile === 'steam_deck';
  const usesEacLinux = game.antiCheat.includes('eac_linux_v2');
  if (linuxStrict && usesEacLinux) {
    antiCheatPolicy -= 5;
    if (answers.signedKernel !== 'yes') {
      if (answers.signedKernel === 'no') {
        hasBlocker = true;
        antiCheatPolicy -= 35;
        findings.push({
          id: 'signed-kernel',
          severity: 'blocker',
          title: 'Signed kernel required (EAC Linux v2)',
          detail: 'Custom or unsigned kernels fail the Linux v2 boot-integrity model.',
          fix: 'Use a trusted signed kernel from your distro / SteamOS.',
        });
      } else unknownCount += 1;
    }
    if (isRequired(platform.iommu?.value) || usesEacLinux) {
      if (answers.iommu === 'disabled') {
        hasBlocker = true;
        hardware -= 25;
        findings.push({
          id: 'iommu',
          severity: 'blocker',
          title: 'IOMMU required',
          detail: 'EAC Linux v2 expects IOMMU enabled.',
          fix: 'Enable IOMMU (Intel VT-d / AMD-Vi) in firmware.',
        });
      } else if (answers.iommu === 'unknown') unknownCount += 1;
    }
    if (answers.kernelLockdown !== 'integrity' && answers.kernelLockdown !== 'unknown') {
      hasBlocker = true;
      osBoot -= 25;
      findings.push({
        id: 'lockdown',
        severity: 'blocker',
        title: 'Kernel lockdown integrity mode required',
        detail: 'EAC Linux v2 expects lockdown in integrity mode.',
        fix: 'Configure kernel lockdown=integrity per distro guidance.',
      });
    } else if (answers.kernelLockdown === 'unknown') unknownCount += 1;

    if (answers.kexecDisabled === 'no') {
      hasBlocker = true;
      osBoot -= 20;
      findings.push({
        id: 'kexec',
        severity: 'blocker',
        title: 'kexec must be disabled',
        detail: 'EAC Linux v2 requires kexec disabled.',
        fix: 'Disable kexec according to your distro’s anti-cheat guidance.',
      });
    } else if (answers.kexecDisabled === 'unknown') unknownCount += 1;

    if (answers.bpfLsm === 'inactive') {
      hasBlocker = true;
      osBoot -= 20;
      findings.push({
        id: 'bpf-lsm',
        severity: 'blocker',
        title: 'BPF LSM must be active',
        detail: 'EAC Linux v2 expects an active BPF LSM.',
        fix: 'Enable BPF LSM in kernel/boot config.',
      });
    } else if (answers.bpfLsm === 'unknown') unknownCount += 1;

    if (answers.deviceProfile === 'steam_deck') {
      findings.push({
        id: 'deck-note',
        severity: 'info',
        title: 'Steam Deck is not “compatible” just because it runs',
        detail:
          'Assess SteamOS version, Secure Boot/key enrollment, TPM, IOMMU, Proton version, dock/eGPU/capture DMA exposure, and account recovery if the handheld is lost.',
      });
    }
  }

  // Virtualization / DMA
  if (answers.virtualization === 'in_vm') {
    const vmPolicy = game.antiCheatProfiles.some(
      (p) => p.vmCompatibility === 'not_supported'
    );
    if (vmPolicy) {
      hasBlocker = true;
      antiCheatPolicy -= 40;
      findings.push({
        id: 'vm',
        severity: 'blocker',
        title: 'Virtual machine not supported',
        detail: 'This anti-cheat profile rejects typical VM setups.',
        fix: 'Play on bare metal with required firmware security enabled.',
      });
    } else {
      antiCheatPolicy -= 20;
      softwareConflict -= 10;
      findings.push({
        id: 'vm-conditional',
        severity: 'warning',
        title: 'VM compatibility is case-by-case',
        detail: 'Even when not explicitly banned, VMs often fail attestation or ToS checks.',
      });
    }
  }

  if (answers.dmaOrCaptureHardware) {
    antiCheatPolicy -= 25;
    softwareConflict -= 15;
    findings.push({
      id: 'dma',
      severity: 'warning',
      title: 'DMA / capture / second-PC hardware present',
      detail:
        'Hardware-rooted anti-cheat (e.g. RICOCHET) actively looks for DMA-style cheat setups. Capture cards are not automatically cheats — but they increase scrutiny and false-positive risk.',
      fix: 'Remove unverified DMA tools before launch; keep capture hardware on documented, non-cheat configurations.',
      tradeoff: 'Some streaming capture setups remain fine; cheat-adjacent DMA boards are high risk.',
    });
    actions.push('Remove unverified cheat tools and DMA hardware before launch');
  }

  // Software conflicts
  if (answers.overlaysPresent) {
    softwareConflict -= 20;
    findings.push({
      id: 'overlays',
      severity: 'warning',
      title: 'Overlays / injection-style software present',
      detail: 'RGB suites, overlays, and injectors can conflict with kernel anti-cheat.',
      fix: 'Disable non-essential overlays, then rescan after a clean reboot.',
      tradeoff: 'Losing an overlay may cost convenience, not FPS.',
    });
  }

  // Account security — cannot compensate for missing Secure Boot/TPM
  if (!answers.twoFactorEnabled) {
    accountSecurity -= 45;
    findings.push({
      id: 'account-2fa',
      severity: 'warning',
      title: 'Account 2FA not enabled',
      detail: 'A launchable PC can still be high-risk if the account is easy to take over.',
      fix: 'Enable authenticator 2FA (prefer app/hardware key over SMS).',
    });
    actions.push(...(game.accountAdvice || []).slice(0, 2));
  }
  if (!answers.recoveryCodesSaved) {
    accountSecurity -= 20;
    findings.push({
      id: 'recovery-codes',
      severity: 'info',
      title: 'Recovery codes not confirmed saved',
      detail: 'Save recovery codes offline before spending money on the title.',
    });
  }

  // Title-dependent / unverified dampening
  const titleDependent =
    String(platform.secureBoot?.value).includes('title_dependent') ||
    platform.tpm?.status === 'title_dependent' ||
    String(platform.secureBoot?.status) === 'unverified';
  if (titleDependent && !needsSecureBoot && !needsTpm) {
    unknownCount += 1;
    findings.push({
      id: 'title-dependent',
      severity: 'info',
      title: 'Requirements are title-dependent',
      detail:
        'This anti-cheat vendor has no universal Secure Boot/TPM baseline. We avoid generic claims — verify the publisher’s current article.',
    });
  }

  if (supportVal.includes('unverified')) {
    unknownCount += 2;
  }

  hardware = clamp(hardware);
  osBoot = clamp(osBoot);
  antiCheatPolicy = clamp(antiCheatPolicy);
  accountSecurity = clamp(accountSecurity);
  softwareConflict = clamp(softwareConflict);

  const breakdown: ScoreBreakdown = {
    hardware,
    osBoot,
    antiCheatPolicy,
    accountSecurity,
    softwareConflict,
  };
  const score = weighted(breakdown);
  const unknownHeavy = unknownCount >= 3;

  let band = bandFromScore(score, hasBlocker, unknownHeavy);
  if (!hasBlocker && unknownHeavy && score >= 70 && band === 'ready') {
    band = 'conditional';
  }
  if (
    !needsSecureBoot &&
    !needsTpm &&
    unknownHeavy &&
    supportVal.includes('unverified') &&
    answers.deviceProfile !== 'windows_pc'
  ) {
    band = 'unknown';
  }

  // Merge recommended actions without dupes
  for (const a of game.recommendedActions) {
    if (!actions.includes(a)) actions.push(a);
  }

  const summary =
    band === 'ready'
      ? 'Meets known requirements with no material blockers on the answers you provided.'
      : band === 'fixable'
        ? 'One or more settings can likely be corrected — follow remediation, then rescan.'
        : band === 'conditional'
          ? 'May work only with specific hardware, OS, or configuration. Review exceptions before purchasing.'
          : band === 'blocked'
            ? 'A mandatory requirement appears absent or unsupported. Do not buy/install until resolved.'
            : band === 'unknown'
              ? 'Publisher has not published a verifiable requirement for this path — avoid false certainty.'
              : BAND_LABELS[band];

  return {
    band: band === 'unknown' ? 'unknown' : band,
    score: band === 'unknown' ? null : score,
    label: BAND_LABELS[band],
    summary,
    breakdown,
    findings,
    actions: actions.slice(0, 8),
    officialSources: sources,
  };
}

function weighted(b: ScoreBreakdown): number {
  return Math.round(
    b.hardware * WEIGHTS.hardware +
      b.osBoot * WEIGHTS.osBoot +
      b.antiCheatPolicy * WEIGHTS.antiCheatPolicy +
      b.accountSecurity * WEIGHTS.accountSecurity +
      b.softwareConflict * WEIGHTS.softwareConflict
  );
}

function clamp(n: number): number {
  return Math.max(0, Math.min(100, n));
}

export function defaultAnswers(device: DeviceProfile): DeviceAnswers {
  return {
    deviceProfile: device,
    osVersion:
      device === 'windows_pc'
        ? 'windows_11'
        : device === 'steam_deck'
          ? 'steamos'
          : device === 'linux_desktop'
            ? 'ubuntu'
            : device === 'console'
              ? 'console'
              : 'mobile',
    secureBoot: 'unknown',
    tpm: 'unknown',
    bootMode: 'unknown',
    diskPartition: 'unknown',
    virtualization: 'unknown',
    hvci: 'unknown',
    iommu: 'unknown',
    measuredBoot: 'unknown',
    signedKernel: 'unknown',
    kernelLockdown: 'unknown',
    kexecDisabled: 'unknown',
    bpfLsm: 'unknown',
    protonVersion: '',
    overlaysPresent: false,
    dmaOrCaptureHardware: false,
    twoFactorEnabled: false,
    recoveryCodesSaved: false,
    cpuGenerationKnown: false,
    cpuMeetsBaseline: 'unknown',
  };
}

export { WEIGHTS, BAND_LABELS };
