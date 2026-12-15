/**
 * Google AdSense Configuration
 * 
 * Replace the placeholder ad slot IDs with your actual AdSense ad unit IDs
 * You can find these in your Google AdSense dashboard under Ads > By ad unit
 */

const PLACEHOLDER_AD_SLOT = '1234567890';

export const ADSENSE_CONFIG = {
  // Your AdSense Publisher ID (from the script tag)
  clientId: 'ca-pub-9278124025449370',
  
  // Ad Slot IDs - Replace these with your actual ad unit IDs from AdSense.
  // Placeholder slots are treated as unconfigured (ads will not render).
  adSlots: {
    // Header/Banner ads
    header: PLACEHOLDER_AD_SLOT, // Replace with your header ad slot ID
    footer: PLACEHOLDER_AD_SLOT, // Replace with your footer ad slot ID
    
    // Content ads
    inArticle: PLACEHOLDER_AD_SLOT, // Replace with your in-article ad slot ID
    inFeed: PLACEHOLDER_AD_SLOT, // Replace with your in-feed ad slot ID
    betweenContent: PLACEHOLDER_AD_SLOT, // Replace with your between-content ad slot ID
    
    // Sidebar ads
    sidebar: PLACEHOLDER_AD_SLOT, // Replace with your sidebar ad slot ID
  },
  
  // Ad display settings
  settings: {
    // Only show ads if user has consented to advertising cookies
    requireConsent: true,
    
    // Enable responsive ads by default
    responsive: true,
    
    // Enable full-width responsive for in-article ads
    fullWidthResponsive: true,
  },
};

/** True when the slot looks like a real AdSense unit ID (not the repo placeholder). */
export function isConfiguredAdSlot(adSlot: string | undefined | null): boolean {
  if (!adSlot) return false;
  const slot = String(adSlot).trim();
  if (!slot || slot === PLACEHOLDER_AD_SLOT) return false;
  // Real AdSense slots are numeric strings; reject obvious placeholders.
  return /^\d{8,}$/.test(slot) && slot !== PLACEHOLDER_AD_SLOT;
}

/**
 * Check if user has consented to advertising cookies
 */
export function hasAdConsent(): boolean {
  if (!ADSENSE_CONFIG.settings.requireConsent) {
    return true; // If consent not required, always show ads
  }
  
  try {
    const consent = localStorage.getItem('cookie-consent');
    const preferences = localStorage.getItem('cookie-preferences');
    
    if (consent === 'true' && preferences) {
      const prefs = JSON.parse(preferences);
      return prefs.advertising === true;
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Listen for cookie consent changes and reload ads if needed
 */
export function setupAdConsentListener(callback: () => void) {
  if (typeof window === 'undefined') return;
  
  window.addEventListener('cookieConsentUpdated', (event: any) => {
    const prefs = event.detail;
    if (prefs?.advertising === true) {
      // User just consented to ads, reload ads
      callback();
    }
  });
}



