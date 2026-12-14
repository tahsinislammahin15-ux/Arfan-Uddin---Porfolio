/**
 * Arfan Digital Zone - Runtime Client Configuration
 * ==============================================================================
 * This file is loaded by index.html in the browser BEFORE the application runs.
 * On cPanel, edit this file directly in File Manager > Code Editor without rebuilding!
 *
 * IMPORTANT SECURITY NOTICE:
 * Only PUBLIC configuration values belong in this file.
 * NEVER place private API keys, database passwords, or the Supabase service_role key here.
 * The anon key below is safe for public browser use and protected by PostgreSQL Row-Level Security (RLS).
 * ==============================================================================
 */

window.APP_CONFIG = {
  // 1. Supabase Project URL (e.g. "https://xyzcompany.supabase.co")
  // Where to find: Supabase Dashboard -> Project Settings -> API -> Project URL
  SUPABASE_URL: "",

  // 2. Supabase Anon Public API Key (e.g. "eyJhbGciOi...")
  // Where to find: Supabase Dashboard -> Project Settings -> API -> Project API Keys -> anon (public)
  SUPABASE_ANON_KEY: "",

  // 3. Production Website Domain (e.g. "https://arfandigitalzone.com" or "https://example.com/subfolder")
  // Where to find: Your registered domain name or cPanel folder URL
  // Used for: Canonical URL tags, Open Graph social share cards, and sitemaps
  SITE_URL: "",

  // 4. Google Analytics 4 Measurement ID (e.g. "G-XXXXXXXXXX")
  // Where to find: Google Analytics -> Admin -> Data Streams -> Measurement ID
  // Leave empty ("") if you do not want to load Google Analytics.
  GA4_ID: ""
};
