import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Save,
  Send,
} from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';

interface ContactSettingsTabProps {
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

export function ContactSettingsTab({ onNotify }: ContactSettingsTabProps) {
  const { data, updateDataLocally, refreshData } = useSiteData();
  const settings = data.settings;

  // Active verified contact fields
  const [email, setEmail] = useState(settings.email || 'arfandigital.bd@gmail.com');
  const [telegramHandle, setTelegramHandle] = useState(settings.telegramHandle || '@dm_arfan_official');
  const [telegramUrl, setTelegramUrl] = useState(settings.telegramUrl || 'https://t.me/dm_arfan_official');
  const [facebookPageName, setFacebookPageName] = useState(settings.facebookPageName || 'Arfan Digital Zone');
  const [facebookUrl, setFacebookUrl] = useState(settings.facebookUrl || '[placeholder_facebook_url]');

  // Optional fields (must remain hidden if blank)
  const [phone, setPhone] = useState(settings.phone || '');
  const [whatsapp, setWhatsapp] = useState(settings.whatsapp || '');
  const [address, setAddress] = useState(settings.address || '');
  const [instagramUrl, setInstagramUrl] = useState(settings.instagramUrl || '');

  const [saving, setSaving] = useState(false);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      onNotify('error', 'Primary email address is required');
      return;
    }

    setSaving(true);

    const updatedSettings = {
      ...settings,
      email: email.trim(),
      telegramHandle: telegramHandle.trim(),
      telegramUrl: telegramUrl.trim(),
      facebookPageName: facebookPageName.trim(),
      facebookUrl: facebookUrl.trim(),
      phone: phone.trim() || undefined,
      whatsapp: whatsapp.trim() || undefined,
      address: address.trim() || undefined,
      instagramUrl: instagramUrl.trim() || undefined,
      updatedAt: new Date().toISOString(),
    };

    // Optimistic update
    updateDataLocally((prev) => ({
      ...prev,
      settings: updatedSettings,
    }));

    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from('site_settings')
          .update({
            email: updatedSettings.email,
            telegram_handle: updatedSettings.telegramHandle,
            telegram_url: updatedSettings.telegramUrl,
            facebook_page_name: updatedSettings.facebookPageName,
            facebook_url: updatedSettings.facebookUrl,
            phone: updatedSettings.phone || null,
            whatsapp: updatedSettings.whatsapp || null,
            address: updatedSettings.address || null,
            instagram_url: updatedSettings.instagramUrl || null,
            updated_at: updatedSettings.updatedAt,
          })
          .eq('id', settings.id || 'default');

        if (error) {
          onNotify('error', `Failed to save to Supabase: ${error.message}`);
          setSaving(false);
          return;
        }
      } catch {
        onNotify('error', 'Database connection error.');
        setSaving(false);
        return;
      }
    }

    setSaving(false);
    onNotify('success', 'Contact channels and social links saved successfully!');
    void refreshData();
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-navy-900">Contact Channels & Social Media</h2>
        <p className="text-xs text-text-muted mt-0.5">
          Configure verified contact endpoints shown on /contact, Header, and Footer.
        </p>
      </div>

      {/* Verified Channels Card */}
      <div className="rounded-xl border border-surface-border bg-surface-card p-6 space-y-5 shadow-sm">
        <div className="flex items-center gap-2 border-b border-surface-border pb-3">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-navy-900">
            Verified Primary Channels
          </h3>
        </div>

        {/* Email */}
        <div>
          <label className="block text-xs font-semibold text-navy-900">
            Official Email Address *
          </label>
          <div className="relative mt-1">
            <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-text-muted" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="arfandigital.bd@gmail.com"
              className="block min-h-[42px] w-full rounded-lg border border-surface-border bg-surface-bg pl-9 pr-3.5 text-xs text-text-primary focus:border-navy-900 focus:outline-none"
            />
          </div>
        </div>

        {/* Telegram Handle & URL */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-navy-900">Telegram Username</label>
            <div className="relative mt-1">
              <Send className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-text-muted" />
              <input
                type="text"
                required
                value={telegramHandle}
                onChange={(e) => setTelegramHandle(e.target.value)}
                placeholder="@dm_arfan_official"
                className="block min-h-[42px] w-full rounded-lg border border-surface-border bg-surface-bg pl-9 pr-3.5 text-xs font-mono text-text-primary focus:border-navy-900 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900">Telegram Direct Link</label>
            <div className="relative mt-1">
              <Send className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-text-muted" />
              <input
                type="text"
                required
                value={telegramUrl}
                onChange={(e) => setTelegramUrl(e.target.value)}
                placeholder="https://t.me/dm_arfan_official"
                className="block min-h-[42px] w-full rounded-lg border border-surface-border bg-surface-bg pl-9 pr-3.5 text-xs font-mono text-text-primary focus:border-navy-900 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Facebook Page & URL */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-navy-900">Facebook Page Name</label>
            <div className="relative mt-1">
              <Facebook className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-text-muted" />
              <input
                type="text"
                required
                value={facebookPageName}
                onChange={(e) => setFacebookPageName(e.target.value)}
                placeholder="Arfan Digital Zone"
                className="block min-h-[42px] w-full rounded-lg border border-surface-border bg-surface-bg pl-9 pr-3.5 text-xs text-text-primary focus:border-navy-900 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900">Facebook Page URL</label>
            <div className="relative mt-1">
              <Facebook className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-text-muted" />
              <input
                type="text"
                required
                value={facebookUrl}
                onChange={(e) => setFacebookUrl(e.target.value)}
                placeholder="https://facebook.com/arfandigitalzone or [placeholder_facebook_url]"
                className="block min-h-[42px] w-full rounded-lg border border-surface-border bg-surface-bg pl-9 pr-3.5 text-xs font-mono text-text-primary focus:border-navy-900 focus:outline-none"
              />
            </div>
            <p className="mt-1 text-[11px] text-text-muted">
              Use <code>[placeholder_facebook_url]</code> until the exact live Facebook URL is confirmed.
            </p>
          </div>
        </div>
      </div>

      {/* Optional Channels (Conditionally Rendered) */}
      <div className="rounded-xl border border-surface-border bg-surface-card p-6 space-y-5 shadow-sm">
        <div className="flex items-start gap-2.5 border-b border-surface-border pb-3">
          <AlertCircle className="h-4 w-4 text-gold-text mt-0.5" />
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-navy-900">
              Optional Direct Channels
            </h3>
            <p className="text-xs text-text-muted">
              <strong>Strict Privacy Rule:</strong> Leave any field blank to keep that channel completely hidden on the public website.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-navy-900">Direct Phone Number (Optional)</label>
            <div className="relative mt-1">
              <Phone className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-text-muted" />
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Leave blank to hide"
                className="block min-h-[42px] w-full rounded-lg border border-surface-border bg-surface-bg pl-9 pr-3.5 text-xs text-text-primary focus:border-navy-900 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900">WhatsApp Number or Link (Optional)</label>
            <div className="relative mt-1">
              <MessageCircle className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-text-muted" />
              <input
                type="text"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="Leave blank to hide"
                className="block min-h-[42px] w-full rounded-lg border border-surface-border bg-surface-bg pl-9 pr-3.5 text-xs text-text-primary focus:border-navy-900 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900">Physical Address / Office (Optional)</label>
            <div className="relative mt-1">
              <MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-text-muted" />
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Leave blank to hide"
                className="block min-h-[42px] w-full rounded-lg border border-surface-border bg-surface-bg pl-9 pr-3.5 text-xs text-text-primary focus:border-navy-900 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900">Instagram Profile URL (Optional)</label>
            <div className="relative mt-1">
              <Instagram className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-text-muted" />
              <input
                type="text"
                value={instagramUrl}
                onChange={(e) => setInstagramUrl(e.target.value)}
                placeholder="Leave blank to hide"
                className="block min-h-[42px] w-full rounded-lg border border-surface-border bg-surface-bg pl-9 pr-3.5 text-xs font-mono text-text-primary focus:border-navy-900 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-gold-500 px-7 py-2.5 text-sm font-semibold text-navy-950 shadow-md hover:bg-gold-600 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? 'Saving...' : 'Save Contact & Social Settings'}</span>
        </button>
      </div>
    </form>
  );
}
