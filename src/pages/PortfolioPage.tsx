import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FolderOpen, Layers } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { MediaFrame } from '../components/ui/MediaFrame';
import { SeoHead } from '../components/SeoHead';
import { trackEvent } from '../lib/analytics';
import type { PortfolioCategory } from '../types/cms';

type FilterKey = 'all' | PortfolioCategory;

interface FilterTab {
  key: FilterKey;
  label: string;
}

export function PortfolioPage() {
  const {
    data: { projects },
  } = useSiteData();

  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');

  // Count calculations
  const totalCount = projects.length;
  const growthCount = projects.filter((p) => p.category === 'organic-growth').length;
  const setupCount = projects.filter((p) => p.category === 'page-setup').length;
  const adsCount = projects.filter((p) => p.category === 'ads-campaign').length;

  const filterTabs: FilterTab[] = [
    { key: 'all', label: `All (${totalCount})` },
    { key: 'organic-growth', label: `Page Growth (${growthCount})` },
    { key: 'page-setup', label: `Page Setup (${setupCount})` },
    { key: 'ads-campaign', label: `Ads Campaigns (${adsCount})` },
  ];

  const filteredProjects =
    activeFilter === 'all'
      ? projects
      : projects.filter((project) => project.category === activeFilter);

  return (
    <div className="w-full">
      <SeoHead
        title="Portfolio & Case Studies | Facebook Marketing | Arfan Digital Zone"
        description="Explore real case studies and follower milestones achieved by Md Arfan Uddin Sheikh, including 6.3K to 10K profile growth and 146 to 6.9K business page scaling."
        canonicalPath="/portfolio"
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
              Verified Case Studies
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Portfolio & Case Studies
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              Explore verified Facebook page growth milestones, commercial business page setups, and disciplined social media ad campaigns executed by Md Arfan Uddin Sheikh.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Portfolio Main Section */}
      <section className="bg-surface-bg py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* Accessible Category Filter Pills with Live Count Badges */}
          <div
            role="toolbar"
            aria-label="Filter portfolio projects by category"
            className="flex flex-wrap items-center gap-2.5 pb-2"
          >
            {filterTabs.map((tab) => {
              const isSelected = activeFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveFilter(tab.key)}
                  aria-pressed={isSelected}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold tracking-wide transition-all duration-150 sm:text-sm ${
                    isSelected
                      ? 'bg-navy-950 text-white shadow-md ring-2 ring-gold-500/50'
                      : 'border border-surface-border bg-surface-card text-text-primary hover:border-slate-400 hover:bg-surface-muted'
                  }`}
                >
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Project Grid / Empty State */}
          {filteredProjects.length === 0 ? (
            <div className="mt-12 rounded-2xl border border-surface-border bg-surface-card p-12 text-center shadow-sm">
              <FolderOpen className="mx-auto h-12 w-12 text-text-muted" aria-hidden="true" />
              <h2 className="mt-4 text-lg font-bold text-navy-900">No Projects Found</h2>
              <p className="mt-2 text-sm text-text-muted">
                There are currently no projects matching this category filter.
              </p>
              <button
                type="button"
                onClick={() => setActiveFilter('all')}
                className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-md bg-navy-900 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
              >
                Show All Projects
              </button>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-2">
              {filteredProjects.map((project) => {
                const primaryMetric = project.metrics[0];
                const metricDisplay = primaryMetric
                  ? primaryMetric.beforeValue
                    ? `${primaryMetric.beforeValue} → ${primaryMetric.afterValue}`
                    : primaryMetric.afterValue
                  : project.categoryLabel;

                return (
                  <article
                    key={project.id}
                    className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-surface-border bg-surface-card shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div>
                      {/* 16:10 Image Frame */}
                      <div className="p-4 pb-0">
                        <Link to={`/portfolio/${project.slug}`} tabIndex={-1} aria-hidden="true">
                          <MediaFrame
                            src={project.coverImageUrl}
                            alt={project.title}
                            label={project.title}
                            sublabel={metricDisplay}
                            aspectClassName="aspect-[16/10]"
                            loading="lazy"
                          />
                        </Link>
                      </div>

                      {/* Content Body */}
                      <div className="p-6 sm:p-7">
                        {/* Category Badge & Metric Highlight Badge */}
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="inline-flex items-center rounded-full border border-surface-border bg-surface-muted px-3 py-1 text-xs font-semibold text-navy-900">
                            {project.categoryLabel}
                          </span>

                          {metricDisplay ? (
                            <span className="inline-flex items-center rounded-full border border-gold-500/30 bg-gold-soft px-3 py-1 text-xs font-bold tabular-nums text-gold-text">
                              {metricDisplay}
                            </span>
                          ) : null}
                        </div>

                        {/* Title */}
                        <h2 className="mt-4 text-xl font-bold text-navy-900 transition-colors group-hover:text-gold-text sm:text-2xl">
                          <Link to={`/portfolio/${project.slug}`}>
                            {project.title}
                          </Link>
                        </h2>

                        {/* Client metadata unboxed */}
                        <p className="mt-1 text-xs font-medium text-text-muted">
                          Client: {project.clientName}
                        </p>

                        {/* Summary */}
                        <p className="mt-3 text-sm leading-relaxed text-text-muted sm:text-base">
                          {project.summary}
                        </p>
                      </div>
                    </div>

                    {/* Card Footer Link */}
                    <div className="border-t border-surface-border bg-surface-muted/30 px-6 py-4 sm:px-7">
                      <Link
                        to={`/portfolio/${project.slug}`}
                        className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-navy-900 transition-colors hover:text-gold-text"
                      >
                        <span>View Case Study</span>
                        <ArrowRight className="h-4 w-4 text-gold-text" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Bottom Section: Custom Quote Callout */}
          <div className="mt-16 rounded-2xl border border-surface-border bg-surface-card p-8 sm:p-10 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold-text">
                <Layers className="h-4 w-4 text-gold-text" aria-hidden="true" />
                <span>Custom Marketing Scopes</span>
              </div>
              <h2 className="mt-2 text-xl font-bold text-navy-900 sm:text-2xl">
                Have a Unique Project or Growth Goal?
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-text-muted">
                Whether you need organic Facebook page development, brand-new business page configuration, or targeted ads management, let&apos;s build a custom plan.
              </p>
            </div>

            <Link
              to="/contact"
              onClick={() => trackEvent('cta_hire_me_click', { location: 'portfolio_bottom_cta' })}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center whitespace-nowrap rounded-md bg-gold-500 px-6 py-3 text-sm font-semibold text-navy-950 shadow-sm transition-colors hover:bg-gold-600"
            >
              Discuss Your Project
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
