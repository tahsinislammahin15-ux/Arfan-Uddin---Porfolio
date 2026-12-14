import { useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Globe,
  Instagram,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import {
  getRemainingCooldownSeconds,
  submitContactLead,
  validateBangladeshPhone,
  validateInternationalPhone,
} from '../lib/contactApi';
import { SeoHead } from '../components/SeoHead';
import { trackEvent } from '../lib/analytics';
import { isPlaceholderValue } from '../types/cms';

export function ContactPage() {
  const {
    data: { settings, services, projects },
  } = useSiteData();

  const [searchParams] = useSearchParams();
  const serviceSlugParam = searchParams.get('service');
  const projectSlugParam = searchParams.get('project');

  // Form input states
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [isInternational, setIsInternational] = useState(false);
  const [message, setMessage] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState(''); // Honeypot field

  // Contextual topic tracker
  const [activeTopicContext, setActiveTopicContext] = useState<string>('');

  // Interaction & validation states
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    phone?: string;
    message?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusSuccess, setStatusSuccess] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState(getRemainingCooldownSeconds());

  // Auto-populate starter message based on query parameters
  useEffect(() => {
    if (serviceSlugParam && services.length > 0) {
      const matchedService = services.find(
        (s) => s.slug === serviceSlugParam || s.title.toLowerCase() === serviceSlugParam.toLowerCase()
      );
      const title = matchedService ? matchedService.title : serviceSlugParam.replace(/-/g, ' ');
      setActiveTopicContext(`Service: ${title}`);
      if (!message) {
        setMessage(
          `Hello Md Arfan Uddin Sheikh, I would like to inquire about your "${title}" service for my business.`
        );
      }
    } else if (projectSlugParam && projects.length > 0) {
      const matchedProject = projects.find(
        (p) => p.slug === projectSlugParam || p.id === projectSlugParam
      );
      const title = matchedProject ? matchedProject.title : projectSlugParam.replace(/-/g, ' ');
      setActiveTopicContext(`Case Study: ${title}`);
      if (!message) {
        setMessage(
          `Hello Md Arfan Uddin Sheikh, I reviewed your "${title}" case study and would like to discuss similar marketing results for my business.`
        );
      }
    }
  }, [serviceSlugParam, projectSlugParam, services, projects]);

  // Live countdown timer for client cooldown
  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const interval = setInterval(() => {
      setCooldownSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [cooldownSeconds]);

  // Dynamic Contact Channels from siteSettings
  const hasEmail = !isPlaceholderValue(settings.email);
  const hasTelegram = !isPlaceholderValue(settings.telegramHandle) && !isPlaceholderValue(settings.telegramUrl);
  const hasFacebook = !isPlaceholderValue(settings.facebookPageName);
  const hasFacebookLink = !isPlaceholderValue(settings.facebookUrl);

  // Optional channels strictly hidden if empty or placeholder
  const hasPhone = !isPlaceholderValue(settings.phone);
  const hasWhatsApp = !isPlaceholderValue(settings.whatsapp);
  const hasAddress = !isPlaceholderValue(settings.address);
  const hasInstagram = !isPlaceholderValue(settings.instagramUrl);

  const validateForm = () => {
    const errors: { name?: string; phone?: string; message?: string } = {};

    const cleanName = name.trim();
    if (cleanName.length < 2 || cleanName.length > 100) {
      errors.name = 'Please enter your full name (between 2 and 100 characters).';
    }

    const cleanPhone = phone.replace(/[\s-]/g, '');
    if (!cleanPhone) {
      errors.phone = 'Phone number is required.';
    } else if (isInternational) {
      if (!validateInternationalPhone(cleanPhone)) {
        errors.phone = 'Please enter a valid international number in +[country code][number] format (e.g. +14155552671).';
      }
    } else {
      if (!validateBangladeshPhone(cleanPhone)) {
        errors.phone = 'Please enter a valid Bangladesh mobile number (e.g. 017XXXXXXXX or +88017XXXXXXXX).';
      }
    }

    const cleanMessage = message.trim();
    if (cleanMessage.length < 10) {
      errors.message = 'Please share a brief message about your project (at least 10 characters).';
    } else if (cleanMessage.length > 1500) {
      errors.message = 'Message must be under 1500 characters.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatusError(null);
    setStatusSuccess(null);

    // Check client-side cooldown
    const remaining = getRemainingCooldownSeconds();
    if (remaining > 0) {
      setCooldownSeconds(remaining);
      setStatusError(`Please wait ${remaining} seconds before submitting another inquiry.`);
      return;
    }

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    const result = await submitContactLead({
      name: name.trim(),
      phone: phone.trim(),
      isInternational,
      message: message.trim(),
      serviceInterest: activeTopicContext || undefined,
      companyWebsite, // Honeypot
    });

    setIsSubmitting(false);

    if (result.success) {
      trackEvent('lead_form_submit', {
        service_interest: activeTopicContext || 'general',
        is_international: isInternational,
      });
      setStatusSuccess(result.message);
      setName('');
      setPhone('');
      setMessage('');
      setFieldErrors({});
      setCooldownSeconds(60);
    } else {
      setStatusError(result.message);
    }
  };

  return (
    <div className="w-full">
      <SeoHead
        title="Contact Md Arfan Uddin Sheikh | Facebook Marketing Inquiries | Arfan Digital Zone"
        description="Ready to grow your Facebook presence and run high-converting social media ads? Get in touch with Md Arfan Uddin Sheikh for a customized strategy consultation."
        canonicalPath="/contact"
      />

      {/* 1. Page Header (Dark Navy #071226) */}
      <section className="relative overflow-hidden bg-navy-950 py-16 text-white sm:py-20 lg:py-24">
        {/* Subtle radial navy glow and gold ambient light */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(19,43,82,0.70)_0%,_rgba(11,29,58,0.50)_50%,_rgba(7,18,38,1)_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 right-1/4 h-72 w-72 rounded-full bg-gold-500/10 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center rounded-full border border-gold-500/40 bg-gold-500/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-gold-500 sm:text-sm">
              Direct Communication
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Let&apos;s Grow Your Business
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              Have questions about your Facebook business page, organic audience growth, or upcoming social media advertising campaigns? Reach out through verified direct channels or submit your inquiry below.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Main 2-Column Section */}
      <section className="bg-surface-bg py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16 items-start">
            {/* Left Column — Direct Contact Cards (Render only non-empty channels) */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gold-text">
                  Direct Channels
                </p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-navy-900">
                  Connect Directly
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-text-muted">
                  Reach out through official channels managed directly by Md Arfan Uddin Sheikh.
                </p>
              </div>

              <div className="space-y-4">
                {/* Email Card */}
                {hasEmail ? (
                  <div className="flex items-start gap-4 rounded-xl border border-surface-border bg-surface-card p-5 shadow-sm transition-all duration-200 hover:border-gold-500/50 hover:shadow-md">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-navy-950 text-gold-500">
                      <Mail className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-text-muted">Official Email</p>
                      <a
                        href={`mailto:${settings.email}`}
                        onClick={() => trackEvent('contact_email_click', { location: 'contact_page_card' })}
                        className="mt-1 block break-all text-sm font-bold text-navy-900 transition-colors hover:text-gold-text sm:text-base"
                      >
                        {settings.email}
                      </a>
                      <p className="mt-1 text-[11px] text-text-muted">Response within 24 hours</p>
                    </div>
                  </div>
                ) : null}

                {/* Telegram Card */}
                {hasTelegram ? (
                  <div className="flex items-start gap-4 rounded-xl border border-surface-border bg-surface-card p-5 shadow-sm transition-all duration-200 hover:border-gold-500/50 hover:shadow-md">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-navy-950 text-gold-500">
                      <Send className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-text-muted">Direct Telegram</p>
                      <a
                        href={settings.telegramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackEvent('contact_telegram_click', { location: 'contact_page_card' })}
                        className="mt-1 block text-sm font-bold text-navy-900 transition-colors hover:text-gold-text sm:text-base"
                      >
                        {settings.telegramHandle}
                      </a>
                      <p className="mt-1 text-[11px] text-text-muted">Recommended for fast project queries</p>
                    </div>
                  </div>
                ) : null}

                {/* Facebook Page Card */}
                {hasFacebook ? (
                  <div className="flex items-start gap-4 rounded-xl border border-surface-border bg-surface-card p-5 shadow-sm transition-all duration-200 hover:border-gold-500/50 hover:shadow-md">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-navy-950 text-gold-500">
                      <Globe className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-text-muted">Official Facebook Page</p>
                      {hasFacebookLink ? (
                        <a
                          href={settings.facebookUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => trackEvent('contact_facebook_click', { location: 'contact_page_card' })}
                          className="mt-1 block text-sm font-bold text-navy-900 transition-colors hover:text-gold-text sm:text-base"
                        >
                          {settings.facebookPageName}
                        </a>
                      ) : (
                        <p className="mt-1 text-sm font-bold text-navy-900 sm:text-base">
                          {settings.facebookPageName}
                        </p>
                      )}
                      <p className="mt-1 text-[11px] text-text-muted">Brand community and updates</p>
                    </div>
                  </div>
                ) : null}

                {/* Optional Phone (Rendered ONLY if provided) */}
                {hasPhone ? (
                  <div className="flex items-start gap-4 rounded-xl border border-surface-border bg-surface-card p-5 shadow-sm">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-navy-950 text-gold-500">
                      <Phone className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-text-muted">Phone</p>
                      <a href={`tel:${settings.phone}`} className="mt-1 block text-sm font-bold text-navy-900">
                        {settings.phone}
                      </a>
                    </div>
                  </div>
                ) : null}

                {/* Optional WhatsApp (Rendered ONLY if provided) */}
                {hasWhatsApp ? (
                  <div className="flex items-start gap-4 rounded-xl border border-surface-border bg-surface-card p-5 shadow-sm">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-navy-950 text-gold-500">
                      <MessageSquare className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-text-muted">WhatsApp</p>
                      <a href={`https://wa.me/${settings.whatsapp}`} className="mt-1 block text-sm font-bold text-navy-900">
                        {settings.whatsapp}
                      </a>
                    </div>
                  </div>
                ) : null}

                {/* Optional Address (Rendered ONLY if provided) */}
                {hasAddress ? (
                  <div className="flex items-start gap-4 rounded-xl border border-surface-border bg-surface-card p-5 shadow-sm">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-navy-950 text-gold-500">
                      <MapPin className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-text-muted">Location</p>
                      <p className="mt-1 text-sm font-bold text-navy-900">{settings.address}</p>
                    </div>
                  </div>
                ) : null}

                {/* Optional Instagram (Rendered ONLY if provided) */}
                {hasInstagram ? (
                  <div className="flex items-start gap-4 rounded-xl border border-surface-border bg-surface-card p-5 shadow-sm">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-navy-950 text-gold-500">
                      <Instagram className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-text-muted">Instagram</p>
                      <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" className="mt-1 block text-sm font-bold text-navy-900">
                        Instagram Profile
                      </a>
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Security & Verification Assurance Card */}
              <div className="rounded-xl border border-gold-500/30 bg-gold-soft/50 p-5 text-xs text-text-primary">
                <div className="flex items-center gap-2 font-semibold text-navy-900">
                  <ShieldCheck className="h-4 w-4 text-gold-text" aria-hidden="true" />
                  <span>Direct Specialist Handling</span>
                </div>
                <p className="mt-2 leading-relaxed text-text-muted">
                  All messages are received and addressed directly by Md Arfan Uddin Sheikh. No third-party spam brokers or call centers.
                </p>
              </div>
            </div>

            {/* Right Column — Secure Lead Form */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-surface-border bg-surface-card p-6 sm:p-8 lg:p-10 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <h2 className="text-2xl font-bold tracking-tight text-navy-900">
                    Send a Project Inquiry
                  </h2>
                  {activeTopicContext ? (
                    <span className="inline-flex items-center rounded-md border border-gold-500/40 bg-gold-soft px-2.5 py-1 text-xs font-semibold text-gold-text">
                      {activeTopicContext}
                    </span>
                  ) : null}
                </div>

                <p className="mt-2 text-sm leading-relaxed text-text-muted">
                  Please provide your name, phone number, and a brief description of your goals.
                </p>

                {/* Success Confirmation Banner */}
                {statusSuccess ? (
                  <div
                    role="status"
                    className="mt-6 rounded-xl border border-emerald-500/40 bg-emerald-50/80 p-5 text-emerald-950 shadow-sm animate-fade-in"
                  >
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" aria-hidden="true" />
                      <div>
                        <h3 className="text-sm font-bold text-emerald-900">Inquiry Sent Successfully</h3>
                        <p className="mt-1 text-xs sm:text-sm leading-relaxed text-emerald-800">
                          {statusSuccess}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : null}

                {/* Error Fallback Banner */}
                {statusError ? (
                  <div
                    role="alert"
                    className="mt-6 rounded-xl border border-red-500/40 bg-red-50/80 p-5 text-red-950 shadow-sm animate-fade-in"
                  >
                    <h3 className="text-sm font-bold text-red-900">Unable to Complete Submission</h3>
                    <p className="mt-1 text-xs sm:text-sm leading-relaxed text-red-800">
                      {statusError}
                    </p>
                    <p className="mt-3 text-xs text-red-900 font-medium">
                      Direct contact options: Reach out via{' '}
                      <a
                        href={`mailto:${settings.email}`}
                        className="font-bold underline hover:text-red-950"
                      >
                        Email
                      </a>{' '}
                      or{' '}
                      <a
                        href={settings.telegramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-bold underline hover:text-red-950"
                      >
                        Telegram ({settings.telegramHandle})
                      </a>.
                    </p>
                  </div>
                ) : null}

                <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-6">
                  {/* Honeypot field (hidden off-screen for spam bots) */}
                  <div className="sr-only opacity-0 absolute -left-[9999px]" aria-hidden="true">
                    <label htmlFor="company_website">Do not fill this field</label>
                    <input
                      type="text"
                      name="company_website"
                      id="company_website"
                      tabIndex={-1}
                      autoComplete="off"
                      value={companyWebsite}
                      onChange={(e) => setCompanyWebsite(e.target.value)}
                    />
                  </div>

                  {/* Field 1: Full Name */}
                  <div>
                    <label htmlFor="contact_name" className="block text-sm font-semibold text-navy-900">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="contact_name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (fieldErrors.name) {
                          setFieldErrors((prev) => ({ ...prev, name: undefined }));
                        }
                      }}
                      placeholder="Md Arfan Uddin Sheikh"
                      aria-invalid={Boolean(fieldErrors.name)}
                      aria-describedby={fieldErrors.name ? 'name_error' : undefined}
                      className={`mt-1.5 block min-h-[44px] w-full rounded-lg border bg-surface-bg px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-muted transition-colors focus:outline-none ${
                        fieldErrors.name
                          ? 'border-red-500 focus:border-red-600 focus:ring-1 focus:ring-red-500'
                          : 'border-surface-border focus:border-navy-900 focus:ring-1 focus:ring-navy-900'
                      }`}
                    />
                    {fieldErrors.name ? (
                      <p id="name_error" className="mt-1 text-xs font-medium text-red-600">
                        {fieldErrors.name}
                      </p>
                    ) : null}
                  </div>

                  {/* Field 2: Phone Number + International Toggle */}
                  <div>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5">
                      <label htmlFor="contact_phone" className="block text-sm font-semibold text-navy-900">
                        Phone Number <span className="text-red-500">*</span>
                      </label>

                      {/* International Number Toggle */}
                      <label className="inline-flex items-center gap-2 cursor-pointer select-none text-xs font-medium text-text-muted hover:text-navy-900">
                        <input
                          type="checkbox"
                          checked={isInternational}
                          onChange={(e) => {
                            setIsInternational(e.target.checked);
                            if (fieldErrors.phone) {
                              setFieldErrors((prev) => ({ ...prev, phone: undefined }));
                            }
                          }}
                          className="h-4 w-4 rounded border-surface-border text-navy-900 focus:ring-gold-500"
                        />
                        <span>Using an international number?</span>
                      </label>
                    </div>

                    <input
                      id="contact_phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (fieldErrors.phone) {
                          setFieldErrors((prev) => ({ ...prev, phone: undefined }));
                        }
                      }}
                      placeholder={isInternational ? '+14155552671' : '017XXXXXXXX'}
                      aria-invalid={Boolean(fieldErrors.phone)}
                      aria-describedby="phone_helper phone_error"
                      className={`mt-1.5 block min-h-[44px] w-full rounded-lg border bg-surface-bg px-3.5 py-2.5 text-sm tabular-nums text-text-primary placeholder:text-text-muted transition-colors focus:outline-none ${
                        fieldErrors.phone
                          ? 'border-red-500 focus:border-red-600 focus:ring-1 focus:ring-red-500'
                          : 'border-surface-border focus:border-navy-900 focus:ring-1 focus:ring-navy-900'
                      }`}
                    />

                    {/* Helper text */}
                    <p id="phone_helper" className="mt-1 text-[11px] text-text-muted">
                      {isInternational
                        ? 'Format: +[country code][number] (e.g. +14155552671 or +447911123456)'
                        : 'Format: 017XXXXXXXX or +88017XXXXXXXX (Bangladesh mobile)'}
                    </p>

                    {fieldErrors.phone ? (
                      <p id="phone_error" className="mt-1 text-xs font-medium text-red-600">
                        {fieldErrors.phone}
                      </p>
                    ) : null}
                  </div>

                  {/* Field 3: Message */}
                  <div>
                    <div className="flex items-center justify-between">
                      <label htmlFor="contact_message" className="block text-sm font-semibold text-navy-900">
                        Project Goals & Message <span className="text-red-500">*</span>
                      </label>
                      <span className="text-[11px] tabular-nums text-text-muted">
                        {message.length} / 1500
                      </span>
                    </div>

                    <textarea
                      id="contact_message"
                      rows={5}
                      required
                      value={message}
                      maxLength={1500}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (fieldErrors.message) {
                          setFieldErrors((prev) => ({ ...prev, message: undefined }));
                        }
                      }}
                      placeholder="Describe your Facebook business page, current challenges, and marketing targets..."
                      aria-invalid={Boolean(fieldErrors.message)}
                      aria-describedby={fieldErrors.message ? 'message_error' : undefined}
                      className={`mt-1.5 block w-full rounded-lg border bg-surface-bg px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-muted transition-colors focus:outline-none ${
                        fieldErrors.message
                          ? 'border-red-500 focus:border-red-600 focus:ring-1 focus:ring-red-500'
                          : 'border-surface-border focus:border-navy-900 focus:ring-1 focus:ring-navy-900'
                      }`}
                    />
                    {fieldErrors.message ? (
                      <p id="message_error" className="mt-1 text-xs font-medium text-red-600">
                        {fieldErrors.message}
                      </p>
                    ) : null}
                  </div>

                  {/* Submit Button & Cooldown State */}
                  <div>
                    <button
                      type="submit"
                      disabled={isSubmitting || cooldownSeconds > 0}
                      className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-gold-500 px-6 py-3 text-sm font-semibold text-navy-950 shadow-md transition-all duration-150 hover:bg-gold-600 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin text-navy-950" aria-hidden="true" />
                          <span>Sending Inquiry...</span>
                        </>
                      ) : cooldownSeconds > 0 ? (
                        <span>Wait {cooldownSeconds}s before resubmitting</span>
                      ) : (
                        <span>Send Project Inquiry</span>
                      )}
                    </button>

                    {/* Short Privacy Note */}
                    <p className="mt-3 text-center text-xs text-text-muted">
                      Your details are used solely to respond to your inquiry. Zero spam, ever.
                    </p>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
