import { Link } from 'react-router-dom';
import { ArrowRight, Check, LayoutTemplate, Send, Target, TrendingUp } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { PortraitFrame } from '../components/ui/PortraitFrame';
import { MediaFrame } from '../components/ui/MediaFrame';
import { SeoHead, buildPersonJsonLd, buildProfessionalServiceJsonLd } from '../components/SeoHead';
import { trackEvent } from '../lib/analytics';
import type { ServiceItem } from '../types/cms';

export function HomePage() {
  const {
    data: { settings, about, services, projects },
  } = useSiteData();

  // Filter valid growth stats from settings.stats, omitting any empty entries
  const validStats = (
    settings.stats && settings.stats.length > 0
      ? settings.stats
      : [
          {
            label: 'Personal Facebook Profile',
            value: '6.3K → 10K Followers',
            context: 'Organic growth milestone',
          },
          {
            label: 'Asbab Shop Business Page',
            value: '146 → 6.9K Followers',
            context: 'Verified page scaling',
          },
          {
            label: 'Social Media Ads Campaigns',
            value: '3+ Projects',
            context: 'Targeted campaign management',
          },
        ]
  ).filter((stat) => stat && stat.value?.trim() && stat.label?.trim());

  // Top 3 active services
  const topServices = services.slice(0, 3);

  // 4 Featured Projects from SiteDataContext
  const featuredProjects = projects.filter((project) => project.featured);
  const displayProjects =
    featuredProjects.length >= 4 ? featuredProjects.slice(0, 4) : projects.slice(0, 4);

  // Service icon helper
  const getServiceIcon = (index: number, category: ServiceItem['category']) => {
    if (category === 'organic-growth' || index === 0) {
      return <TrendingUp className="h-6 w-6 text-gold-500" aria-hidden="true" />;
    }
    if (category === 'page-setup' || index === 1) {
      return <LayoutTemplate className="h-6 w-6 text-gold-500" aria-hidden="true" />;
    }
    return <Target className="h-6 w-6 text-gold-500" aria-hidden="true" />;
  };

  const shortAboutText =
    settings.about_short ||
    settings.aboutShort ||
    about.summary ||
    'I am Md Arfan Uddin Sheikh, Facebook Marketing & Social Media Ads Specialist and founder of Arfan Digital Zone. I help businesses build professional page foundations, grow engaged organic audiences, and manage targeted advertising campaigns that turn attention into inquiries.';

  return (
    <div className="w-full">
      <SeoHead
        title={`${settings.ownerName} | Facebook Marketing & Social Media Ads Expert`}
        description={`${settings.tagline}. Official portfolio of ${settings.ownerName} (${settings.brandName}) specializing in Facebook page setup, organic follower growth, and Meta ads.`}
        canonicalPath="/"
        structuredData={[buildPersonJsonLd(settings), buildProfessionalServiceJsonLd(settings)]}
      />

      {/* 1. HERO SECTION (Dark Navy #071226 with subtle radial navy glow) */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        {/* Subtle radial navy glow and gold ambient light */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(19,43,82,0.70)_0%,_rgba(11,29,58,0.50)_50%,_rgba(7,18,38,1)_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-1/4 h-80 w-80 rounded-full bg-gold-500/10 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Left Column: Value Proposition & CTAs */}
            <div className="lg:col-span-7">
              {/* Eyebrow Pill */}
              <div className="inline-flex items-center rounded-full border border-gold-500/40 bg-gold-500/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-gold-500 sm:text-sm">
                Facebook Marketing & Social Media Ads Expert
              </div>

              {/* H1 Headline */}
              <h1 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                {settings.ownerName}
              </h1>

              {/* Tagline */}
              <p className="mt-3 text-lg font-medium leading-snug text-gold-500 sm:text-xl lg:text-2xl">
                {settings.tagline}
              </p>

              {/* Concise Value Proposition */}
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                {settings.heroSummary}
              </p>

              {/* Dual Action CTAs */}
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/contact"
                  onClick={() => trackEvent('cta_hire_me_click', { location: 'home_hero' })}
                  className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-md bg-gold-500 px-6 py-3 text-sm font-semibold text-navy-950 shadow-md transition-colors duration-150 hover:bg-gold-600"
                >
                  Hire Me
                </Link>

                <Link
                  to="/portfolio"
                  onClick={() => trackEvent('cta_view_work_click', { location: 'home_hero' })}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-md border border-gold-500/60 bg-transparent px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:border-gold-500 hover:bg-gold-500/10"
                >
                  <span>View My Work</span>
                  <ArrowRight className="h-4 w-4 text-gold-500" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Right Column: Framed Vertical Portrait Card */}
            <div className="flex justify-center lg:col-span-5 lg:justify-end">
              <PortraitFrame
                src={settings.heroPhotoUrl || '/images/arfan-hero.jpg'}
                alt="Md Arfan Uddin Sheikh in tailored navy suit - Facebook Marketing & Social Media Ads Expert"
                name={settings.ownerName}
                roleTitle={settings.roleTitle}
                floatingBadge={settings.brandName || 'Arfan Digital Zone'}
                aspectClassName="aspect-[4/5]"
                fetchPriority="high"
                loading="eager"
                className="w-full max-w-sm sm:max-w-md lg:max-w-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. VERIFIED GROWTH STATS STRIP */}
      {validStats.length > 0 ? (
        <section
          aria-label="Verified growth results"
          className="border-y border-surface-border bg-surface-card"
        >
          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
            <div
              className={`grid grid-cols-1 divide-y divide-surface-border sm:divide-y-0 sm:divide-x ${
                validStats.length === 1
                  ? 'sm:grid-cols-1'
                  : validStats.length === 2
                  ? 'sm:grid-cols-2'
                  : 'sm:grid-cols-3'
              }`}
            >
              {validStats.map((stat, idx) => (
                <div
                  key={stat.id || `${stat.label}-${idx}`}
                  className="py-5 sm:px-6 sm:py-2 first:sm:pl-0 last:sm:pr-0 text-center sm:text-left"
                >
                  <p className="text-2xl font-bold tracking-tight tabular-nums text-navy-900 sm:text-3xl">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-text-primary">
                    {stat.label}
                  </p>
                  {stat.context ? (
                    <p className="mt-0.5 text-xs text-text-muted">{stat.context}</p>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 3. SHORT ABOUT SECTION (Light #FFFFFF) */}
      <section className="bg-surface-card py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
            {/* Left side: Formal black suit portrait on grey background */}
            <div className="flex justify-center lg:col-span-5">
              <PortraitFrame
                src={settings.aboutPhotoUrl || '/images/arfan-about.jpg'}
                alt="Md Arfan Uddin Sheikh formal portrait on clean grey background"
                name={settings.ownerName}
                roleTitle={settings.roleTitle}
                aspectClassName="aspect-[4/5]"
                loading="lazy"
                fetchPriority="low"
                className="w-full max-w-sm sm:max-w-md lg:max-w-none"
              />
            </div>

            {/* Right side: Bio & About Link */}
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-gold-text">
                About The Specialist
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl lg:text-4xl">
                Meet Md Arfan Uddin Sheikh
              </h2>
              <p className="mt-4 text-base leading-relaxed text-text-primary">
                {shortAboutText}
              </p>

              <div className="mt-6 space-y-2.5">
                <div className="flex items-start gap-2.5 text-sm text-text-primary">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-gold-text"
                    aria-hidden="true"
                  />
                  <span>
                    Course completed: <strong>Facebook Marketing Course at MOS IT BD</strong> (25 May 2026).
                  </span>
                </div>
                <div className="flex items-start gap-2.5 text-sm text-text-primary">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-gold-text"
                    aria-hidden="true"
                  />
                  <span>
                    Advancing campaign execution through ongoing <strong>Ad Expert training</strong>.
                  </span>
                </div>
              </div>

              <div className="mt-8">
                <Link
                  to="/about"
                  className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-navy-900 transition-colors hover:text-gold-text"
                >
                  <span>Read My Full Story</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. CORE SERVICES PREVIEW (Muted Light #F8FAFC) */}
      <section className="bg-surface-bg py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-gold-text">
                Core Capabilities
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
                Strategic Facebook Marketing & Advertising
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-text-muted sm:text-base">
                Focused marketing solutions structured around clear business outcomes, audience relevance, and disciplined budget management.
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex min-h-[44px] items-center gap-1.5 self-start text-sm font-semibold text-navy-900 transition-colors hover:text-gold-text sm:self-auto"
            >
              <span>Explore All Services</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {topServices.map((service, index) => (
              <article
                key={service.id}
                className="flex flex-col rounded-xl border border-surface-border bg-surface-card p-6 shadow-sm transition-all duration-200 hover:shadow-md"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-navy-950 shadow-inner">
                  {getServiceIcon(index, service.category)}
                </div>

                <h3 className="mt-5 text-lg font-bold text-navy-900">
                  {service.title}
                </h3>

                <p className="mt-3 flex-1 text-sm leading-relaxed text-text-muted">
                  {service.shortDescription}
                </p>

                <div className="mt-6 border-t border-surface-border pt-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-gold-text">
                    Includes
                  </p>
                  <ul className="mt-2.5 space-y-1.5">
                    {service.deliverables.slice(0, 3).map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 text-xs text-text-primary"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-gold-500 shrink-0" />
                        <span className="truncate">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-10 text-center sm:hidden">
            <Link
              to="/services"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-gold-text"
            >
              <span>Explore All Services</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. FEATURED PORTFOLIO SECTION (Light #FFFFFF) */}
      <section className="bg-surface-card py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-gold-text">
                Verified Work
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
                Featured Portfolio Case Studies
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-text-muted sm:text-base">
                Real Facebook follower growth milestones, business page setups, and targeted advertising campaign records.
              </p>
            </div>
            <Link
              to="/portfolio"
              className="hidden min-h-[44px] items-center gap-1.5 text-sm font-semibold text-navy-900 transition-colors hover:text-gold-text sm:inline-flex"
            >
              <span>View My Work</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {displayProjects.map((project) => {
              const primaryMetric = project.metrics[0];
              const metricDisplay = primaryMetric
                ? primaryMetric.beforeValue
                  ? `${primaryMetric.beforeValue} → ${primaryMetric.afterValue}`
                  : primaryMetric.afterValue
                : project.categoryLabel;

              return (
                <article
                  key={project.id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-surface-border bg-surface-card shadow-sm transition-all duration-200 hover:shadow-md"
                >
                  <div className="p-3 pb-0">
                    <MediaFrame
                      src={project.coverImageUrl}
                      alt={project.title}
                      label={project.title}
                      sublabel={metricDisplay}
                      aspectClassName="aspect-[16/10]"
                      loading="lazy"
                    />
                  </div>

                  <div className="flex flex-1 flex-col p-4 sm:p-5">
                    {/* Category pill & Metric highlight pill */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center rounded-full border border-surface-border bg-surface-muted px-2.5 py-0.5 text-xs font-medium text-navy-900">
                        {project.categoryLabel}
                      </span>
                      {primaryMetric ? (
                        <span className="inline-flex items-center rounded-full border border-gold-500/30 bg-gold-soft px-2.5 py-0.5 text-xs font-semibold tabular-nums text-gold-text">
                          {metricDisplay}
                        </span>
                      ) : null}
                    </div>

                    <h3 className="mt-3 text-base font-bold text-navy-900 transition-colors group-hover:text-gold-text">
                      <Link to={`/portfolio/${project.slug}`}>
                        {project.title}
                      </Link>
                    </h3>

                    <p className="mt-2 line-clamp-3 flex-1 text-xs leading-relaxed text-text-muted sm:text-sm">
                      {project.summary}
                    </p>

                    <div className="mt-4 border-t border-surface-border pt-3">
                      <Link
                        to={`/portfolio/${project.slug}`}
                        className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-navy-900 transition-colors hover:text-gold-text sm:text-sm"
                      >
                        <span>View Case Study</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Bottom Secondary CTA */}
          <div className="mt-12 text-center">
            <Link
              to="/portfolio"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-navy-900 bg-transparent px-7 py-3 text-sm font-semibold text-navy-900 transition-colors hover:bg-navy-900 hover:text-white"
            >
              <span>View My Work</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. BOTTOM CONVERSION CTA BAND (Dark Navy #0B1D3A with gold accent border) */}
      <section className="bg-surface-bg py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-2xl border border-gold-500/40 bg-navy-900 px-6 py-12 text-white shadow-xl sm:px-12 sm:py-16">
            {/* Subtle background gradient accents */}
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
                  Ready to Start?
                </span>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
                  Ready to Grow Your Business Through Facebook Marketing?
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                  Whether you need a complete Facebook business page setup, structured organic follower growth, or targeted paid advertising campaigns, connect directly to discuss your goals.
                </p>
              </div>

              <div className="flex flex-col gap-3.5 sm:flex-row lg:col-span-4 lg:flex-col lg:items-end">
                <Link
                  to="/contact"
                  onClick={() => trackEvent('cta_hire_me_click', { location: 'home_bottom_banner' })}
                  className="inline-flex min-h-[44px] w-full items-center justify-center whitespace-nowrap rounded-md bg-gold-500 px-6 py-3 text-sm font-semibold text-navy-950 shadow-md transition-colors hover:bg-gold-600 sm:w-auto lg:w-full"
                >
                  Hire Me
                </Link>

                <a
                  href={settings.telegramUrl || 'https://t.me/dm_arfan_official'}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('contact_telegram_click', { location: 'home_bottom_banner' })}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-md border border-slate-600 bg-navy-800 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-gold-500 hover:text-gold-500 sm:w-auto lg:w-full"
                >
                  <Send className="h-4 w-4 text-gold-500" aria-hidden="true" />
                  <span>Telegram {settings.telegramHandle || '@dm_arfan_official'}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
