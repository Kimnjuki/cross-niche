/** Vendor remediation links for Secure Boot / TPM / UEFI changes. */

export interface RemediationLink {
  id: string;
  label: string;
  url: string;
  note: string;
  guideHref?: string;
}

export const MOTHERBOARD_REMEDIATION_LINKS: RemediationLink[] = [
  {
    id: 'generic-order',
    label: 'Safe order — TPM 2.0 + Secure Boot',
    url: '/guides/enable-tpm-2-0-and-secure-boot-gaming-pc',
    note: 'Check Windows → fix Legacy/MBR → UEFI → TPM → Secure Boot → rescan.',
    guideHref: '/guides/enable-tpm-2-0-and-secure-boot-gaming-pc',
  },
  {
    id: 'asus',
    label: 'ASUS — enable TPM / Secure Boot',
    url: 'https://www.asus.com/support/faq/1046233/',
    note: 'PTT / fTPM and Secure Boot paths vary by board family.',
    guideHref: '/guides/asus-enable-tpm-secure-boot',
  },
  {
    id: 'msi',
    label: 'MSI — TPM 2.0 / Secure Boot guides',
    url: 'https://www.msi.com/blog/TPM-2-0-and-Secure-Boot',
    note: 'Use your exact motherboard support page if the blog link differs by region.',
    guideHref: '/guides/msi-enable-tpm-secure-boot',
  },
  {
    id: 'gigabyte',
    label: 'GIGABYTE — TPM / Secure Boot',
    url: 'https://www.gigabyte.com/Support/Consumer/FAQ',
    note: 'Search your board model + Secure Boot / TPM on GIGABYTE Support.',
    guideHref: '/guides/gigabyte-enable-tpm-secure-boot',
  },
  {
    id: 'asrock',
    label: 'ASRock — UEFI security options',
    url: 'https://www.asrock.com/support/',
    note: 'Download your model manual for fTPM / Secure Boot menu names.',
    guideHref: '/guides/asrock-enable-tpm-secure-boot',
  },
  {
    id: 'microsoft-mbr2gpt',
    label: 'Microsoft — MBR2GPT disk conversion',
    url: 'https://learn.microsoft.com/en-us/windows/deployment/mbr-to-gpt',
    note: 'Convert MBR→GPT only after backup; required before Legacy→UEFI in many cases.',
  },
  {
    id: 'microsoft-secure-boot',
    label: 'Microsoft — Secure Boot overview',
    url: 'https://learn.microsoft.com/en-us/windows-hardware/design/device-experiences/oem-secure-boot',
    note: 'Background on why Secure Boot exists; prefer publisher game docs for enforcement.',
  },
];

export const ERROR_GUIDE_LINKS: { code: string; href: string; label: string }[] = [
  {
    code: 'VAN 9001',
    href: '/guides/valorant-van-9001-tpm-fix',
    label: 'Fix VAN 9001 (TPM 2.0)',
  },
  {
    code: 'VAN 9003',
    href: '/guides/valorant-van-9003-secure-boot-fix',
    label: 'Fix VAN 9003 (Secure Boot)',
  },
  {
    code: 'VAN 9005',
    href: '/guides/valorant-van-9005-fix',
    label: 'Fix VAN 9005 (boot stack)',
  },
  {
    code: 'Failed Attestation',
    href: '/guides/call-of-duty-failed-attestation-fix',
    label: 'Fix COD Failed Attestation',
  },
  {
    code: 'Siege Legend',
    href: '/guides/does-rainbow-six-siege-require-secure-boot',
    label: 'Siege Legend Secure Boot',
  },
  {
    code: 'Black Ops 7',
    href: '/guides/does-black-ops-7-require-secure-boot',
    label: 'Black Ops 7 Secure Boot',
  },
];
