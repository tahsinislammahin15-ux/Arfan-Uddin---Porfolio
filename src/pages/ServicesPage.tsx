import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Compass,
  FileSearch,
  LayoutTemplate,
  LineChart,
  Send,
  SlidersHorizontal,
  Target,
  TrendingUp,
  Workflow,
} from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { SeoHead, buildProfessionalServiceJsonLd } from '../components/SeoHead';
import { trackEvent } from '../lib/analytics';
import type { ServiceItem } from '../types/cms';

export function ServicesPage() {
  const {
    data: { services, settings },
  } = useSiteData();

  // Active services from SiteDataContext
  const activeServices = services.filter((service) => service.isActive !== false);

  // Dynamic icon helper based on category or slug
  const getServiceIcon = (service: ServiceItem, index: number) => {
    if (service.category === 'page-setup' || service.slug.includes('setup')) {
      return <LayoutTemplate className="h-6 w-6 text-gold-500" aria-hidden="true" />;
    }
    if (service.category === 'organic-growth' || service.slug.includes('growth')) {
      return <TrendingUp className="h-6 w-6 text-gold-500" aria-hidden="true" />;
    }
    if (service.category === 'ads-campaign' || service.slug.includes('ads')) {
      return <Target className="h-6 w-6 text-gold-500" aria-hidden="true" />;
    }
    if (service.category === 'consultation' || service.slug.includes('consultation')) {
      return <Compass className="h-6 w-6 text-gold-500" aria-hidden="true" />;
    }
    // Fallback cycle
    const icons = [LayoutTemplate, TrendingUp, Target, Compass];
    const IconComponent = icons[index % icons.length];
    return <IconComponent className="h-6 w-6 text-gold-500" aria-hidden="true" />;
  };

  // 4-step workflow process
  const processSteps = [
    {
      step: '01',
      title: 'Discovery & Audit',
      description:
        'Deep dive into your current Facebook business page, historical engagement, competitor landscape, and target customer profiles to identify high-leverage growth opportunities.',
      icon: FileSearch,
    },
    {
      step: '02',
      title: 'Custom Strategy',
      description:
        'Formulating a tailored execution roadmap—outlining page positioning, organic content distribution rhythms, and targeted paid campaign architectures with clear milestones.',
      icon: SlidersHorizontal,
    },
    {
      step: '03',
      title: 'Execution & Optimization',
      description:
        'Hands-on implementation of page enhancements, creative formatting, audience targeting, and proactive ad set management with disciplined budget control.',
      icon: Workflow,
    },
    {
      step: '04',
      title: 'Transparent Reporting',
      description:
        'Clear, jargon-free performance updates and milestone metrics tracking your audience growth, delivery costs, and customer inquiry volume.',
      icon: LineChart,
    },
  ];

  return (
    <div className="w-full">
      <SeoHead
        title={`Facebook Marketing & Advertising Services | Arfan Digital Zone`}
        description={`Comprehensive Facebook page setup, organic follower growth strategies, and ROI-driven social media ads management. Tailored solutions for small businesses & brands.`}
        canonicalPath="/services"
        structuredData={buildProfessionalServiceJsonLd(settings)}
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
              Tailored Marketing Solutions
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Digital Marketing Services
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              Tailored Facebook marketing, professional page setups, and social media advertising strategies built around your specific business goals. Every project receives a customized scope and quote based on your current audience, industry, and targets.
            </p>
          </div>
        </div>
      </section>

      {/* 2. SERVICES GRID (Mobile-First: 1 col at 360px, 2 cols on md+) */}
      <section className="bg-surface-bg py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-text">
              What I Deliver
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
              Strategic Services Built for Measurable Impact
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-text-muted sm:text-base">
              No generic packages or one-size-fits-all bundles. Every service is structured around transparent execution and verified business outcomes.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
            {activeServices.map((service, index) => (
              <article
                key={service.id}
                className="flex flex-col justify-between rounded-2xl border border-surface-border bg-surface-card p-6 shadow-sm transition-all duration-200 hover:shadow-md sm:p-8"
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy-950 shadow-inner">
                      {getServiceIcon(service, index)}
                    </div>
                    <span className="text-xs font-semibold tabular-nums text-text-muted">
                      Service {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>

                  <h3 className="mt-5 text-xl font-bold text-navy-900 sm:text-2xl">
                    {service.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-text-muted sm:text-base">
                    {service.shortDescription}
                  </p>

                  <div className="mt-6 border-t border-surface-border pt-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-gold-text">
                      Key Deliverables
                    </p>
                    <ul className="mt-3 space-y-2.5">
                      {service.deliverables.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-xs text-text-primary sm:text-sm"
                        >
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-gold-text"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Gold CTA button navigating to /contact?service=<service.slug> */}
                <div className="mt-8 border-t border-surface-border pt-6">
                  <Link
                    to={`/contact?service=${encodeURIComponent(service.slug)}`}
                    onClick={() =>
                      trackEvent('cta_hire_me_click', {
                        location: 'services_grid_card',
                        service_slug: service.slug,
                        service_title: service.title,
                      })
                    }
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-gold-500 px-5 py-3 text-sm font-semibold text-navy-950 shadow-sm transition-colors hover:bg-gold-600"
                  >
                    <span>Hire Me for This Service</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. HOW I WORK SECTION (4-Step Process) */}
      <section className="border-t border-surface-border bg-surface-card py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-text">
              The Workflow
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
              How I Work: A Disciplined 4-Step Process
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-text-muted sm:text-base">
              A structured roadmap designed to eliminate guesswork, maintain accountability, and deliver consistent marketing momentum.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {processSteps.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.step}
                  className="relative flex flex-col justify-between rounded-xl border border-surface-border bg-surface-bg p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-2xl font-bold tabular-nums text-gold-text">
                        {step.step}
                      </span>
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-950 text-gold-500">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                    </div>

                    <h3 className="mt-4 text-lg font-bold text-navy-900">
                      {step.title}
                    </h3>

                    <p className="mt-2.5 text-xs leading-relaxed text-text-muted sm:text-sm">
                      {step.description}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-surface-border pt-3">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-navy-900">
                      Phase {step.step}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. BOTTOM CTA BAND (Dark Navy #0B1D3A with gold accent border) */}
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
                  Custom Strategy & Execution
                </span>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
                  Ready to Discuss Your Facebook Growth Goals?
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                  Every business has unique requirements. Reach out directly to share your Facebook page, discuss your goals, and receive a tailored action plan with clear deliverables.
                </p>
              </div>

              <div className="flex flex-col gap-3.5 sm:flex-row lg:col-span-4 lg:flex-col lg:items-end">
                <Link
                  to="/contact"
                  onClick={() => trackEvent('cta_hire_me_click', { location: 'services_bottom_banner' })}
                  className="inline-flex min-h-[44px] w-full items-center justify-center whitespace-nowrap rounded-md bg-gold-500 px-6 py-3 text-sm font-semibold text-navy-950 shadow-md transition-colors hover:bg-gold-600 sm:w-auto lg:w-full"
                >
                  Hire Me
                </Link>

                <Link
                  to="/portfolio"
                  onClick={() => trackEvent('cta_view_work_click', { location: 'services_bottom_banner' })}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-md border border-slate-600 bg-navy-800 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-gold-500 hover:text-gold-500 sm:w-auto lg:w-full"
                >
                  <span>View My Work</span>
                  <ArrowRight className="h-4 w-4 text-gold-500" aria-hidden="true" />
                </Link>

                {settings.telegramUrl ? (
                  <a
                    href={settings.telegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackEvent('contact_telegram_click', { location: 'services_bottom_banner' })}
                    className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium text-slate-300 transition-colors hover:text-gold-500"
                  >
                    <Send className="h-3.5 w-3.5 text-gold-500" aria-hidden="true" />
                    <span>Quick chat on Telegram ({settings.telegramHandle})</span>
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
