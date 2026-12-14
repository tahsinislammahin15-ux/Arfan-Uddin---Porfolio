/**
 * Google Analytics 4 (GA4) Integration & Custom Event Tracker
 * Loads gtag.js only when VITE_GA4_ID is configured and non-empty.
 */

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const ga4Id = (import.meta.env.VITE_GA4_ID as string | undefined)?.trim();
let isInitialized = false;

/**
 * Initializes Google Analytics 4 script asynchronously.
 * Safely does nothing if VITE_GA4_ID is not provided.
 */
export function initGA4(): void {
  if (!ga4Id || isInitialized || typeof window === 'undefined') {
    return;
  }

  try {
    // Inject gtag.js script
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`;
    document.head.appendChild(script);

    // Initialize dataLayer and gtag function
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer?.push(arguments);
    };

    window.gtag('js', new Date());
    window.gtag('config', ga4Id, {
      send_page_view: false, // We handle page views manually on route changes
      anonymize_ip: true,
    });

    isInitialized = true;
  } catch (err) {
    // Fail silently in development/restricted environments
    console.warn('[Analytics] Failed to initialize GA4:', err);
  }
}

/**
 * Tracks route page views in Single Page Applications (React Router).
 */
export function trackPageView(path: string, title?: string): void {
  if (!isInitialized || !ga4Id || typeof window === 'undefined' || !window.gtag) {
    return;
  }

  try {
    window.gtag('event', 'page_view', {
      page_path: path,
      page_title: title || document.title,
      page_location: window.location.href,
    });
  } catch {
    // Silently ignore
  }
}

export type AnalyticsEventName =
  | 'cta_hire_me_click'
  | 'cta_view_work_click'
  | 'contact_telegram_click'
  | 'contact_email_click'
  | 'contact_facebook_click'
  | 'lead_form_submit'
  | 'service_inquiry_start'
  | 'portfolio_case_study_view'
  | 'certificate_view'
  | string;

/**
 * Dispatches custom events to Google Analytics 4 without crashing if GA is inactive.
 */
export function trackEvent(eventName: AnalyticsEventName, params: Record<string, unknown> = {}): void {
  if (typeof window === 'undefined') return;

  if (isInitialized && window.gtag) {
    try {
      window.gtag('event', eventName, params);
    } catch {
      // Ignore
    }
  }

  // Debug log in dev mode if requested
  if (import.meta.env.DEV && !isInitialized) {
    // Soft dev log so developers can verify events fire without setting up GA4
    // console.debug(`[Analytics Debug] ${eventName}`, params);
  }
}
