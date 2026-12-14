import { Link } from 'react-router-dom';
import { Mail, Send, Globe } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { trackEvent } from '../../lib/analytics';
import { isPlaceholderValue } from '../../types/cms';

const QUICK_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/certificates', label: 'Certificates' },
  { to: '/contact', label: 'Contact' },
] as const;

export function Footer() {
  const {
    data: { settings },
  } = useSiteData();

  const hasFacebookUrl = !isPlaceholderValue(settings.facebookUrl);

  return (
    <footer className="border-t border-navy-800 bg-navy-950 text-slate-200">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8">
          {/* Brand Summary */}
          <div className="md:col-span-5">
            <Link
              to="/"
              className="inline-block text-xl font-bold tracking-tight text-white"
            >
              Arfan Digital <span className="text-gold-500">Zone</span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-300">
              {settings.tagline}
            </p>
            <p className="mt-4 text-xs font-medium text-slate-400">
              {settings.ownerName} · {settings.roleTitle}
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3">
            <h2 className="text-sm font-semibold tracking-wide text-white">
              Quick Links
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {QUICK_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="inline-block py-0.5 text-slate-300 transition-colors duration-150 hover:text-gold-500"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Contact Channels */}
          <div className="md:col-span-4">
            <h2 className="text-sm font-semibold tracking-wide text-white">
              Direct Contact
            </h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a
                  href={`mailto:${settings.email}`}
                  onClick={() => trackEvent('contact_email_click', { location: 'footer' })}
                  className="inline-flex items-center gap-2.5 break-all text-slate-300 transition-colors duration-150 hover:text-gold-500"
                >
                  <Mail className="h-4 w-4 shrink-0 text-gold-500" aria-hidden="true" />
                  <span>{settings.email}</span>
                </a>
              </li>

              <li>
                <a
                  href={settings.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('contact_telegram_click', { location: 'footer' })}
                  className="inline-flex items-center gap-2.5 text-slate-300 transition-colors duration-150 hover:text-gold-500"
                >
                  <Send className="h-4 w-4 shrink-0 text-gold-500" aria-hidden="true" />
                  <span>Telegram: {settings.telegramHandle}</span>
                </a>
              </li>

              <li>
                {hasFacebookUrl ? (
                  <a
                    href={settings.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackEvent('contact_facebook_click', { location: 'footer' })}
                    className="inline-flex items-center gap-2.5 text-slate-300 transition-colors duration-150 hover:text-gold-500"
                  >
                    <Globe className="h-4 w-4 shrink-0 text-gold-500" aria-hidden="true" />
                    <span>Facebook: {settings.facebookPageName}</span>
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-2.5 text-slate-300">
                    <Globe className="h-4 w-4 shrink-0 text-gold-500" aria-hidden="true" />
                    <span>Facebook: {settings.facebookPageName}</span>
                  </span>
                )}
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-10 flex flex-col gap-3 border-t border-navy-800 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>{settings.copyrightText}</p>
          <Link
            to="/admin"
            className="inline-flex min-h-[44px] items-center text-slate-400 transition-colors duration-150 hover:text-gold-500"
          >
            Admin Portal
          </Link>
        </div>
      </div>
    </footer>
  );
}
