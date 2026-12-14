// Follows standard Supabase Edge Function conventions (Deno runtime)
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface RequestBody {
  name?: string;
  phone?: string;
  is_international?: boolean;
  message?: string;
  service_interest?: string;
  company_website?: string; // Honeypot trap
}

/**
 * Computes a SHA-256 hash of client IP combined with salt
 */
async function hashClientIp(ip: string, salt: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(`${ip}::${salt}`);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

serve(async (req: Request) => {
  // 1. Handle CORS Preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({ success: false, message: 'Method not allowed' }),
      { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  try {
    const body: RequestBody = await req.json().catch(() => ({}));
    const { name, phone, is_international, message, service_interest, company_website } = body;

    // 2. Honeypot check (Silently discard bot spam without error response)
    if (company_website && typeof company_website === 'string' && company_website.trim().length > 0) {
      return new Response(
        JSON.stringify({
          success: true,
          message: 'Thank you! Your inquiry has been received.',
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 3. Strict Server-Side Validations
    const trimmedName = (name ?? '').trim();
    if (trimmedName.length < 2 || trimmedName.length > 100) {
      return new Response(
        JSON.stringify({
          success: false,
          message: 'Please provide a valid full name between 2 and 100 characters.',
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const cleanPhone = (phone ?? '').replace(/[\s-]/g, '');
    const isInternational = Boolean(is_international);
    const bdRegex = /^(?:\+?88)?01[3-9]\d{8}$/;
    const intlRegex = /^\+[1-9]\d{7,14}$/;

    const isValidPhone = isInternational
      ? intlRegex.test(cleanPhone)
      : bdRegex.test(cleanPhone);

    if (!isValidPhone) {
      return new Response(
        JSON.stringify({
          success: false,
          message: isInternational
            ? 'Please enter a valid international phone number in +[country code][number] format (e.g. +14155552671).'
            : 'Please enter a valid Bangladesh mobile number (e.g. 01712345678 or +8801712345678).',
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const trimmedMessage = (message ?? '').trim();
    if (trimmedMessage.length < 10 || trimmedMessage.length > 1500) {
      return new Response(
        JSON.stringify({
          success: false,
          message: 'Message must be between 10 and 1500 characters.',
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 4. IP Hashing & Server-Side Rate Limiting
    const rawIp =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('cf-connecting-ip') ||
      req.headers.get('x-real-ip') ||
      'unknown-ip';

    const salt = Deno.env.get('RATE_LIMIT_SALT') || 'arfan_digital_zone_salt_2026';
    const ipHash = await hashClientIp(rawIp, salt);

    // Initialize Supabase admin client using server-only service role key
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

    if (!supabaseUrl || !supabaseServiceKey) {
      return new Response(
        JSON.stringify({
          success: false,
          message: 'Server database configuration is incomplete. Please contact via Telegram or Email directly.',
        }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Rate limit check: max 3 submissions per 15 minutes
    const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000).toISOString();
    const { count, error: countError } = await supabase
      .from('contact_messages')
      .select('*', { count: 'exact', head: true })
      .eq('ip_hash', ipHash)
      .gte('created_at', fifteenMinutesAgo);

    if (!countError && typeof count === 'number' && count >= 3) {
      return new Response(
        JSON.stringify({
          success: false,
          message: 'Rate limit exceeded. Maximum 3 inquiries allowed per 15 minutes. Please reach out via Telegram or Email directly.',
        }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 5. Store message securely in database
    const { error: insertError } = await supabase.from('contact_messages').insert({
      name: trimmedName,
      phone: cleanPhone,
      is_international: isInternational,
      message: trimmedMessage,
      service_interest: service_interest?.trim() || null,
      ip_hash: ipHash,
      status: 'new',
    });

    if (insertError) {
      console.error('Error inserting contact message:', insertError);
      return new Response(
        JSON.stringify({
          success: false,
          message: 'Failed to record your inquiry. Please contact arfandigital.bd@gmail.com directly.',
        }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 6. Optional Telegram Alert Dispatch
    const telegramBotToken = Deno.env.get('TELEGRAM_BOT_TOKEN');
    const telegramChatId = Deno.env.get('TELEGRAM_CHAT_ID');

    if (telegramBotToken && telegramChatId) {
      const alertText =
        `🚀 *New Lead on Arfan Digital Zone*\n\n` +
        `👤 *Name:* ${trimmedName}\n` +
        `📱 *Phone:* \`${cleanPhone}\` (${isInternational ? 'International' : 'Bangladesh'})\n` +
        `🎯 *Service / Goal:* ${service_interest?.trim() || 'General Inquiry'}\n\n` +
        `💬 *Message:*\n${trimmedMessage}`;

      fetch(`https://api.telegram.org/bot${telegramBotToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: telegramChatId,
          text: alertText,
          parse_mode: 'Markdown',
        }),
      }).catch((err) => console.error('Telegram notification error:', err));
    }

    // 7. Optional Email Alert Dispatch (Resend)
    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    if (resendApiKey) {
      fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'Arfan Digital Zone Leads <leads@resend.dev>',
          to: ['arfandigital.bd@gmail.com'],
          subject: `New Lead: ${trimmedName} (${cleanPhone})`,
          text:
            `New inquiry received on Arfan Digital Zone:\n\n` +
            `Name: ${trimmedName}\n` +
            `Phone: ${cleanPhone} (${isInternational ? 'International' : 'Bangladesh'})\n` +
            `Service: ${service_interest?.trim() || 'General'}\n` +
            `Message:\n${trimmedMessage}\n`,
        }),
      }).catch((err) => console.error('Resend email error:', err));
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Thank you! Your inquiry has been received. Md Arfan Uddin Sheikh will review your details and contact you promptly.',
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('Unhandled submit-contact error:', err);
    return new Response(
      JSON.stringify({
        success: false,
        message: 'Internal server error processing inquiry. Please contact arfandigital.bd@gmail.com directly.',
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
