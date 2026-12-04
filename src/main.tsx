import { createRoot } from "react-dom/client";
import { SafeConvexProvider } from "./components/SafeConvexProvider";
import { ClerkProvider } from "@clerk/clerk-react";
import { HelmetProvider } from "react-helmet-async";
import App from "./App.tsx";
import "./index.css";
import "./styles/design-tokens.css";
import "./styles/globals.css";
import ErrorBoundary from "./components/error/ErrorBoundary";
import { ConvexErrorBoundary } from "./components/ConvexErrorBoundary";
import { validateConvexSetup } from "./lib/convex-validator";
import { initExternalScriptErrorHandling } from "./lib/externalScriptHandler";
import { initAllTracking } from "./lib/analytics/ga4";
import { initINPOptimizations } from "./lib/seo/inpOptimization";
import { initCoreWebVitals } from "./lib/seo/coreWebVitals";
import "./sentry";
import "./lib/errorHandlers";

import { clerkPublishableKey, isClerkEnabled } from "./lib/clerkConfig";

if (import.meta.env.DEV) {
  validateConvexSetup();
}

declare global {
  interface Window {
    __VITE_APP_LOADED__?: boolean;
    __GRIDNEXUS_BUILD__?: number;
  }
}

try {
  initExternalScriptErrorHandling();
} catch {
  // ignore
}
try {
  if (import.meta.env.PROD) initAllTracking();
} catch {
  // ignore
}
try {
  initINPOptimizations();
} catch {
  // ignore
}
try {
  if (import.meta.env.PROD) initCoreWebVitals();
} catch {
  // ignore
}

const rootEl = document.getElementById("root");
if (!rootEl) {
  console.error("Root element #root not found");
  throw new Error("Root element #root not found");
}

const convexTree = (
  <SafeConvexProvider>
    <App />
  </SafeConvexProvider>
);

const app = (
  <ErrorBoundary>
    <ConvexErrorBoundary>
      <HelmetProvider>
        {isClerkEnabled && clerkPublishableKey ? (
          <ClerkProvider
            publishableKey={clerkPublishableKey}
            signInUrl="/signin"
            signUpUrl="/signup"
            signInFallbackRedirectUrl="/"
            signUpFallbackRedirectUrl="/"
            afterSignOutUrl="/"
          >
            {convexTree}
          </ClerkProvider>
        ) : (
          convexTree
        )}
      </HelmetProvider>
    </ConvexErrorBoundary>
  </ErrorBoundary>
);

try {
  const root = createRoot(rootEl);
  root.render(app);
  window.__VITE_APP_LOADED__ = true;
} catch (error) {
  console.error("Failed to render app:", error);
}
