import { isSupabaseConfigured } from './supabase';

export interface ContactSubmissionPayload {
  name: string;
  phone: string;
  isInternational?: boolean;
  message: string;
  serviceInterest?: string;
  companyWebsite?: string; // Honeypot field
}

export interface ContactSubmissionResponse {
  success: boolean;
  message: string;
  mode: 'supabase' | 'fallback';
}

const COOLDOWN_KEY = 'arfan_contact_cooldown_timestamp';
const COOLDOWN_SECONDS = 60;

/**
 * Validates Bangladesh mobile phone numbers (e.g. 017XXXXXXXX, +88017XXXXXXXX, 88017XXXXXXXX)
 */
export function validateBangladeshPhone(phone: string): boolean {
  const clean = phone.replace(/[\s-]/g, '');
  const bdPattern = /^(?:\+?88)?01[3-9]\d{8}$/;
  return bdPattern.test(clean);
}

/**
 * Validates E.164 international phone format (e.g. +14155552671, +447911123456)
 */
export function validateInternationalPhone(phone: string): boolean {
  const clean = phone.replace(/[\s-]/g, '');
  const intlPattern = /^\+[1-9]\d{7,14}$/;
  return intlPattern.test(clean);
}

/**
 * Checks remaining cooldown seconds from localStorage
 */
export function getRemainingCooldownSeconds(): number {
  try {
    const raw = localStorage.getItem(COOLDOWN_KEY);
    if (!raw) return 0;
    const lastTimestamp = Number(raw);
    if (isNaN(lastTimestamp)) return 0;
    const elapsedSeconds = Math.floor((Date.now() - lastTimestamp) / 1000);
    const remaining = COOLDOWN_SECONDS - elapsedSeconds;
    return remaining > 0 ? remaining : 0;
  } catch {
    return 0;
  }
}

/**
 * Records current timestamp for client-side cooldown
 */
function recordSubmissionCooldown(): void {
  try {
    localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
  } catch {
    // Ignore localStorage errors in private browsing/sandboxes
  }
}

/**
 * Submits contact lead to Supabase Edge Function with local fallback
 */
export async function submitContactLead(
  payload: ContactSubmissionPayload
): Promise<ContactSubmissionResponse> {
  // 1. Client-side honeypot check (silently trap bots)
  if (payload.companyWebsite && payload.companyWebsite.trim().length > 0) {
    return {
      success: true,
      message: 'Thank you! Your message has been received and will be reviewed shortly.',
      mode: 'fallback',
    };
  }

  // 2. Client-side cooldown rate limit check (60s)
  const remainingCooldown = getRemainingCooldownSeconds();
  if (remainingCooldown > 0) {
    return {
      success: false,
      message: `Please wait ${remainingCooldown} second${
        remainingCooldown === 1 ? '' : 's'
      } before sending another inquiry.`,
      mode: 'fallback',
    };
  }

  const rawSupabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
  const rawSupabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

  // 3. Fallback demo mode if Supabase env vars are not set
  if (!isSupabaseConfigured || !rawSupabaseUrl || !rawSupabaseAnonKey) {
    recordSubmissionCooldown();
    return {
      success: true,
      message:
        'Thank you! Your inquiry details have been validated. In preview mode, backend storage is simulated; you can also reach Md Arfan Uddin Sheikh directly via Telegram (@dm_arfan_official) or Email.',
      mode: 'fallback',
    };
  }

  // 4. Send request to Supabase Edge Function
  try {
    const endpoint = `${rawSupabaseUrl.replace(/\/$/, '')}/functions/v1/submit-contact`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: rawSupabaseAnonKey,
        Authorization: `Bearer ${rawSupabaseAnonKey}`,
      },
      body: JSON.stringify({
        name: payload.name.trim(),
        phone: payload.phone.replace(/[\s-]/g, ''),
        is_international: Boolean(payload.isInternational),
        message: payload.message.trim(),
        service_interest: payload.serviceInterest?.trim() || null,
        company_website: payload.companyWebsite || '',
      }),
    });

    const data = await response.json().catch(() => null);

    if (response.status === 429) {
      return {
        success: false,
        message:
          data?.message ||
          'Rate limit reached. Please wait a few minutes before submitting another inquiry.',
        mode: 'supabase',
      };
    }

    if (!response.ok || !data?.success) {
      return {
        success: false,
        message:
          data?.message ||
          'Unable to submit your inquiry right now. Please reach out directly via Email (arfandigital.bd@gmail.com) or Telegram (@dm_arfan_official).',
        mode: 'supabase',
      };
    }

    recordSubmissionCooldown();
    return {
      success: true,
      message:
        data.message ||
        'Thank you! Your message has been received. Md Arfan Uddin Sheikh will review your inquiry and respond shortly.',
      mode: 'supabase',
    };
  } catch {
    return {
      success: false,
      message:
        'Network error connecting to the submission server. Please reach out directly via Email (arfandigital.bd@gmail.com) or Telegram (@dm_arfan_official).',
      mode: 'fallback',
    };
  }
}
