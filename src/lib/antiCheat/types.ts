/**
 * Anti-Cheat Compatibility Matrix — shared types.
 * Requirements are versioned, source-linked records — never informal forum claims.
 */

export type VerificationStatus = 'verified' | 'community-reported' | 'unverified';
export type RequirementLevel =
  | 'required'
  | 'recommended'
  | 'conditional'
  | 'optional'
  | 'not_required'
  | 'title_dependent'
  | 'unverified'
  | 'not_supported';

export type DeviceProfile =
  | 'windows_pc'
  | 'linux_desktop'
  | 'steam_deck'
  | 'console'
  | 'mobile';

export type ReadinessBand =
  | 'ready'
  | 'fixable'
  | 'conditional'
  | 'blocked'
  | 'unknown'
  | 'not_supported';

export type LauncherId =
  | 'Steam'
  | 'Epic'
  | 'Battle.net'
  | 'Xbox app'
  | 'Riot Client'
  | 'EA App'
  | 'Ubisoft Connect'
  | 'Rockstar Launcher'
  | 'Publisher';

export type AntiCheatVendorId =
  | 'ricochet'
  | 'eac'
  | 'eac_linux_v2'
  | 'battleye'
  | 'vanguard'
  | 'faceit'
  | 'nprotect'
  | 'fairfight'
  | 'javelin'
  | 'publisher_native'
  | 'console_platform'
  | 'none';

/** Where a hardware gate applies — avoids binary “required for all” false certainty. */
export type EnforcementScope =
  | 'all_online'
  | 'launch'
  | 'ranked_only'
  | 'tournaments_only'
  | 'lobby_check_once'
  | 'wave_rollout'
  | 'title_dependent'
  | 'not_enforced';

export interface SourceLink {
  label: string;
  url: string;
  verifiedAt: string; // ISO date
  status: VerificationStatus;
}

export interface RequirementField {
  value: RequirementLevel | string | boolean;
  notes?: string;
  source?: SourceLink;
  status?: VerificationStatus;
  effectiveFrom?: string;
}

export interface PlatformRequirements {
  minimumOs?: RequirementField;
  secureBoot?: RequirementField;
  tpm?: {
    version?: string;
    status: RequirementLevel;
    notes?: string;
    source?: SourceLink;
  };
  bootMode?: RequirementField;
  diskPartition?: RequirementField;
  virtualization?: RequirementField;
  hvciMemoryIntegrity?: RequirementField;
  iommu?: RequirementField;
  measuredBoot?: RequirementField;
  kernelLockdown?: RequirementField;
  kexec?: RequirementField;
  bpfLsm?: RequirementField;
  signedKernel?: RequirementField;
  proton?: RequirementField;
  support?: RequirementField;
  crossPlayRisk?: RequirementField;
  notes?: string;
}

export interface AntiCheatProfile {
  vendor: AntiCheatVendorId;
  displayName: string;
  kernelComponent: RequirementLevel | 'possible' | 'yes' | 'no' | 'unverified';
  secureBoot: RequirementLevel;
  tpm20: RequirementLevel;
  remoteAttestation: RequirementLevel | 'used' | 'unverified';
  dmaDetection: RequirementLevel | 'active' | 'unverified';
  vmCompatibility: RequirementLevel | 'case_by_case';
  notes?: string;
  lastVerified: string;
  sources: SourceLink[];
}

export interface GameMatrixEntry {
  id: string;
  title: string;
  publisher: string;
  releaseStatus: 'released' | 'upcoming' | 'beta' | 'delisted';
  genre: string;
  launchers: LauncherId[];
  antiCheat: AntiCheatVendorId[];
  /** Optional: how Secure Boot / TPM / IOMMU gates are applied */
  enforcementScope?: EnforcementScope;
  enforcementNotes?: string;
  errorCodes?: { code: string; meaning: string; relatedTo?: string }[];
  regions?: string[];
  platformRequirements: {
    windows?: PlatformRequirements;
    linux?: PlatformRequirements;
    steamDeck?: PlatformRequirements;
    console?: PlatformRequirements;
    mobile?: PlatformRequirements;
  };
  antiCheatProfiles: AntiCheatProfile[];
  riskSignals: string[];
  recommendedActions: string[];
  softwareConflicts?: string[];
  accountAdvice?: string[];
  lastUpdated: string;
}

export interface DeviceAnswers {
  deviceProfile: DeviceProfile;
  osVersion: string;
  secureBoot: 'enabled' | 'disabled' | 'unknown';
  tpm: '2.0' | '1.2' | 'disabled' | 'absent' | 'unknown';
  bootMode: 'uefi' | 'legacy' | 'unknown';
  diskPartition: 'gpt' | 'mbr' | 'unknown';
  virtualization: 'none' | 'hypervisor_on' | 'in_vm' | 'unknown';
  hvci: 'enabled' | 'disabled' | 'unknown';
  iommu: 'enabled' | 'disabled' | 'unknown';
  measuredBoot: 'yes' | 'no' | 'unknown';
  signedKernel: 'yes' | 'no' | 'unknown';
  kernelLockdown: 'integrity' | 'confidentiality' | 'none' | 'unknown';
  kexecDisabled: 'yes' | 'no' | 'unknown';
  bpfLsm: 'active' | 'inactive' | 'unknown';
  protonVersion: string;
  overlaysPresent: boolean;
  dmaOrCaptureHardware: boolean;
  twoFactorEnabled: boolean;
  recoveryCodesSaved: boolean;
  cpuGenerationKnown: boolean;
  cpuMeetsBaseline: 'yes' | 'no' | 'unknown';
}

export interface ScoreBreakdown {
  hardware: number;
  osBoot: number;
  antiCheatPolicy: number;
  accountSecurity: number;
  softwareConflict: number;
}

export interface Finding {
  id: string;
  severity: 'blocker' | 'warning' | 'info';
  title: string;
  detail: string;
  fix?: string;
  tradeoff?: string;
  sourceUrl?: string;
  sourceLabel?: string;
}

export interface ReadinessResult {
  band: ReadinessBand;
  score: number | null;
  label: string;
  summary: string;
  breakdown: ScoreBreakdown;
  findings: Finding[];
  actions: string[];
  officialSources: SourceLink[];
}
