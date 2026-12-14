/**
 * Centralized Application Configuration Module
 * ==============================================================================
 * Priority Order:
 * 1. window.APP_CONFIG (Runtime values set via public/config.js on cPanel)
 * 2. import.meta.env.VITE_* (Build-time Vite environment variables for local dev)
 * 3. Safe fallback defaults
 * ==============================================================================
 */

export interface AppConfig {
  SUPABASE_URL: string;
  SUPABASE_ANON_KEY: string;
  SITE_URL: string;
  GA4_ID: string;
}

declare global {
  interface Window {
    APP_CONFIG?: Partial<AppConfig>;
  }
}

/**
 * Reads a config key from window.APP_CONFIG first, then falls back to import.meta.env
 */
function readConfigValue(
  configKey: keyof AppConfig,
  envKey: string,
  defaultValue = ''
): string {
  // 1. Check runtime window.APP_CONFIG (highest priority)
  if (typeof window !== 'undefined' && window.APP_CONFIG) {
    const runtimeVal = window.APP_CONFIG[configKey];
    if (typeof runtimeVal === 'string' && runtimeVal.trim().length > 0) {
      return runtimeVal.trim();
    }
  }

  // 2. Fall back to import.meta.env for local development
  try {
    const envVal = (import.meta.env[envKey] as string | undefined)?.trim();
    if (envVal && envVal.length > 0) {
      return envVal;
    }
  } catch {
    // Ignore environment read errors in non-standard environments
  }

  return defaultValue;
}

export const config = {
  SUPABASE_URL: readConfigValue('SUPABASE_URL', 'VITE_SUPABASE_URL'),
  SUPABASE_ANON_KEY: readConfigValue('SUPABASE_ANON_KEY', 'VITE_SUPABASE_ANON_KEY'),
  SITE_URL: readConfigValue('SITE_URL', 'VITE_SITE_URL', 'https://arfandigitalzone.com'),
  GA4_ID: readConfigValue('GA4_ID', 'VITE_GA4_ID'),
  IS_DEV: Boolean(import.meta.env?.DEV),
} as const;

/**
 * Validates whether a given string is a valid HTTP/HTTPS URL
 */
export function isValidUrl(urlString: string): boolean {
  if (!urlString) return false;
  try {
    const parsed = new URL(urlString);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Determines whether Supabase credentials are valid and ready to use
 */
export const isSupabaseConfigured: boolean =
  isValidUrl(config.SUPABASE_URL) && config.SUPABASE_ANON_KEY.length > 0;

/**
 * Determines whether the site requires the user to fill in config.js.
 * Required values: SUPABASE_URL and SUPABASE_ANON_KEY.
 */
export function isSetupNeeded(): boolean {
  return !isSupabaseConfigured;
}
