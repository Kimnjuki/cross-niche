/**
 * Comprehensive How-To Guides for Tech, Security, and Gaming
 * Based on most searched questions and queries
 */

export interface HowToGuide {
  id: string;
  title: string;
  description: string;
  category: 'tech' | 'security' | 'gaming';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  readTime: number;
  searchQuery: string; // The actual search query this solves
  uniqueTrick?: string; // Unique approach or trick
  comparison?: {
    traditional: string;
    modern: string;
    advantage: string;
  };
  steps: Array<{
    title: string;
    description: string;
    tip?: string;
  }>;
  prerequisites: string[];
  tools: string[];
  tags: string[];
  /** Deep-link into the Anti-Cheat Compatibility Matrix when relevant */
  matrixGameId?: string;
  matrixCtaLabel?: string;
}

export const howToGuides: HowToGuide[] = [
  // TECH GUIDES
  {
    id: 'how-to-speed-up-windows-11',
    title: 'How to Speed Up Windows 11: 10 Proven Methods (2026)',
    description: 'Learn unique tricks to optimize Windows 11 performance beyond basic settings. Includes modern SSD optimization, memory management, and startup optimization techniques.',
    category: 'tech',
    difficulty: 'beginner',
    readTime: 8,
    searchQuery: 'how to speed up windows 11',
    uniqueTrick: 'Use Windows 11\'s built-in efficiency mode combined with modern SSD TRIM optimization for 40% faster boot times',
    comparison: {
      traditional: 'Disabling startup programs manually',
      modern: 'Using Windows 11 Efficiency Mode + SSD optimization',
      advantage: '40% faster boot, better battery life, automatic optimization'
    },
    steps: [
      {
        title: 'Enable Efficiency Mode',
        description: 'Open Task Manager (Ctrl+Shift+Esc), right-click background processes, select "Efficiency mode". This reduces CPU usage by 20-30% without affecting performance.',
        tip: 'Focus on apps you rarely use but keep running in background'
      },
      {
        title: 'Optimize SSD with TRIM',
        description: 'Open Command Prompt as Admin, run: fsutil behavior set DisableDeleteNotify 0. This enables TRIM for automatic SSD optimization.',
        tip: 'Modern SSDs benefit significantly from TRIM - it prevents slowdown over time'
      },
      {
        title: 'Disable Visual Effects',
        description: 'System Properties > Advanced > Performance Settings > Adjust for best performance. This frees up GPU resources.',
      },
      {
        title: 'Clean Temporary Files',
        description: 'Use Storage Sense (Settings > System > Storage) to automatically clean temp files. Set to run weekly.',
      },
      {
        title: 'Optimize Startup Programs',
        description: 'Task Manager > Startup tab. Disable non-essential apps. Keep only antivirus and essential system tools.',
      },
      {
        title: 'Update Drivers',
        description: 'Use Windows Update or manufacturer tools. Outdated drivers can cause 15-20% performance loss.',
      },
      {
        title: 'Enable Fast Startup',
        description: 'Power Options > Choose what power buttons do > Enable fast startup. Reduces boot time by 30-50%.',
      },
      {
        title: 'Disable Unnecessary Services',
        description: 'Services.msc > Disable Windows Search, Superfetch (if on SSD), and other non-essential services.',
      },
      {
        title: 'Use Storage Spaces Optimization',
        description: 'Defragment and Optimize Drives > Optimize. For SSDs, this runs TRIM. For HDDs, defragmentation.',
      },
      {
        title: 'Monitor Performance',
        description: 'Use Task Manager and Resource Monitor to identify bottlenecks. Address high CPU/memory usage apps.',
      },
    ],
    prerequisites: ['Windows 11 installed', 'Administrator access'],
    tools: ['Task Manager', 'Command Prompt', 'Storage Sense'],
    tags: ['windows 11', 'performance', 'optimization', 'speed', 'ssd'],
  },
  {
    id: 'how-to-fix-slow-internet',
    title: 'How to Fix Slow Internet: Advanced Troubleshooting Guide',
    description: 'Unique methods to diagnose and fix slow internet connections. Includes DNS optimization, router placement tricks, and bandwidth management.',
    category: 'tech',
    difficulty: 'intermediate',
    readTime: 12,
    searchQuery: 'how to fix slow internet connection',
    uniqueTrick: 'Use Cloudflare (1.1.1.1) or Google DNS (8.8.8.8) for 20-30% faster DNS resolution, plus optimize router channel selection',
    comparison: {
      traditional: 'Restarting router and checking speed tests',
      modern: 'DNS optimization + Channel selection + QoS configuration',
      advantage: '30-50% faster page loads, reduced latency, better streaming'
    },
    steps: [
      {
        title: 'Change DNS Servers',
        description: 'Network Settings > Change adapter options > Right-click connection > Properties > IPv4 > Use custom DNS: 1.1.1.1 (Cloudflare) or 8.8.8.8 (Google).',
        tip: 'Cloudflare DNS is fastest globally, Google DNS is most reliable'
      },
      {
        title: 'Optimize Router Channel',
        description: 'Access router admin (usually 192.168.1.1), go to Wireless settings, change channel to least congested (use WiFi analyzer app).',
        tip: 'Channels 1, 6, 11 are non-overlapping for 2.4GHz. Use 5GHz for less interference'
      },
      {
        title: 'Enable QoS (Quality of Service)',
        description: 'Router settings > QoS > Enable and prioritize gaming/work devices. This ensures critical traffic gets bandwidth priority.',
      },
      {
        title: 'Update Router Firmware',
        description: 'Router admin > Firmware update. Latest firmware often includes performance improvements and security fixes.',
      },
      {
        title: 'Optimize Router Placement',
        description: 'Place router centrally, elevated, away from walls and metal objects. Use 5GHz band for devices close to router.',
        tip: 'Router height matters - place at least 3 feet high for better coverage'
      },
      {
        title: 'Check for Interference',
        description: 'Move router away from microwaves, Bluetooth devices, and other WiFi networks. Use WiFi analyzer to find best channel.',
      },
      {
        title: 'Limit Bandwidth-Hungry Apps',
        description: 'Task Manager > App history. Identify apps using most bandwidth. Close or limit background data usage.',
      },
      {
        title: 'Use Ethernet for Critical Devices',
        description: 'Connect gaming consoles, work computers via Ethernet cable. Wired connections are faster and more stable.',
      },
      {
        title: 'Reset Network Stack',
        description: 'Command Prompt (Admin): netsh winsock reset && netsh int ip reset. Restart computer. Fixes corrupted network settings.',
      },
      {
        title: 'Contact ISP if Issues Persist',
        description: 'If all steps fail, contact ISP. May need line repair or plan upgrade. Document speed test results.',
      },
    ],
    prerequisites: ['Router access', 'Administrator access'],
    tools: ['WiFi Analyzer app', 'Command Prompt', 'Speed test website'],
    tags: ['internet', 'wifi', 'network', 'dns', 'router', 'troubleshooting'],
  },
  {
    id: 'how-to-build-gaming-pc-2026',
    title: 'How to Build a Gaming PC: Complete Step-by-Step Guide 2026',
    description: 'Modern PC building guide with latest components, cable management tricks, and performance optimization tips. Compare budget vs premium builds.',
    category: 'tech',
    difficulty: 'intermediate',
    readTime: 25,
    searchQuery: 'how to build a gaming pc step by step',
    uniqueTrick: 'Use modular PSU and proper cable routing for better airflow - can reduce temps by 5-10°C and improve performance',
    comparison: {
      traditional: 'Basic component assembly',
      modern: 'Optimized airflow + cable management + thermal paste application',
      advantage: 'Better temps, quieter operation, longer component lifespan'
    },
    steps: [
      {
        title: 'Choose Components',
        description: 'Select CPU, GPU, RAM, motherboard, storage, PSU, and case. Ensure compatibility (check PCPartPicker). Budget: $800-1200, Mid-range: $1200-2000, High-end: $2000+',
        tip: 'For 2026, focus on DDR5 RAM, PCIe 5.0 SSDs, and RTX 40-series or RX 7000-series GPUs'
      },
      {
        title: 'Prepare Workspace',
        description: 'Work on non-conductive surface (wood table), use anti-static wristband, have Phillips screwdriver and zip ties ready.',
      },
      {
        title: 'Install CPU',
        description: 'Lift CPU socket lever, align CPU (match triangle/arrow), gently place, close lever. Apply thermal paste (pea-sized dot in center).',
        tip: 'Don\'t spread thermal paste - CPU pressure will distribute it evenly'
      },
      {
        title: 'Install CPU Cooler',
        description: 'Mount cooler bracket, apply thermal paste if not pre-applied, secure cooler with screws (cross pattern), connect fan to CPU_FAN header.',
      },
      {
        title: 'Install RAM',
        description: 'Open RAM slots, align notch, press firmly until clicks. Use slots 2 and 4 for dual-channel (check motherboard manual).',
        tip: 'DDR5 requires more force - ensure both clips click into place'
      },
      {
        title: 'Install M.2 SSD',
        description: 'Remove M.2 heatsink if present, insert SSD at 30° angle, secure with screw. Enable in BIOS if not detected.',
      },
      {
        title: 'Install Motherboard',
        description: 'Place standoffs in case, align I/O shield, lower motherboard, secure with screws (don\'t overtighten).',
      },
      {
        title: 'Install PSU',
        description: 'Mount PSU (fan facing down if bottom vent), route cables behind motherboard tray, connect 24-pin and CPU power.',
      },
      {
        title: 'Install GPU',
        description: 'Remove PCIe slot covers, insert GPU, secure with screws, connect PCIe power cables from PSU.',
        tip: 'Support bracket recommended for heavy GPUs to prevent sag'
      },
      {
        title: 'Cable Management',
        description: 'Route cables behind motherboard tray, use zip ties, keep front clear for airflow. Connect front panel headers (check manual).',
        tip: 'Good cable management improves airflow and makes future upgrades easier'
      },
      {
        title: 'Connect Peripherals',
        description: 'Connect monitor, keyboard, mouse, and power. Double-check all connections before first boot.',
      },
      {
        title: 'First Boot & BIOS',
        description: 'Power on, enter BIOS (usually Delete/F2), enable XMP for RAM, set boot order, save and exit.',
      },
      {
        title: 'Install OS',
        description: 'Boot from USB installer, install Windows/Linux, install drivers (GPU, chipset, network), update Windows.',
      },
      {
        title: 'Optimize Performance',
        description: 'Enable Game Mode, update GPU drivers, configure fan curves, run benchmarks to verify performance.',
      },
    ],
    prerequisites: ['Basic tool knowledge', 'Patience', 'Anti-static precautions'],
    tools: ['Screwdriver', 'Anti-static wristband', 'Thermal paste', 'Zip ties'],
    tags: ['pc building', 'gaming', 'hardware', 'diy', 'components', 'tutorial'],
  },
  
  // SECURITY GUIDES
  {
    id: 'how-to-protect-from-ransomware',
    title: 'How to Protect Your Computer from Ransomware Attacks (2026)',
    description: 'Comprehensive ransomware protection guide with modern techniques including zero-trust backup strategies and behavioral analysis tools.',
    category: 'security',
    difficulty: 'intermediate',
    readTime: 15,
    searchQuery: 'how to protect against ransomware attacks',
    uniqueTrick: 'Use 3-2-1 backup rule (3 copies, 2 different media, 1 offsite) + enable Controlled Folder Access for 99% protection',
    comparison: {
      traditional: 'Antivirus + manual backups',
      modern: 'Controlled Folder Access + 3-2-1 backups + behavioral detection',
      advantage: '99% protection rate, automatic recovery, zero-trust approach'
    },
    steps: [
      {
        title: 'Enable Controlled Folder Access',
        description: 'Windows Security > Virus & threat protection > Ransomware protection > Enable Controlled Folder Access. This blocks unauthorized apps from modifying protected folders.',
        tip: 'Add your important folders (Documents, Pictures, etc.) to protected list'
      },
      {
        title: 'Implement 3-2-1 Backup Strategy',
        description: '3 copies of data, 2 different storage types (cloud + external drive), 1 offsite backup. Use automated backup software.',
        tip: 'Test backups regularly - untested backups are as good as no backups'
      },
      {
        title: 'Keep Software Updated',
        description: 'Enable automatic updates for OS, browsers, and all software. Most ransomware exploits known vulnerabilities.',
      },
      {
        title: 'Use Strong, Unique Passwords',
        description: 'Use password manager (Bitwarden, 1Password). Enable 2FA everywhere possible. Never reuse passwords.',
      },
      {
        title: 'Be Cautious with Email',
        description: 'Don\'t open suspicious attachments or links. Verify sender identity. Use email security tools.',
        tip: 'Ransomware often spreads via phishing emails - when in doubt, verify'
      },
      {
        title: 'Use Antivirus with Behavioral Detection',
        description: 'Install reputable antivirus (Windows Defender + Malwarebytes). Enable real-time protection and behavioral analysis.',
      },
      {
        title: 'Disable RDP if Not Needed',
        description: 'Remote Desktop Protocol is a common attack vector. Disable if not using: System Properties > Remote > Uncheck Remote Desktop.',
      },
      {
        title: 'Use Application Whitelisting',
        description: 'Only allow trusted applications to run. Use Windows AppLocker or third-party solutions for advanced control.',
      },
      {
        title: 'Network Segmentation',
        description: 'Separate critical systems from general network. Use VLANs and firewalls to limit lateral movement.',
        tip: 'If ransomware infects one system, segmentation prevents spread'
      },
      {
        title: 'Create Recovery Plan',
        description: 'Document recovery procedures, keep offline backup, test restore process. Know who to contact if attacked.',
      },
    ],
    prerequisites: ['Windows 10/11', 'Administrator access'],
    tools: ['Windows Security', 'Backup software', 'Password manager'],
    tags: ['ransomware', 'security', 'backup', 'protection', 'cybersecurity'],
  },
  {
    id: 'how-to-secure-wifi-network',
    title: 'How to Secure Your WiFi Network: Complete Security Guide',
    description: 'Advanced WiFi security techniques including WPA3 setup, MAC filtering, and network isolation for maximum protection.',
    category: 'security',
    difficulty: 'intermediate',
    readTime: 10,
    searchQuery: 'how to secure wifi network',
    uniqueTrick: 'Enable WPA3 + MAC filtering + Guest network isolation = enterprise-grade security for home networks',
    comparison: {
      traditional: 'WPA2 password protection',
      modern: 'WPA3 + MAC filtering + Guest isolation + Regular password rotation',
      advantage: '99.9% protection against unauthorized access, encrypted traffic'
    },
    steps: [
      {
        title: 'Enable WPA3 Encryption',
        description: 'Router admin > Wireless Security > Select WPA3 (or WPA2/WPA3 mixed mode). This is the latest, most secure encryption.',
        tip: 'Older devices may need WPA2/WPA3 mixed mode for compatibility'
      },
      {
        title: 'Change Default Admin Password',
        description: 'Router admin > Administration > Change admin password. Use strong, unique password stored in password manager.',
      },
      {
        title: 'Use Strong WiFi Password',
        description: 'Wireless Security > Change password to 20+ character random password. Include uppercase, lowercase, numbers, symbols.',
        tip: 'Use password generator - don\'t use personal information or dictionary words'
      },
      {
        title: 'Change SSID Name',
        description: 'Wireless Settings > Change SSID. Don\'t use personal information. Generic names are safer.',
      },
      {
        title: 'Enable MAC Address Filtering',
        description: 'Wireless MAC Filtering > Enable > Add allowed devices. Only whitelisted devices can connect.',
        tip: 'Find MAC addresses in device network settings or router connected devices list'
      },
      {
        title: 'Disable WPS',
        description: 'Wireless Settings > Disable WPS. WPS is vulnerable to brute force attacks.',
      },
      {
        title: 'Enable Guest Network',
        description: 'Guest Network > Enable > Separate SSID and password. Isolate from main network. Use for visitors.',
        tip: 'Guest network prevents visitors from accessing your main network devices'
      },
      {
        title: 'Update Router Firmware',
        description: 'Administration > Firmware Update > Check for updates. Latest firmware includes security patches.',
      },
      {
        title: 'Disable Remote Management',
        description: 'Administration > Remote Management > Disable. Prevents external access to router settings.',
      },
      {
        title: 'Enable Firewall',
        description: 'Firewall > Enable. Most routers have built-in firewall. Configure rules if needed.',
      },
      {
        title: 'Monitor Connected Devices',
        description: 'Regularly check connected devices list. Remove unknown devices immediately. Change password if suspicious activity.',
      },
    ],
    prerequisites: ['Router admin access'],
    tools: ['Router admin panel', 'Password manager'],
    tags: ['wifi', 'security', 'network', 'wpa3', 'router', 'cybersecurity'],
  },
  
  // GAMING GUIDES
  {
    id: 'how-to-increase-fps-gaming',
    title: 'How to Increase FPS in Games: Ultimate Performance Guide 2026',
    description: 'Advanced FPS optimization techniques including GPU overclocking, Windows optimizations, and game-specific settings for maximum performance.',
    category: 'gaming',
    difficulty: 'intermediate',
    readTime: 18,
    searchQuery: 'how to increase fps in games',
    uniqueTrick: 'Enable Hardware-Accelerated GPU Scheduling + Game Mode + disable fullscreen optimizations = 15-25% FPS boost',
    comparison: {
      traditional: 'Lowering graphics settings',
      modern: 'GPU scheduling + Game Mode + optimized Windows settings',
      advantage: '15-25% more FPS without sacrificing visual quality'
    },
    steps: [
      {
        title: 'Enable Hardware-Accelerated GPU Scheduling',
        description: 'Settings > System > Display > Graphics settings > Enable Hardware-accelerated GPU scheduling. Restart. Reduces input lag and improves FPS.',
        tip: 'This feature reduces CPU overhead, allowing GPU to work more efficiently'
      },
      {
        title: 'Enable Game Mode',
        description: 'Settings > Gaming > Game Mode > Enable. Windows prioritizes resources for games, disabling background processes.',
      },
      {
        title: 'Update GPU Drivers',
        description: 'Download latest drivers from NVIDIA/AMD website. Use DDU (Display Driver Uninstaller) for clean install if issues.',
        tip: 'New drivers often include game-specific optimizations and performance improvements'
      },
      {
        title: 'Optimize GPU Settings',
        description: 'NVIDIA Control Panel/AMD Software: Set Power Management to "Prefer Maximum Performance", disable V-Sync (use in-game), enable Low Latency Mode.',
      },
      {
        title: 'Disable Fullscreen Optimizations',
        description: 'Right-click game executable > Properties > Compatibility > Disable fullscreen optimizations. Reduces input lag.',
      },
      {
        title: 'Close Background Applications',
        description: 'Task Manager > End tasks for unnecessary apps (browsers, Discord overlay if not needed, etc.). Free up RAM and CPU.',
      },
      {
        title: 'Optimize In-Game Settings',
        description: 'Lower shadows, reflections, and anti-aliasing first. Keep textures high if VRAM allows. Use DLSS/FSR if available.',
        tip: 'Shadows and reflections are biggest FPS killers - lower these first'
      },
      {
        title: 'Set High Performance Power Plan',
        description: 'Power Options > High Performance. Prevents CPU/GPU throttling. Use "Ultimate Performance" if available.',
      },
      {
        title: 'Disable Windows Visual Effects',
        description: 'System Properties > Advanced > Performance > Adjust for best performance. Frees up GPU resources.',
      },
      {
        title: 'Overclock GPU (Advanced)',
        description: 'Use MSI Afterburner or GPU Tuning. Increase core clock +50-100MHz, memory +200-500MHz. Test stability.',
        tip: 'Start small, test each game. Too high can cause crashes or artifacts'
      },
      {
        title: 'Monitor Performance',
        description: 'Use MSI Afterburner overlay to monitor FPS, temps, usage. Identify bottlenecks and optimize accordingly.',
      },
    ],
    prerequisites: ['Gaming PC', 'Administrator access'],
    tools: ['MSI Afterburner', 'NVIDIA Control Panel/AMD Software', 'Game-specific settings'],
    tags: ['fps', 'gaming', 'performance', 'optimization', 'gpu', 'pc gaming'],
  },
  {
    id: 'how-to-reduce-game-lag',
    title: 'How to Reduce Game Lag: Complete Latency Reduction Guide',
    description: 'Comprehensive guide to reduce input lag, network latency, and frame time inconsistencies for smooth gaming experience.',
    category: 'gaming',
    difficulty: 'intermediate',
    readTime: 14,
    searchQuery: 'how to reduce lag in games',
    uniqueTrick: 'Enable Low Latency Mode + use wired connection + optimize network buffer = 50-70% latency reduction',
    comparison: {
      traditional: 'Closing apps and using WiFi',
      modern: 'Low Latency Mode + Ethernet + network optimization + frame rate capping',
      advantage: '50-70% lower latency, smoother gameplay, competitive advantage'
    },
    steps: [
      {
        title: 'Use Wired Ethernet Connection',
        description: 'Connect via Ethernet cable instead of WiFi. Wired connections have 10-50ms lower latency and more stable.',
        tip: 'Even powerline adapters are better than WiFi for gaming'
      },
      {
        title: 'Enable Low Latency Mode',
        description: 'NVIDIA Control Panel > Manage 3D Settings > Low Latency Mode > Ultra. Reduces input lag by 10-20ms.',
      },
      {
        title: 'Cap Frame Rate',
        description: 'Use in-game FPS cap or RTSS (RivaTuner) to cap FPS slightly below monitor refresh rate. Reduces frame time variance.',
        tip: 'Cap at 2-3 FPS below refresh rate (e.g., 142 FPS for 144Hz monitor)'
      },
      {
        title: 'Optimize Network Settings',
        description: 'Disable QoS in router if causing issues. Use gaming-optimized DNS (Cloudflare 1.1.1.1). Enable port forwarding for games.',
      },
      {
        title: 'Close Bandwidth-Hungry Apps',
        description: 'Close streaming, downloads, cloud sync. Use Task Manager to identify apps using bandwidth.',
      },
      {
        title: 'Disable Windows Game Bar',
        description: 'Settings > Gaming > Game Bar > Disable. Reduces background overhead and potential conflicts.',
      },
      {
        title: 'Use Exclusive Fullscreen',
        description: 'Use exclusive fullscreen mode instead of borderless windowed. Reduces input lag by 5-10ms.',
      },
      {
        title: 'Optimize Mouse Polling Rate',
        description: 'Set gaming mouse to 1000Hz polling rate. Lower rates (125Hz, 500Hz) increase input lag.',
      },
      {
        title: 'Disable V-Sync',
        description: 'Disable V-Sync in games (causes input lag). Use G-Sync/FreeSync if available, or cap FPS instead.',
      },
      {
        title: 'Update Network Drivers',
        description: 'Update Ethernet/WiFi drivers from manufacturer website. Outdated drivers can cause packet loss and latency spikes.',
      },
      {
        title: 'Choose Closest Game Server',
        description: 'In-game server browser, select server with lowest ping. Use server region closest to your location.',
      },
    ],
    prerequisites: ['Gaming setup', 'Network access'],
    tools: ['NVIDIA Control Panel', 'RTSS', 'Network monitoring tools'],
    tags: ['lag', 'latency', 'gaming', 'network', 'performance', 'input lag'],
  },

  // GAMING SECURITY GUIDES
  {
    id: 'complete-gaming-account-security-guide-2026',
    title: 'Complete Gaming Account Security Guide 2026',
    description: 'Lock down every gaming account you own — Steam, Xbox, PlayStation, Epic Games, Nintendo, and more — with this definitive, step-by-step security guide.',
    category: 'security',
    difficulty: 'beginner',
    readTime: 12,
    searchQuery: 'how to secure gaming accounts',
    uniqueTrick: 'Use a dedicated email address only for gaming accounts that you never share publicly — this eliminates targeted phishing and account recovery attacks at the source',
    comparison: {
      traditional: 'Same password on every platform, no 2FA',
      modern: 'Password manager with unique passwords + authenticator-app 2FA on every platform',
      advantage: 'Reduces account takeover risk by over 99% with no ongoing effort',
    },
    steps: [
      {
        title: 'Secure your email first',
        description: 'Your email is the master key to every gaming account. Enable authenticator-app 2FA on your email provider before touching anything else.',
        tip: 'Use a dedicated gaming-only email address that you never post publicly',
      },
      {
        title: 'Install a password manager',
        description: 'Install Bitwarden (free) or 1Password and generate a unique 20+ character password for every gaming account.',
        tip: 'Bitwarden has browser extensions for every major browser and free mobile apps',
      },
      {
        title: 'Enable 2FA on every platform',
        description: 'Enable authenticator-app 2FA on Steam, Xbox, PlayStation, Epic, Battle.net, Nintendo, and Roblox in turn. Save backup codes in your password manager.',
      },
      {
        title: 'Revoke unused connected apps',
        description: 'Review third-party apps connected to your accounts. On Steam, delete any API key you did not create. Revoke Discord bots you do not recognise.',
      },
      {
        title: 'Check Have I Been Pwned',
        description: 'Visit haveibeenpwned.com with every email you use for gaming. Change passwords for any breached service immediately.',
      },
      {
        title: 'Set up ongoing monitoring',
        description: 'Enable login history alerts on Steam and PSN. Review account activity and trade history monthly.',
      },
    ],
    prerequisites: ['Smartphone for authenticator app', '15–30 minutes'],
    tools: ['Bitwarden or 1Password', 'Authy or Aegis Authenticator', 'haveibeenpwned.com'],
    tags: ['gaming', 'security', 'account security', '2FA', 'password manager', 'steam', 'xbox', 'playstation'],
  },
  {
    id: '2fa-setup-every-gaming-platform',
    title: 'How to Set Up 2FA on Every Major Gaming Platform',
    description: 'Step-by-step two-factor authentication setup for Steam, Xbox, PlayStation, Epic Games, Battle.net, Nintendo, and Roblox — all in one guide.',
    category: 'security',
    difficulty: 'beginner',
    readTime: 10,
    searchQuery: 'how to enable 2fa gaming',
    uniqueTrick: 'Enabling 2FA on Epic Games also unlocks the free Boogie Down emote in Fortnite — a small bonus for a critical security step',
    comparison: {
      traditional: 'Password-only login — stops zero automated attacks',
      modern: 'Authenticator-app TOTP 2FA — blocks 99.9% of automated takeover attempts',
      advantage: 'Nearly eliminates credential-stuffing risk even if your password is leaked',
    },
    steps: [
      {
        title: 'Install an authenticator app',
        description: 'Download Aegis (Android), Raivo (iOS), or Authy (both). These generate 30-second rotating codes that attackers cannot intercept.',
        tip: 'Authy stores an encrypted backup in the cloud — useful if you lose your phone',
      },
      {
        title: 'Enable Steam Guard Mobile Authenticator',
        description: 'Steam mobile app → Menu → Steam Guard → Add Authenticator. Follow prompts and save your recovery code.',
      },
      {
        title: 'Set up Xbox / Microsoft 2FA',
        description: 'account.microsoft.com → Security → Advanced Security → Two-Step Verification. Optionally enable Passwordless sign-in for maximum security.',
      },
      {
        title: 'Enable PSN Two-Step Verification',
        description: 'PS5 Settings → Users and Accounts → Security → 2-Step Verification → choose Authenticator App and scan the QR code.',
      },
      {
        title: 'Secure Epic Games',
        description: 'epicgames.com → Account → Password and Security → Enable Authenticator App 2FA. Save backup codes.',
      },
      {
        title: 'Nintendo and Battle.net',
        description: 'accounts.nintendo.com → Sign-In and Security → Two-Step Verification. Battle.net: use Blizzard Authenticator app or any TOTP app.',
      },
    ],
    prerequisites: ['Smartphone', 'Access to each platform account'],
    tools: ['Aegis Authenticator', 'Raivo OTP', 'Authy', 'Steam mobile app', 'Blizzard Authenticator'],
    tags: ['2fa', 'authentication', 'steam', 'xbox', 'playstation', 'epic games', 'gaming security'],
  },
  {
    id: 'how-hackers-steal-gaming-accounts',
    title: '7 Ways Hackers Steal Gaming Accounts — And the Exact Fix for Each',
    description: 'Understand every major attack vector targeting gamers — credential stuffing, phishing, info-stealers, SIM swapping, session theft — with the specific defence that neutralises each one.',
    category: 'security',
    difficulty: 'intermediate',
    readTime: 14,
    searchQuery: 'how do hackers steal gaming accounts',
    uniqueTrick: 'A password manager doubles as an anti-phishing tool — it will not autofill credentials on a fake login domain, catching phishing attacks your eyes might miss',
    comparison: {
      traditional: 'Trying to recognise phishing by eye — fails against well-crafted fakes',
      modern: 'Password manager autofill as phishing detector + authenticator 2FA as credential-stuffing blocker',
      advantage: 'Passive protection that works even when you miss the visual cues',
    },
    steps: [
      {
        title: 'Understand credential stuffing',
        description: 'Attackers buy billions of leaked username/password pairs and test them automatically against gaming platforms. Fix: unique password per account via password manager.',
        tip: 'Your password from a 2019 forum breach is being tested against your Steam account right now if you reuse it',
      },
      {
        title: 'Recognise phishing pages',
        description: 'Fake login pages distributed through Discord DMs and social media. Fix: never click login links; type URLs directly. Password manager will not autofill on fake domains.',
      },
      {
        title: 'Avoid info-stealer malware',
        description: 'Hidden in fake cheats and cracked games — harvests all browser passwords in seconds. Fix: never download from unofficial sources, keep Defender enabled.',
      },
      {
        title: 'Prevent SIM swapping',
        description: 'Attacker convinces your carrier to transfer your number, intercepts SMS 2FA codes. Fix: switch to TOTP authenticator app, add carrier PIN lock.',
      },
      {
        title: 'Guard session cookies',
        description: 'Malware steals browser session cookies to bypass 2FA entirely. Fix: log out when done, use dedicated browser profile for gaming, keep browser updated.',
      },
      {
        title: 'Spot social engineering',
        description: 'Compromised friend accounts send malicious links via Discord. Fix: verify unusual requests through a separate channel — call or text the friend directly.',
      },
      {
        title: 'Ignore fake support bots',
        description: 'Fake Steam/Discord support bots DM you with urgent account warnings. Fix: real support only via the platform\'s official website — never authorise unknown Discord bots.',
      },
    ],
    prerequisites: ['Basic familiarity with gaming platforms'],
    tools: ['Password manager', 'Authenticator app', 'Windows Defender', 'haveibeenpwned.com'],
    tags: ['phishing', 'malware', 'credential stuffing', 'sim swapping', 'gaming security', 'account security'],
  },
  {
    id: 'gaming-pc-security-hardening-guide',
    title: 'Gaming PC Security Hardening — Zero FPS Cost, Maximum Protection',
    description: 'Harden your Windows gaming PC against malware, remote exploits, and account theft in 15 minutes with zero performance sacrifice.',
    category: 'security',
    difficulty: 'intermediate',
    readTime: 13,
    searchQuery: 'how to secure windows gaming pc',
    uniqueTrick: 'Windows Defender\'s "Controlled folder access" feature prevents ransomware from encrypting your game saves and screenshots — enable it in Ransomware protection settings',
    comparison: {
      traditional: 'Disabling antivirus for "better performance" — leaves PC completely exposed',
      modern: 'Windows Defender (0–2% FPS impact) + browser hardening + UAC enabled',
      advantage: 'Full protection with no measurable gaming performance cost',
    },
    steps: [
      {
        title: 'Verify Windows Defender is active',
        description: 'Windows Security → Virus & Threat Protection → ensure Real-time Protection, Cloud-delivered Protection, and Automatic Sample Submission are all ON.',
        tip: 'Never disable Defender for any game — if a game claims to require it, the game is malware',
      },
      {
        title: 'Enable Controlled Folder Access',
        description: 'Windows Security → Virus & Threat Protection → Ransomware protection → Controlled folder access. Add your game save locations to protected folders.',
      },
      {
        title: 'Keep UAC enabled',
        description: 'Keep User Account Control at default ("Notify when apps make changes"). Set to Never Notify allows any program to make system changes silently.',
      },
      {
        title: 'Harden your browser',
        description: 'Enable Enhanced Safe Browsing (Chrome/Edge). Install uBlock Origin to block malvertising. Never save passwords in the browser — use a password manager.',
      },
      {
        title: 'Enable automatic Windows updates',
        description: 'Defer feature updates by up to 60 days (to allow anti-cheat compatibility) but keep security patches on automatic install.',
        tip: 'Check game developer Twitter before installing major Windows updates to confirm anti-cheat compatibility',
      },
      {
        title: 'Secure your router',
        description: 'Change default router admin password, disable WPS, enable WPA3, and update firmware. Use Cloudflare DNS (1.1.1.1) for faster and more private DNS resolution.',
      },
    ],
    prerequisites: ['Windows 10/11 gaming PC', '15 minutes'],
    tools: ['Windows Defender', 'uBlock Origin', 'Password manager', 'Router admin panel'],
    tags: ['windows', 'gaming pc', 'antivirus', 'firewall', 'security hardening', 'malware protection'],
  },
  {
    id: 'mobile-gaming-security-guide',
    title: 'Mobile Gaming Security — Protect Your Phone, Accounts, and Payments',
    description: 'Secure your iOS or Android gaming device against fake apps, account theft, and unauthorised in-app purchases — with platform-specific steps for every major mobile game platform.',
    category: 'security',
    difficulty: 'beginner',
    readTime: 11,
    searchQuery: 'how to secure mobile gaming account',
    uniqueTrick: '"Sign in with Apple" generates a private relay email address for each app, so the game never gets your real email — and you can revoke access per-app without changing your Apple ID',
    comparison: {
      traditional: 'Link real email to every game, download APKs from any site',
      modern: 'Sign in with Apple/Google, official stores only, 2FA on linked accounts',
      advantage: 'Eliminates the most common mobile gaming attack vectors with built-in OS features',
    },
    steps: [
      {
        title: 'Set strong device lock',
        description: 'Enable Face ID or fingerprint. Set screen lock to 30 seconds. A stolen unlocked phone gives instant access to every game account on it.',
      },
      {
        title: 'Only install from official stores',
        description: 'Never enable Unknown Sources (Android) or sideload iOS apps. Fake "mod" versions of popular games are the #1 mobile malware delivery method.',
        tip: 'If a site offers "free gems" or "unlimited coins" via a download, it is 100% malware',
      },
      {
        title: 'Audit app permissions',
        description: 'Revoke microphone, camera, and location permissions from any game that does not explicitly need them. iOS: Settings → Privacy. Android: Settings → Apps → Permissions.',
      },
      {
        title: 'Enable purchase confirmation',
        description: 'iOS: Screen Time → Content & Privacy → In-app Purchases. Android: Play Store → Settings → Authentication → require for all purchases.',
      },
      {
        title: 'Secure linked accounts',
        description: 'Audit which games have access to your Google account (myaccount.google.com → Third-party apps). Revoke access for games you no longer play.',
      },
      {
        title: 'Use VPN on public Wi-Fi',
        description: 'Enable a WireGuard-based VPN (Mullvad or ProtonVPN) when gaming on café or airport Wi-Fi. Disable it at home to avoid unnecessary latency.',
      },
    ],
    prerequisites: ['iOS or Android smartphone', 'Access to linked Google/Apple ID'],
    tools: ['Bitwarden', 'Mullvad VPN or ProtonVPN', 'iOS Screen Time / Android Digital Wellbeing'],
    tags: ['mobile gaming', 'ios', 'android', 'app security', 'in-app purchases', 'parental controls'],
  },

  // ── Anti-cheat / Secure Boot / TPM error guides (matrix acquisition) ─────
  {
    id: 'valorant-van-9001-tpm-fix',
    title: 'Fix Valorant VAN 9001: Enable TPM 2.0 for Vanguard (2026)',
    description:
      'VAN 9001 means Vanguard cannot detect TPM 2.0. Learn how to check tpm.msc, enable Intel PTT or AMD fTPM in UEFI, and verify readiness before relaunching Valorant.',
    category: 'gaming',
    difficulty: 'intermediate',
    readTime: 7,
    searchQuery: 'VAN 9001 Valorant TPM',
    uniqueTrick:
      'Confirm both tpm.msc (Specification Version 2.0) and Windows Security → Device security → Security processor (Attestation + Storage Ready) before touching BIOS — many “fixes” fail because attestation is not ready.',
    comparison: {
      traditional: 'Reinstall Valorant / Vanguard repeatedly',
      modern: 'Verify TPM 2.0 readiness, then enable PTT/fTPM once in UEFI',
      advantage: 'Stops the error at the hardware root instead of chasing client reinstalls',
    },
    steps: [
      {
        title: 'Confirm the error is TPM-related',
        description:
          'VAN 9001 specifically means TPM 2.0 is missing or disabled. VAN 9003 is Secure Boot; VAN 9005 is a broader UEFI/TPM/VBS stack failure.',
        tip: 'Write down the exact code — the fix path differs.',
      },
      {
        title: 'Check TPM in Windows',
        description:
          'Press Win+R, run tpm.msc. Status should say “The TPM is ready for use” and Specification Version should be 2.0.',
      },
      {
        title: 'Check security processor details',
        description:
          'Open Windows Security → Device security → Security processor details. Attestation and Storage should both show Ready.',
      },
      {
        title: 'Enable TPM in UEFI',
        description:
          'Restart into UEFI Firmware Settings. Enable Intel PTT, AMD fTPM, or discrete TPM 2.0. Save and reboot.',
        tip: 'Have your BitLocker recovery key first if disk encryption is on.',
      },
      {
        title: 'Relaunch and rescan',
        description:
          'Launch Valorant again. Then run The Grid Nexus Anti-Cheat Matrix for Valorant to confirm Secure Boot and account posture too.',
      },
    ],
    prerequisites: ['Admin access to Windows', 'Ability to enter motherboard UEFI'],
    tools: ['tpm.msc', 'msinfo32', 'Anti-Cheat Compatibility Matrix'],
    tags: ['valorant', 'VAN 9001', 'TPM 2.0', 'Vanguard', 'Secure Boot', 'anti-cheat'],
    matrixGameId: 'valorant',
    matrixCtaLabel: 'Run Valorant readiness scan',
  },
  {
    id: 'valorant-van-9003-secure-boot-fix',
    title: 'Fix Valorant VAN 9003: Enable Secure Boot for Vanguard (2026)',
    description:
      'VAN 9003 means Secure Boot is off or unsupported. Check msinfo32, convert MBR→GPT if needed, switch to UEFI, enable Secure Boot, then verify with a readiness scan.',
    category: 'gaming',
    difficulty: 'intermediate',
    readTime: 8,
    searchQuery: 'VAN 9003 Valorant Secure Boot',
    uniqueTrick:
      'Convert MBR to GPT before flipping Legacy→UEFI. Switching boot mode first is the classic “Windows will not boot” failure Riot and Activision both warn about.',
    comparison: {
      traditional: 'Toggle Secure Boot immediately in BIOS',
      modern: 'Validate UEFI + GPT order, then enable Secure Boot',
      advantage: 'Avoids boot loops while satisfying Vanguard',
    },
    steps: [
      {
        title: 'Check Secure Boot State',
        description:
          'Run msinfo32. BIOS Mode should be UEFI. Secure Boot State should be On. Off means enable it; Unsupported often means Legacy/CSM boot.',
      },
      {
        title: 'Fix Legacy / MBR first if needed',
        description:
          'If BIOS Mode is Legacy, validate and convert the system disk with mbr2gpt (backup first), then set firmware to UEFI and disable CSM.',
        tip: 'Suspend BitLocker before partition or TPM changes.',
      },
      {
        title: 'Enable Secure Boot',
        description:
          'In UEFI, enable Secure Boot (often under Boot or Security). If greyed out, set UEFI mode and restore factory Secure Boot keys first.',
      },
      {
        title: 'Verify and launch',
        description:
          'Confirm Secure Boot State is On in msinfo32, then launch Valorant. Use the Anti-Cheat Matrix to catch TPM or overlay conflicts next.',
      },
    ],
    prerequisites: ['Admin access', 'Backup of important data', 'BitLocker recovery key if encrypted'],
    tools: ['msinfo32', 'mbr2gpt', 'Anti-Cheat Compatibility Matrix'],
    tags: ['valorant', 'VAN 9003', 'Secure Boot', 'UEFI', 'GPT', 'Vanguard'],
    matrixGameId: 'valorant',
    matrixCtaLabel: 'Run Valorant Secure Boot readiness scan',
  },
  {
    id: 'valorant-van-9005-fix',
    title: 'Fix Valorant VAN 9005: UEFI, TPM, and VBS Requirements (2026)',
    description:
      'VAN 9005 appears when Vanguard cannot verify UEFI mode, TPM 2.0, or related virtualization-based security. Walk through the full boot-security stack and confirm with a matrix scan.',
    category: 'gaming',
    difficulty: 'advanced',
    readTime: 9,
    searchQuery: 'VAN 9005 Valorant',
    uniqueTrick:
      'Treat VAN 9005 as a stack failure: fix UEFI + TPM 2.0 first, then revisit VBS/HVCI/IOMMU only if Riot still blocks launch.',
    steps: [
      {
        title: 'Baseline checks',
        description:
          'Confirm msinfo32 shows UEFI and Secure Boot On, and tpm.msc shows TPM 2.0 ready.',
      },
      {
        title: 'Resolve firmware gaps',
        description:
          'Update motherboard BIOS from the vendor site. Outdated AMD fTPM firmware is a common attestation failure class.',
      },
      {
        title: 'Review VBS / Memory Integrity only if needed',
        description:
          'Some VAN:RESTRICTION / VAN 9005 paths involve virtualization-based security. Change one setting at a time and retest.',
        tip: 'Do not disable security features casually to “gain FPS” if Vanguard requires them.',
      },
      {
        title: 'Rescan with the matrix',
        description:
          'Run the Valorant profile in the Anti-Cheat Compatibility Matrix to see remaining blockers before another reinstall loop.',
      },
    ],
    prerequisites: ['Admin access', 'Motherboard model known'],
    tools: ['msinfo32', 'tpm.msc', 'Anti-Cheat Compatibility Matrix'],
    tags: ['valorant', 'VAN 9005', 'VBS', 'TPM', 'Secure Boot', 'Vanguard'],
    matrixGameId: 'valorant',
    matrixCtaLabel: 'Diagnose VAN 9005 with the matrix',
  },
  {
    id: 'call-of-duty-failed-attestation-fix',
    title: 'Fix Call of Duty Failed Attestation Status (TPM & Secure Boot)',
    description:
      'Failed Attestation Status means Activision could not verify TPM 2.0 and Secure Boot. Fix UEFI/GPT/TPM, update BIOS, accept attestation prompts, and confirm with a Warzone / MW4 readiness scan.',
    category: 'gaming',
    difficulty: 'intermediate',
    readTime: 8,
    searchQuery: 'Call of Duty Failed Attestation Status',
    uniqueTrick:
      'Activision’s Secure Attestation Wizard names the failing check — use it before guessing BIOS toggles. Declining CODBrokerInstaller / enrollaik prompts also fails attestation.',
    comparison: {
      traditional: 'Reinstall Battle.net and hope',
      modern: 'Attestation wizard → firmware fix → matrix rescan',
      advantage: 'Targets the exact failing control instead of shotgun troubleshooting',
    },
    steps: [
      {
        title: 'Run Activision’s Secure Attestation Wizard',
        description:
          'Use the in-game or support wizard to see whether the failure is TPM, Secure Boot, Windows build, firmware, or declined permission prompts.',
      },
      {
        title: 'Meet the hardware baseline',
        description:
          'Windows 10 22H2 or Windows 11, UEFI boot, GPT disk, TPM 2.0, Secure Boot On. Intel 8th Gen+ / Ryzen 2000+ with PTT/fTPM.',
      },
      {
        title: 'Update BIOS if TPM firmware is stale',
        description:
          'Some AMD systems fail attestation on old fTPM firmware even when TPM appears enabled. Update from your motherboard vendor.',
      },
      {
        title: 'Accept Windows permission prompts',
        description:
          'When CODBrokerInstaller.exe or enrollaik.exe prompts appear, allow them. Selecting No blocks play.',
      },
      {
        title: 'Confirm with The Grid Nexus matrix',
        description:
          'Scan Warzone, Modern Warfare 4, or Black Ops 7 in the Anti-Cheat Matrix before spending on battle passes.',
      },
    ],
    prerequisites: ['Admin access', 'Battle.net or Steam COD install'],
    tools: ['msinfo32', 'tpm.msc', 'Anti-Cheat Compatibility Matrix'],
    tags: ['call of duty', 'warzone', 'ricochet', 'attestation', 'TPM 2.0', 'Secure Boot'],
    matrixGameId: 'warzone',
    matrixCtaLabel: 'Scan Warzone / RICOCHET readiness',
  },
  {
    id: 'does-valorant-require-secure-boot',
    title: 'Does Valorant Require Secure Boot and TPM 2.0? (2026)',
    description:
      'Yes on Windows 11: Riot requires TPM 2.0 and UEFI Secure Boot to launch Valorant. See what Windows 10 still allows, which VAN errors appear, and how to check your PC before purchase.',
    category: 'gaming',
    difficulty: 'beginner',
    readTime: 5,
    searchQuery: 'does Valorant require Secure Boot',
    uniqueTrick:
      'League of Legends also uses Vanguard but does not share Valorant’s universal Windows 11 Secure Boot launch gate — never merge the two.',
    steps: [
      {
        title: 'Know the official rule',
        description:
          'Riot’s VALORANT specs state Windows 11 also requires TPM 2.0 and UEFI Secure Boot. Windows 10 is not normally gated the same way.',
      },
      {
        title: 'Map errors to settings',
        description: 'VAN 9001 = TPM. VAN 9003 = Secure Boot. VAN 9005 = broader stack.',
      },
      {
        title: 'Check your PC in two minutes',
        description: 'Use msinfo32 and tpm.msc, then run the Anti-Cheat Matrix Valorant profile.',
      },
    ],
    prerequisites: [],
    tools: ['Anti-Cheat Compatibility Matrix'],
    tags: ['valorant', 'Secure Boot', 'TPM 2.0', 'Windows 11', 'Vanguard'],
    matrixGameId: 'valorant',
    matrixCtaLabel: 'Check if your PC can run Valorant',
  },
  {
    id: 'does-battlefield-6-require-secure-boot',
    title: 'Does Battlefield 6 Require Secure Boot and TPM 2.0?',
    description:
      'Yes. EA requires Secure Boot and TPM 2.0 to play Battlefield 6 on PC, plus HVCI/VBS-capable hardware. Learn the exact checks and how Apex differs.',
    category: 'gaming',
    difficulty: 'beginner',
    readTime: 5,
    searchQuery: 'does Battlefield 6 require Secure Boot',
    uniqueTrick:
      'EA asks for a PC capable of HVCI/VBS — that is not identical to “Memory Integrity must always be on.” Apex Legends uses Javelin but does not require Secure Boot.',
    steps: [
      {
        title: 'Confirm EA’s PC gates',
        description: 'Enable TPM 2.0 and Secure Boot. Boot UEFI on GPT. Verify with EA’s Secure Boot and TPM guides.',
      },
      {
        title: 'Do not copy Apex assumptions',
        description: 'Apex Legends does not inherit Battlefield 6’s Secure Boot requirement.',
      },
      {
        title: 'Run a pre-purchase scan',
        description: 'Use the Anti-Cheat Matrix Battlefield 6 profile before buying.',
      },
    ],
    prerequisites: [],
    tools: ['Anti-Cheat Compatibility Matrix', 'EA Secure Boot guide'],
    tags: ['battlefield 6', 'Secure Boot', 'TPM 2.0', 'EA Javelin'],
    matrixGameId: 'battlefield-6',
    matrixCtaLabel: 'Scan Battlefield 6 readiness',
  },
  {
    id: 'does-call-of-duty-require-secure-boot',
    title: 'Does Call of Duty Require Secure Boot and TPM 2.0?',
    description:
      'Modern Warfare 4 and Warzone require TPM 2.0 and Secure Boot for online play. Black Ops 7 can lock Ranked and separate matchmaking if attestation fails.',
    category: 'gaming',
    difficulty: 'beginner',
    readTime: 6,
    searchQuery: 'does Call of Duty require Secure Boot',
    uniqueTrick:
      'Enforcement differs by title: MW4/Warzone block online play; Black Ops 7 can restrict Ranked and place failing PCs in separate pools.',
    steps: [
      {
        title: 'Identify your COD title',
        description: 'Warzone/MW4 = all online modes. Black Ops 7 = Ranked/playlist restrictions on attestation failure.',
      },
      {
        title: 'Meet Activision’s baseline',
        description: 'Windows 10 22H2+, UEFI, GPT, TPM 2.0, Secure Boot.',
      },
      {
        title: 'Scan before you spend',
        description: 'Run the matching profile in the Anti-Cheat Compatibility Matrix.',
      },
    ],
    prerequisites: [],
    tools: ['Anti-Cheat Compatibility Matrix'],
    tags: ['call of duty', 'warzone', 'ricochet', 'Secure Boot', 'TPM 2.0'],
    matrixGameId: 'warzone',
    matrixCtaLabel: 'Scan Call of Duty / RICOCHET readiness',
  },
  {
    id: 'fortnite-secure-boot-tpm-requirements',
    title: 'Fortnite Secure Boot & TPM Requirements: Tournaments vs Linux vs Steam Deck',
    description:
      'Fortnite tournaments on PC require Secure Boot, TPM 2.0, and IOMMU. Linux uses EAC v2 with a strict integrity stack. Steam Deck remains unsupported — here is the accurate split.',
    category: 'gaming',
    difficulty: 'intermediate',
    readTime: 7,
    searchQuery: 'Fortnite Secure Boot TPM Steam Deck',
    uniqueTrick:
      'Graphical success on desktop Linux is not anti-cheat success, and Steam Deck compatibility must not be inferred from Ubuntu/Bazzite results.',
    steps: [
      {
        title: 'Windows casual vs tournaments',
        description:
          'Tournament play needs Secure Boot, TPM 2.0, and IOMMU. Do not assume the same gate for every casual match.',
      },
      {
        title: 'Linux EAC v2',
        description:
          'Requires signed kernel, Secure Boot, TPM 2.0, measured boot, IOMMU, lockdown integrity, disabled kexec, BPF LSM. Epic has tested distros including Ubuntu, Fedora, Bazzite, and CachyOS.',
      },
      {
        title: 'Steam Deck reality',
        description:
          'Epic states Deck/Steam Machine lack Secure Boot features EAC v2 needs. Mark not supported until Valve/Epic change that.',
      },
      {
        title: 'Run the Fortnite matrix profile',
        description: 'Pick Windows, Linux, or Deck in the Anti-Cheat Matrix for a banded result.',
      },
    ],
    prerequisites: [],
    tools: ['Anti-Cheat Compatibility Matrix'],
    tags: ['fortnite', 'Secure Boot', 'TPM', 'EAC Linux v2', 'Steam Deck'],
    matrixGameId: 'fortnite',
    matrixCtaLabel: 'Check Fortnite anti-cheat readiness',
  },
  {
    id: 'faceit-tpm-secure-boot-requirements',
    title: 'FACEIT TPM 2.0 & Secure Boot Requirements (2026)',
    description:
      'FACEIT requires TPM 2.0 and Secure Boot for its anti-cheat from 25 Nov 2025, with IOMMU/VBS rolling out in waves. Check your PC before your next match.',
    category: 'gaming',
    difficulty: 'beginner',
    readTime: 5,
    searchQuery: 'FACEIT TPM Secure Boot',
    uniqueTrick:
      'High-Elo groups already saw IOMMU/VBS enforcement earlier — enabling IOMMU now avoids mid-season lockouts when waves expand.',
    steps: [
      {
        title: 'Verify TPM 2.0 and Secure Boot',
        description: 'tpm.msc for TPM 2.0 ready; msinfo32 for Secure Boot On and UEFI.',
      },
      {
        title: 'Prepare for IOMMU / VBS waves',
        description: 'Enable Intel VT-d / AMD-Vi (IOMMU) in firmware if FACEIT flags your account group.',
      },
      {
        title: 'Scan the FACEIT profile',
        description: 'Use the Anti-Cheat Matrix FACEIT entry for a readiness band before queueing.',
      },
    ],
    prerequisites: [],
    tools: ['Anti-Cheat Compatibility Matrix'],
    tags: ['FACEIT', 'TPM 2.0', 'Secure Boot', 'IOMMU', 'esports'],
    matrixGameId: 'faceit',
    matrixCtaLabel: 'Scan FACEIT anti-cheat readiness',
  },
  {
    id: 'does-rainbow-six-siege-require-secure-boot',
    title: 'Does Rainbow Six Siege Require Secure Boot and TPM 2.0?',
    description:
      'Siege X applies Secure Boot, TPM 2.0, and Memory Integrity (HVCI) to Ranked Legend Division on PC — not every playlist. Learn the ranked-only gate and how to prepare.',
    category: 'gaming',
    difficulty: 'beginner',
    readTime: 5,
    searchQuery: 'does Rainbow Six Siege require Secure Boot',
    uniqueTrick:
      'Treat Legend Division as a separate security profile from casual/unranked — enabling the stack early avoids a ranked lock mid-climb.',
    steps: [
      {
        title: 'Know the scope',
        description:
          'Secure Boot, TPM 2.0, and Memory Integrity are documented for Ranked Legend Division on PC, not as a blanket launch ban for all modes.',
      },
      {
        title: 'Enable the stack before you need it',
        description:
          'Turn on Secure Boot and TPM 2.0, then enable Memory Integrity in Windows Security → Device security → Core isolation.',
        tip: 'Some older drivers break under HVCI — update GPU/chipset drivers first.',
      },
      {
        title: 'Scan Siege in the matrix',
        description:
          'Run the Rainbow Six Siege profile in the Anti-Cheat Compatibility Matrix to see remaining blockers.',
      },
    ],
    prerequisites: [],
    tools: ['Anti-Cheat Compatibility Matrix', 'Windows Security'],
    tags: ['rainbow six siege', 'Secure Boot', 'TPM 2.0', 'HVCI', 'Legend Division'],
    matrixGameId: 'rainbow-six-siege',
    matrixCtaLabel: 'Scan Siege Legend readiness',
  },
  {
    id: 'does-the-finals-require-secure-boot',
    title: 'Does THE FINALS Require Secure Boot?',
    description:
      'THE FINALS has required Secure Boot for some players since Update 2.6.0. Here is how the wave rollout works and how to check your PC before queueing.',
    category: 'gaming',
    difficulty: 'beginner',
    readTime: 4,
    searchQuery: 'does THE FINALS require Secure Boot',
    uniqueTrick:
      'Wave rollouts mean your friend can play without Secure Boot while you cannot — treat client prompts as authoritative for your account cohort.',
    steps: [
      {
        title: 'Expect a possible gate',
        description:
          'Since Update 2.6.0 (May 2024), Secure Boot is required for some players. It is not safe to assume “never required.”',
      },
      {
        title: 'Enable Secure Boot proactively',
        description: 'Confirm UEFI + GPT, then enable Secure Boot so a cohort wave does not strand you mid-season.',
      },
      {
        title: 'Run the matrix profile',
        description: 'Use the Anti-Cheat Matrix THE FINALS entry for a readiness band.',
      },
    ],
    prerequisites: [],
    tools: ['Anti-Cheat Compatibility Matrix'],
    tags: ['THE FINALS', 'Secure Boot', 'Easy Anti-Cheat'],
    matrixGameId: 'the-finals',
    matrixCtaLabel: 'Scan THE FINALS readiness',
  },
  {
    id: 'does-delta-force-require-secure-boot',
    title: 'Does Delta Force Require Secure Boot and TPM 2.0?',
    description:
      'Delta Force checks Secure Boot and TPM 2.0 once when you enter the lobby. Enable them before first login to avoid a blocked lobby check.',
    category: 'gaming',
    difficulty: 'beginner',
    readTime: 4,
    searchQuery: 'does Delta Force require Secure Boot',
    uniqueTrick:
      'A one-time lobby check still blocks spend and queue if you fail it — fix firmware before buying cosmetics or battle passes.',
    steps: [
      {
        title: 'Understand lobby-once enforcement',
        description:
          'Unlike always-on Ranked gates, Delta Force validates Secure Boot/TPM at lobby entry. Failing still stops play.',
      },
      {
        title: 'Enable TPM 2.0 and Secure Boot',
        description: 'Use tpm.msc and msinfo32, then UEFI settings for PTT/fTPM and Secure Boot.',
      },
      {
        title: 'Confirm with the matrix',
        description: 'Run the Delta Force profile before your first lobby.',
      },
    ],
    prerequisites: [],
    tools: ['Anti-Cheat Compatibility Matrix'],
    tags: ['Delta Force', 'Secure Boot', 'TPM 2.0', 'lobby check'],
    matrixGameId: 'delta-force',
    matrixCtaLabel: 'Scan Delta Force lobby readiness',
  },
  {
    id: 'does-black-ops-7-require-secure-boot',
    title: 'Does Black Ops 7 Require Secure Boot and TPM 2.0?',
    description:
      'Yes. Black Ops 7 requires TPM 2.0 and Secure Boot. Players who fail attestation can lose Ranked access and land in separate matchmaking pools.',
    category: 'gaming',
    difficulty: 'beginner',
    readTime: 5,
    searchQuery: 'does Black Ops 7 require Secure Boot',
    uniqueTrick:
      'Failed attestation is not only “can’t play” — on BO7 it can mean Ranked lock plus segregated pools, including impacts on party and cross-play matching.',
    steps: [
      {
        title: 'Meet Activision’s baseline',
        description:
          'Windows 10 22H2 or Windows 11, UEFI, GPT, TPM 2.0, Secure Boot On.',
      },
      {
        title: 'Fix Failed Attestation early',
        description:
          'Use Activision’s Secure Attestation Wizard, update BIOS if fTPM is stale, and accept enrollaik/CODBroker prompts.',
      },
      {
        title: 'Scan BO7 in the matrix',
        description:
          'Run the Black Ops 7 profile, or start from the Failed Attestation fix guide if you already see the error.',
      },
    ],
    prerequisites: [],
    tools: ['Anti-Cheat Compatibility Matrix', 'Activision Secure Attestation Wizard'],
    tags: ['Black Ops 7', 'Call of Duty', 'RICOCHET', 'Secure Boot', 'TPM 2.0', 'Ranked'],
    matrixGameId: 'cod-bo7',
    matrixCtaLabel: 'Scan Black Ops 7 readiness',
  },
  {
    id: 'enable-tpm-2-0-and-secure-boot-gaming-pc',
    title: 'Enable TPM 2.0 and Secure Boot on a Gaming PC (Safe Order)',
    description:
      'The safe order to enable TPM 2.0 and Secure Boot for Valorant, Call of Duty, Battlefield, and FACEIT: check Windows first, fix Legacy/MBR, then flip UEFI settings without bricking boot.',
    category: 'gaming',
    difficulty: 'intermediate',
    readTime: 9,
    searchQuery: 'how to enable TPM 2.0 Secure Boot gaming',
    uniqueTrick:
      'Always convert MBR→GPT and confirm UEFI mode before enabling Secure Boot. Flipping Secure Boot on a Legacy/MBR install is the #1 self-inflicted no-boot case.',
    comparison: {
      traditional: 'Toggle Secure Boot immediately in BIOS',
      modern: 'msinfo32/tpm.msc → MBR2GPT if needed → UEFI → TPM → Secure Boot → matrix rescan',
      advantage: 'Satisfies anti-cheat gates without boot loops',
    },
    steps: [
      {
        title: 'Baseline in Windows',
        description:
          'Run msinfo32 (BIOS Mode + Secure Boot State) and tpm.msc (ready + version 2.0). Note BitLocker recovery key if encryption is on.',
      },
      {
        title: 'Fix Legacy / MBR first',
        description:
          'If BIOS Mode is Legacy, validate then convert with mbr2gpt, reboot into UEFI, and disable CSM before Secure Boot.',
        tip: 'Suspend BitLocker before partition or TPM changes.',
      },
      {
        title: 'Enable TPM 2.0',
        description:
          'In UEFI enable Intel PTT, AMD fTPM, or discrete TPM 2.0. Save, reboot, re-check tpm.msc.',
      },
      {
        title: 'Enable Secure Boot',
        description:
          'With UEFI + GPT confirmed, enable Secure Boot. If greyed out, load factory default Secure Boot keys first.',
      },
      {
        title: 'Verify with the matrix',
        description:
          'Rescan your game in the Anti-Cheat Compatibility Matrix and save your device profile for future launches.',
      },
    ],
    prerequisites: ['Admin access', 'Backup', 'BitLocker recovery key if used'],
    tools: ['msinfo32', 'tpm.msc', 'mbr2gpt', 'Anti-Cheat Compatibility Matrix'],
    tags: ['TPM 2.0', 'Secure Boot', 'UEFI', 'GPT', 'gaming PC', 'anti-cheat'],
    matrixGameId: 'valorant',
    matrixCtaLabel: 'Verify with Anti-Cheat Matrix',
  },
  {
    id: 'asus-enable-tpm-secure-boot',
    title: 'ASUS: Enable TPM (PTT/fTPM) and Secure Boot for Anti-Cheat',
    description:
      'ASUS UEFI walkthrough for Intel PTT / AMD fTPM and Secure Boot so Valorant, Call of Duty, Battlefield, and FACEIT can pass hardware gates.',
    category: 'gaming',
    difficulty: 'intermediate',
    readTime: 7,
    searchQuery: 'ASUS enable TPM Secure Boot',
    uniqueTrick:
      'On many ASUS boards Secure Boot stays greyed out until Boot Mode is UEFI and CSM is disabled — fix those two before hunting the Secure Boot toggle.',
    steps: [
      {
        title: 'Enter ASUS UEFI',
        description: 'Restart → Del or F2. Switch to Advanced Mode (F7) if you see EZ Mode.',
      },
      {
        title: 'Enable PTT or fTPM',
        description:
          'Advanced → PCH-FW Configuration (Intel PTT) or AMD fTPM. Set to Enabled. Exact labels vary by board family.',
      },
      {
        title: 'Set UEFI boot and Secure Boot',
        description:
          'Boot menu: UEFI mode, CSM Disabled, Secure Boot Enabled. Load factory keys if the option is locked.',
      },
      {
        title: 'Confirm in Windows + matrix',
        description: 'Check msinfo32/tpm.msc, then run the Anti-Cheat Matrix for your game.',
      },
    ],
    prerequisites: ['ASUS motherboard', 'Admin access'],
    tools: ['ASUS UEFI', 'Anti-Cheat Compatibility Matrix'],
    tags: ['ASUS', 'TPM', 'Secure Boot', 'PTT', 'fTPM'],
    matrixGameId: 'warzone',
    matrixCtaLabel: 'Rescan after ASUS UEFI changes',
  },
  {
    id: 'msi-enable-tpm-secure-boot',
    title: 'MSI: Enable TPM 2.0 and Secure Boot for Games',
    description:
      'MSI Click BIOS steps to enable TPM 2.0 / fTPM / PTT and Secure Boot for Vanguard, RICOCHET, EA Javelin, and FACEIT requirements.',
    category: 'gaming',
    difficulty: 'intermediate',
    readTime: 7,
    searchQuery: 'MSI enable TPM Secure Boot',
    uniqueTrick:
      'MSI often lists Security Device Support / TPM Device Selection separately from Secure Boot — enable the device first or Secure Boot will not stick.',
    steps: [
      {
        title: 'Open Click BIOS',
        description: 'Restart → Del. Enter Advanced mode if prompted.',
      },
      {
        title: 'Enable security device / TPM',
        description:
          'Settings → Security: enable Security Device Support and select firmware TPM (PTT/fTPM) or discrete TPM 2.0.',
      },
      {
        title: 'Enable Secure Boot',
        description:
          'Set Boot mode to UEFI, disable CSM if present, enable Secure Boot, save (F10).',
      },
      {
        title: 'Verify',
        description: 'Confirm in Windows, then rescan in the Anti-Cheat Matrix.',
      },
    ],
    prerequisites: ['MSI motherboard', 'Admin access'],
    tools: ['MSI Click BIOS', 'Anti-Cheat Compatibility Matrix'],
    tags: ['MSI', 'TPM 2.0', 'Secure Boot', 'Click BIOS'],
    matrixGameId: 'battlefield-6',
    matrixCtaLabel: 'Rescan after MSI BIOS changes',
  },
  {
    id: 'gigabyte-enable-tpm-secure-boot',
    title: 'GIGABYTE: Enable TPM and Secure Boot for Anti-Cheat',
    description:
      'GIGABYTE BIOS guide for enabling TPM 2.0 and Secure Boot so competitive titles and FACEIT can attest your PC.',
    category: 'gaming',
    difficulty: 'intermediate',
    readTime: 7,
    searchQuery: 'GIGABYTE enable TPM Secure Boot',
    uniqueTrick:
      'On GIGABYTE boards, update BIOS first if TPM shows present but attestation fails — stale AMD fTPM firmware is a common COD failure class.',
    steps: [
      {
        title: 'Enter GIGABYTE BIOS',
        description: 'Restart → Del. Use Classic mode if the toggle is easier to find.',
      },
      {
        title: 'Enable TPM',
        description:
          'Settings → Miscellaneous or Peripherals: enable Trusted Computing / AMD CPU fTPM / Intel PTT.',
      },
      {
        title: 'UEFI + Secure Boot',
        description: 'Boot → CSM Support Disabled, Secure Boot Enabled, save and exit.',
      },
      {
        title: 'Confirm with tools',
        description: 'msinfo32 + tpm.msc, then Anti-Cheat Matrix for your title.',
      },
    ],
    prerequisites: ['GIGABYTE motherboard', 'Admin access'],
    tools: ['GIGABYTE BIOS', 'Anti-Cheat Compatibility Matrix'],
    tags: ['GIGABYTE', 'TPM', 'Secure Boot', 'fTPM'],
    matrixGameId: 'faceit',
    matrixCtaLabel: 'Rescan FACEIT readiness',
  },
  {
    id: 'asrock-enable-tpm-secure-boot',
    title: 'ASRock: Enable fTPM/PTT and Secure Boot',
    description:
      'ASRock UEFI steps to turn on firmware TPM and Secure Boot for modern anti-cheat hardware gates.',
    category: 'gaming',
    difficulty: 'intermediate',
    readTime: 6,
    searchQuery: 'ASRock enable TPM Secure Boot',
    uniqueTrick:
      'Download your exact ASRock model manual — menu names differ more across ASRock families than on MSI/ASUS.',
    steps: [
      {
        title: 'Open ASRock UEFI',
        description: 'Restart → F2 or Del.',
      },
      {
        title: 'Enable firmware TPM',
        description: 'Advanced → CPU Configuration or Security: enable AMD fTPM switch or Intel PTT.',
      },
      {
        title: 'Enable Secure Boot',
        description: 'Boot: UEFI only, Secure Boot Enabled. Save.',
      },
      {
        title: 'Verify',
        description: 'Check Windows tools, then run the Anti-Cheat Matrix.',
      },
    ],
    prerequisites: ['ASRock motherboard', 'Admin access'],
    tools: ['ASRock UEFI', 'Anti-Cheat Compatibility Matrix'],
    tags: ['ASRock', 'TPM', 'Secure Boot', 'fTPM'],
    matrixGameId: 'valorant',
    matrixCtaLabel: 'Rescan after ASRock UEFI changes',
  },
];

// Helper function to get guides by category
export function getGuidesByCategory(category: 'tech' | 'security' | 'gaming'): HowToGuide[] {
  return howToGuides.filter(guide => guide.category === category);
}

// Helper function to search guides
export function searchGuides(query: string): HowToGuide[] {
  const lowerQuery = query.toLowerCase();
  return howToGuides.filter(guide =>
    guide.title.toLowerCase().includes(lowerQuery) ||
    guide.description.toLowerCase().includes(lowerQuery) ||
    guide.searchQuery.toLowerCase().includes(lowerQuery) ||
    guide.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
  );
}
