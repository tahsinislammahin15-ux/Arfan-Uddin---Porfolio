import { useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  ExternalLink,
  GraduationCap,
  Info,
  Layers,
  ZoomIn,
} from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { ImageLightbox, type LightboxImage } from '../components/ImageLightbox';
import { SeoHead } from '../components/SeoHead';
import { trackEvent } from '../lib/analytics';
import { isPlaceholderValue, type CertificateItem } from '../types/cms';

type FilterType = 'all' | 'completed' | 'ongoing';

export function CertificatesPage() {
  const {
    data: { certificates },
  } = useSiteData();

  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxImages, setLightboxImages] = useState<LightboxImage[]>([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Accessible notice toast when clicking a placeholder card
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

  // Compute live counts
  const totalCount = certificates.length;
  const completedCount = certificates.filter((c) => c.status === 'completed').length;
  const ongoingCount = certificates.filter((c) => c.status === 'in-progress').length;

  // Filter items
  const filteredCertificates = certificates.filter((cert) => {
    if (activeFilter === 'completed') return cert.status === 'completed';
    if (activeFilter === 'ongoing') return cert.status === 'in-progress';
    return true;
  });

  const handleCertificateClick = (cert: CertificateItem) => {
    const isPlaceholder = isPlaceholderValue(cert.credentialImageUrl);

    if (isPlaceholder) {
      setNoticeMessage(
        `Scanned certificate for "${cert.title}" (${cert.issuer}) is pending upload via the Admin Panel.`
      );
      setTimeout(() => {
        setNoticeMessage(null);
      }, 4000);
      return;
    }

    // Open in Lightbox
    setLightboxImages([
      {
        src: cert.credentialImageUrl,
        alt: `${cert.title} — ${cert.issuer}`,
        caption: `${cert.title} — Issued by ${cert.issuer} (${cert.issueDate})`,
      },
    ]);
    setCurrentImageIndex(0);
    setLightboxOpen(true);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>, cert: CertificateItem) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleCertificateClick(cert);
    }
  };

  return (
    <div className="w-full">
      <SeoHead
        title="Certificates & Training | Md Arfan Uddin Sheikh | MOS IT BD"
        description="Official training credentials and qualifications of Md Arfan Uddin Sheikh, including Facebook Marketing Course at MOS IT BD (25 May 2026) and ongoing Ad Expert training."
        canonicalPath="/certificates"
      />

      {/* 1. PAGE HEADER (Dark Navy #071226) */}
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
              Verified Qualifications
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Certificates & Training
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              Structured marketing education from MOS IT BD paired with continuous paid social media advertising training, supporting client campaigns with up-to-date methodologies.
            </p>
          </div>
        </div>
      </section>

      {/* Floating Notice Toast for Scanned Certificate Pending */}
      {noticeMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-40 max-w-md rounded-xl border border-gold-500/50 bg-navy-950 p-4 text-white shadow-2xl backdrop-blur-md"
        >
          <div className="flex items-start gap-3">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-gold-500" aria-hidden="true" />
            <div className="flex-1 text-xs sm:text-sm leading-relaxed text-slate-200">
              {noticeMessage}
            </div>
            <button
              type="button"
              onClick={() => setNoticeMessage(null)}
              className="text-xs text-slate-400 hover:text-white"
              aria-label="Dismiss notice"
            >
              ✕
            </button>
          </div>
        </div>
      ) : null}

      {/* 2. CATEGORY FILTER TABS & GALLERY GRID */}
      <section className="bg-surface-bg py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* Category Filter Tabs */}
          <div
            role="toolbar"
            aria-label="Filter certificates by completion status"
            className="flex flex-wrap items-center gap-2.5 pb-2"
          >
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              aria-pressed={activeFilter === 'all'}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold tracking-wide transition-all duration-150 sm:text-sm ${
                activeFilter === 'all'
                  ? 'bg-navy-950 text-white shadow-md ring-2 ring-gold-500/50'
                  : 'border border-surface-border bg-surface-card text-text-primary hover:border-slate-400 hover:bg-surface-muted'
              }`}
            >
              <span>All ({totalCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveFilter('completed')}
              aria-pressed={activeFilter === 'completed'}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold tracking-wide transition-all duration-150 sm:text-sm ${
                activeFilter === 'completed'
                  ? 'bg-navy-950 text-white shadow-md ring-2 ring-gold-500/50'
                  : 'border border-surface-border bg-surface-card text-text-primary hover:border-slate-400 hover:bg-surface-muted'
              }`}
            >
              <span>Completed ({completedCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveFilter('ongoing')}
              aria-pressed={activeFilter === 'ongoing'}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold tracking-wide transition-all duration-150 sm:text-sm ${
                activeFilter === 'ongoing'
                  ? 'bg-navy-950 text-white shadow-md ring-2 ring-gold-500/50'
                  : 'border border-surface-border bg-surface-card text-text-primary hover:border-slate-400 hover:bg-surface-muted'
              }`}
            >
              <span>Ongoing ({ongoingCount})</span>
            </button>
          </div>

          {/* 3. CERTIFICATE GALLERY GRID */}
          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-2">
            {filteredCertificates.map((cert) => {
              const isPlaceholder = isPlaceholderValue(cert.credentialImageUrl);
              const isCompleted = cert.status === 'completed';

              return (
                <article
                  key={cert.id}
                  tabIndex={0}
                  role="button"
                  onKeyDown={(e) => handleKeyDown(e, cert)}
                  onClick={() => handleCertificateClick(cert)}
                  aria-label={`${cert.title} — ${cert.issuer}. ${isPlaceholder ? 'Click for upload status.' : 'Click to expand credential.'}`}
                  className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-surface-border bg-surface-card p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-gold-500 sm:p-7 cursor-pointer"
                >
                  <div>
                    {/* Status Badge & Meta Header */}
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                          isCompleted
                            ? 'border border-gold-500/40 bg-gold-soft text-gold-text'
                            : 'border border-navy-800 bg-surface-muted text-navy-900'
                        }`}
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-gold-text" aria-hidden="true" />
                        ) : (
                          <Clock className="h-3.5 w-3.5 text-navy-900" aria-hidden="true" />
                        )}
                        <span>{isCompleted ? 'Completed' : 'Ongoing'}</span>
                      </span>

                      <span className="text-xs font-medium text-text-muted tabular-nums">
                        {cert.issueDate}
                      </span>
                    </div>

                    {/* Preview Box / Crisp Branded Navy/Gold Placeholder Frame */}
                    <div className="mt-5 overflow-hidden rounded-xl border border-surface-border bg-surface-muted">
                      {!isPlaceholder && cert.credentialImageUrl ? (
                        <div className="relative aspect-[16/10] overflow-hidden">
                          <img
                            src={cert.credentialImageUrl}
                            alt={`${cert.title} - ${cert.issuer}`}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 flex items-center justify-center bg-navy-950/40 opacity-0 transition-opacity group-hover:opacity-100">
                            <span className="inline-flex items-center gap-1.5 rounded-md bg-white/95 px-3 py-1.5 text-xs font-semibold text-navy-900 shadow">
                              <ZoomIn className="h-4 w-4" aria-hidden="true" />
                              <span>View Certificate</span>
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="relative flex aspect-[16/10] flex-col justify-between overflow-hidden bg-navy-950 p-6 text-white shadow-inner">
                          {/* Radial gold/navy backdrop gradient */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(201,162,39,0.22),transparent_70%)]"
                          />

                          {/* Top Tag */}
                          <div className="relative flex items-center justify-between text-xs font-semibold text-gold-500">
                            <span>{cert.issuer}</span>
                            <span className="rounded border border-gold-500/40 bg-gold-500/10 px-2.5 py-0.5 text-[11px] uppercase tracking-wider text-gold-500">
                              Certificate Image Coming Soon
                            </span>
                          </div>

                          {/* Center Graphic */}
                          <div className="relative my-auto flex flex-col items-center text-center pt-2">
                            <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-gold-500/40 bg-navy-900 text-gold-500 shadow-md">
                              {isCompleted ? (
                                <Award className="h-7 w-7" aria-hidden="true" />
                              ) : (
                                <GraduationCap className="h-7 w-7" aria-hidden="true" />
                              )}
                            </div>
                            <p className="mt-3 text-base font-bold text-white sm:text-lg">
                              {cert.title}
                            </p>
                            <p className="mt-1 text-xs text-slate-300">
                              {cert.issuer} · {cert.issueDate}
                            </p>
                          </div>

                          {/* Bottom Footer in Frame */}
                          <div className="relative flex items-center justify-between border-t border-navy-800 pt-2.5 text-[11px] text-slate-400">
                            <span>Scanned Credential</span>
                            <span className="text-gold-500">Click to view status</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Content Details */}
                    <div className="mt-6">
                      <h2 className="text-xl font-bold text-navy-900 transition-colors group-hover:text-gold-text">
                        {cert.title}
                      </h2>
                      <p className="mt-1 text-xs font-semibold text-gold-text">
                        Issued by: {cert.issuer}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-text-muted">
                        {cert.description}
                      </p>
                    </div>
                  </div>

                  {/* Card Bottom Affordance */}
                  <div className="mt-6 border-t border-surface-border pt-4 text-xs font-semibold text-navy-900 group-hover:text-gold-text flex items-center gap-1.5">
                    {!isPlaceholder ? (
                      <>
                        <span>Click to view scanned document</span>
                        <ExternalLink className="h-3.5 w-3.5 text-gold-text" aria-hidden="true" />
                      </>
                    ) : (
                      <>
                        <span>Scanned copy pending upload</span>
                        <Info className="h-3.5 w-3.5 text-gold-text" aria-hidden="true" />
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Verification Callout Box */}
          <div className="mt-16 rounded-2xl border border-surface-border bg-surface-card p-8 sm:p-10 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold-text">
                <Layers className="h-4 w-4 text-gold-text" aria-hidden="true" />
                <span>Verified Training Standards</span>
              </div>
              <h2 className="mt-2 text-xl font-bold text-navy-900 sm:text-2xl">
                Trained in Practical Facebook Marketing
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-text-muted">
                Completed the Facebook Marketing Course at MOS IT BD on 25 May 2026, paired with ongoing advanced Ad Expert training for continuous paid advertising mastery.
              </p>
            </div>

            <Link
              to="/about"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center whitespace-nowrap rounded-md border border-navy-900 bg-transparent px-6 py-2.5 text-sm font-semibold text-navy-900 transition-colors hover:bg-navy-900 hover:text-white"
            >
              Learn More About Md Arfan
            </Link>
          </div>
        </div>
      </section>

      {/* 4. BOTTOM CTA STRIP (Hire Me & View My Work) */}
      <section className="bg-surface-bg py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-2xl border border-gold-500/40 bg-navy-900 px-6 py-12 text-white shadow-xl sm:px-12 sm:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-gold-500/10 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-navy-800/60 blur-3xl"
            />

            <div className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-8">
                <span className="inline-flex items-center rounded-full border border-gold-500/40 bg-gold-500/10 px-3 py-0.5 text-xs font-semibold text-gold-500">
                  Ready to Grow Your Business?
                </span>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
                  Work with a Certified Facebook Marketing Specialist
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                  Put structured training, verified organic growth techniques, and targeted ad campaign management to work for your business page.
                </p>
              </div>

              <div className="flex flex-col gap-3.5 sm:flex-row lg:col-span-4 lg:flex-col lg:items-end">
                <Link
                  to="/contact"
                  onClick={() => trackEvent('cta_hire_me_click', { location: 'certificates_bottom_banner' })}
                  className="inline-flex min-h-[44px] w-full items-center justify-center whitespace-nowrap rounded-md bg-gold-500 px-6 py-3 text-sm font-semibold text-navy-950 shadow-md transition-colors hover:bg-gold-600 sm:w-auto lg:w-full"
                >
                  Hire Me
                </Link>

                <Link
                  to="/portfolio"
                  onClick={() => trackEvent('cta_view_work_click', { location: 'certificates_bottom_banner' })}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-md border border-slate-600 bg-navy-800 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-gold-500 hover:text-gold-500 sm:w-auto lg:w-full"
                >
                  <span>View My Work</span>
                  <ArrowRight className="h-4 w-4 text-gold-500" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Shared Lightbox Modal */}
      <ImageLightbox
        isOpen={lightboxOpen}
        images={lightboxImages}
        currentIndex={currentImageIndex}
        onClose={() => setLightboxOpen(false)}
        onIndexChange={setCurrentImageIndex}
      />
    </div>
  );
}
