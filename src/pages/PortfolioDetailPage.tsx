import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Layers,
  Share2,
  TrendingUp,
  ZoomIn,
} from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { MediaFrame } from '../components/ui/MediaFrame';
import { ImageLightbox, type LightboxImage } from '../components/ImageLightbox';
import { SeoHead, buildCaseStudyJsonLd } from '../components/SeoHead';
import { trackEvent } from '../lib/analytics';
import { isPlaceholderValue } from '../types/cms';

export function PortfolioDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data, getProjectBySlug } = useSiteData();
  const project = getProjectBySlug(slug);

  // Lightbox state
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Share feedback state
  const [copiedToast, setCopiedToast] = useState(false);

  if (!project) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <SeoHead
          title="Project Not Found | Arfan Digital Zone"
          description="The requested portfolio case study could not be located."
          noindex={true}
        />
        <span className="inline-flex items-center rounded-full border border-gold-500/40 bg-gold-soft px-3 py-1 text-xs font-semibold text-gold-text">
          Portfolio
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
          Project Not Found
        </h1>
        <p className="mt-4 text-base text-text-muted">
          The portfolio case study you requested could not be located or may have been updated.
        </p>
        <div className="mt-8">
          <Link
            to="/portfolio"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-navy-900 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-navy-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to All Projects</span>
          </Link>
        </div>
      </div>
    );
  }

  // Related projects (up to 3 other projects)
  const relatedProjects = data.projects
    .filter((p) => p.id !== project.id && p.slug !== project.slug)
    .slice(0, 3);

  // Primary metric calculation
  const primaryMetric = project.metrics[0];
  const metricDisplay = primaryMetric
    ? primaryMetric.beforeValue
      ? `${primaryMetric.beforeValue} → ${primaryMetric.afterValue}`
      : primaryMetric.afterValue
    : project.categoryLabel;

  // Collect all gallery images that are real (not placeholder)
  const galleryList = (
    project.galleryImageUrls && project.galleryImageUrls.length > 0
      ? project.galleryImageUrls
      : [project.coverImageUrl]
  ).filter((url) => Boolean(url));

  const realImages: LightboxImage[] = galleryList
    .filter((url) => !isPlaceholderValue(url))
    .map((url, idx) => ({
      src: url,
      alt: `${project.title} - Screenshot ${idx + 1}`,
      caption: `${project.title} (${idx + 1} of ${galleryList.length})`,
    }));

  const openLightboxAt = (index: number) => {
    if (realImages.length === 0) return;
    setCurrentImageIndex(index);
    setLightboxOpen(true);
  };

  // Share handler with native share and clipboard fallback
  const handleShare = async () => {
    const shareData = {
      title: `${project.title} | Arfan Digital Zone`,
      text: project.summary,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // Fallback to clipboard if user dismissed or native share failed
      }
    }

    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedToast(true);
      setTimeout(() => setCopiedToast(false), 3000);
    } catch {
      // Ignore clipboard write errors in restricted iframes
    }
  };

  return (
    <div className="w-full">
      <SeoHead
        title={`${project.title} | Case Study | Arfan Digital Zone`}
        description={project.summary}
        canonicalPath={`/portfolio/${project.slug}`}
        ogType="article"
        ogImage={
          project.coverImageUrl && !project.coverImageUrl.startsWith('[')
            ? project.coverImageUrl
            : '/images/arfan-hero.jpg'
        }
        structuredData={buildCaseStudyJsonLd(project, data.settings)}
      />

      {/* 1. Header & Breadcrumbs Banner */}
      <section className="border-b border-surface-border bg-surface-card py-8 sm:py-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb Navigation */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-text-muted sm:text-sm">
            <Link to="/" className="transition-colors hover:text-navy-900">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
            <Link to="/portfolio" className="transition-colors hover:text-navy-900">
              Portfolio
            </Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
            <span className="truncate font-medium text-navy-900" aria-current="page">
              {project.title}
            </span>
          </nav>

          {/* Top Metadata Row: Category pill & Share button */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center rounded-full border border-surface-border bg-surface-muted px-3.5 py-1 text-xs font-semibold text-navy-900">
                {project.categoryLabel}
              </span>
              <span className="text-xs font-medium text-text-muted">
                Client: {project.clientName}
              </span>
            </div>

            {/* Share Project Button */}
            <div className="relative">
              <button
                type="button"
                onClick={handleShare}
                aria-label="Share this case study"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-surface-border bg-surface-card px-4 py-2 text-xs font-semibold text-navy-900 shadow-sm transition-colors hover:border-slate-400 hover:bg-surface-muted sm:text-sm"
              >
                <Share2 className="h-4 w-4 text-gold-text" aria-hidden="true" />
                <span>Share Case Study</span>
              </button>

              {/* Toast Feedback */}
              {copiedToast ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="absolute right-0 top-full mt-2 z-30 whitespace-nowrap rounded-md bg-navy-950 px-3 py-1.5 text-xs font-semibold text-white shadow-lg animate-fade-in"
                >
                  Link copied to clipboard!
                </div>
              ) : null}
            </div>
          </div>

          {/* H1 Project Title */}
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl lg:text-5xl">
            {project.title}
          </h1>

          <p className="mt-4 text-base leading-relaxed text-text-muted sm:text-lg">
            {project.summary}
          </p>

          {/* 2. Metric Highlight Banner */}
          <div className="mt-8 rounded-2xl border border-gold-500/30 bg-gold-soft/70 p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold-text">
                  <TrendingUp className="h-4 w-4 text-gold-text" aria-hidden="true" />
                  <span>Verified Project Outcome</span>
                </div>
                <p className="mt-2 text-3xl font-bold tracking-tight tabular-nums text-navy-950 sm:text-4xl">
                  {metricDisplay}
                </p>
                {primaryMetric?.context ? (
                  <p className="mt-1 text-xs text-text-muted">{primaryMetric.context}</p>
                ) : null}
              </div>

              <div className="sm:text-right">
                <Link
                  to={`/contact?project=${encodeURIComponent(project.slug)}`}
                  className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-md bg-gold-500 px-6 py-2.5 text-sm font-semibold text-navy-950 shadow-sm transition-colors hover:bg-gold-600"
                >
                  Hire Me for Similar Results
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Main Case Study Content */}
      <section className="bg-surface-bg py-12 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          {/* Main Cover Image / Branded Placeholder */}
          <div className="overflow-hidden rounded-2xl border border-surface-border bg-surface-card shadow-sm">
            <MediaFrame
              src={project.coverImageUrl}
              alt={project.title}
              label={project.title}
              sublabel={metricDisplay}
              aspectClassName="aspect-[16/9]"
              loading="eager"
            />
          </div>

          {/* Structured Case Study Sections */}
          <div className="mt-12 space-y-12">
            {/* Overview Section */}
            <article className="rounded-2xl border border-surface-border bg-surface-card p-6 sm:p-8 shadow-sm">
              <h2 className="text-xl font-bold text-navy-900 sm:text-2xl">
                Project Overview
              </h2>
              <p className="mt-4 text-base leading-relaxed text-text-primary">
                {project.overview}
              </p>
            </article>

            {/* Challenge Section */}
            <article className="rounded-2xl border border-surface-border bg-surface-card p-6 sm:p-8 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold-text">
                <Layers className="h-4 w-4 text-gold-text" aria-hidden="true" />
                <span>The Baseline</span>
              </div>
              <h2 className="mt-2 text-xl font-bold text-navy-900 sm:text-2xl">
                The Challenge & Starting Point
              </h2>
              <p className="mt-4 text-base leading-relaxed text-text-primary">
                {project.challenge ||
                  'Prior to this campaign, the business needed structured positioning and measurable consistency to stand out in the competitive social media landscape.'}
              </p>
            </article>

            {/* Strategy & Key Actions Section */}
            <article className="rounded-2xl border border-surface-border bg-surface-card p-6 sm:p-8 shadow-sm">
              <h2 className="text-xl font-bold text-navy-900 sm:text-2xl">
                Strategy & Execution Plan
              </h2>

              <ul className="mt-6 space-y-3.5">
                {(project.strategy && project.strategy.length > 0
                  ? project.strategy
                  : project.keyActions
                ).map((action, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 rounded-lg border border-surface-border bg-surface-bg p-4 text-sm leading-relaxed text-text-primary sm:text-base"
                  >
                    <Check
                      className="mt-1 h-5 w-5 shrink-0 text-gold-text"
                      aria-hidden="true"
                    />
                    <span>{action}</span>
                  </li>
                ))}
              </ul>
            </article>

            {/* Results Section */}
            <article className="rounded-2xl border border-gold-500/30 bg-gold-soft/50 p-6 sm:p-8 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold-text">
                <CheckCircle2 className="h-4 w-4 text-gold-text" aria-hidden="true" />
                <span>Verified Milestones</span>
              </div>
              <h2 className="mt-2 text-xl font-bold text-navy-900 sm:text-2xl">
                Results & Business Impact
              </h2>
              <p className="mt-4 text-base leading-relaxed text-text-primary sm:text-lg">
                {project.results || project.outcomeSummary}
              </p>

              {/* Metrics Grid */}
              {project.metrics && project.metrics.length > 0 ? (
                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {project.metrics.map((metric, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-gold-500/30 bg-white p-5 shadow-sm"
                    >
                      <p className="text-xs font-semibold text-text-muted">{metric.label}</p>
                      <p className="mt-1 text-2xl font-bold tabular-nums text-navy-950 sm:text-3xl">
                        {metric.beforeValue ? `${metric.beforeValue} → ${metric.afterValue}` : metric.afterValue}
                      </p>
                      {metric.context ? (
                        <p className="mt-1 text-xs text-text-muted">{metric.context}</p>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : null}
            </article>

            {/* 4. Project Image Gallery Section */}
            <article className="rounded-2xl border border-surface-border bg-surface-card p-6 sm:p-8 shadow-sm">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-xl font-bold text-navy-900 sm:text-2xl">
                    Project Screenshot Gallery
                  </h2>
                  <p className="mt-1 text-xs text-text-muted sm:text-sm">
                    {realImages.length > 0
                      ? 'Click any screenshot to inspect in full-screen lightbox.'
                      : 'Real project screenshots pending upload from the Admin Panel. Branded placeholders active.'}
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                {galleryList.map((imgUrl, idx) => {
                  const isReal = !isPlaceholderValue(imgUrl);
                  return (
                    <div
                      key={idx}
                      onClick={() => (isReal ? openLightboxAt(idx) : undefined)}
                      className={`group relative overflow-hidden rounded-xl border border-surface-border ${
                        isReal ? 'cursor-pointer' : ''
                      }`}
                    >
                      <MediaFrame
                        src={imgUrl}
                        alt={`${project.title} screenshot ${idx + 1}`}
                        label={project.title}
                        sublabel={metricDisplay}
                        aspectClassName="aspect-[16/10]"
                        loading="lazy"
                      />
                      {isReal ? (
                        <div className="absolute inset-0 flex items-center justify-center bg-navy-950/40 opacity-0 transition-opacity group-hover:opacity-100">
                          <span className="inline-flex items-center gap-1.5 rounded-md bg-white/95 px-3 py-1.5 text-xs font-semibold text-navy-900 shadow">
                            <ZoomIn className="h-4 w-4" aria-hidden="true" />
                            <span>Expand</span>
                          </span>
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </article>
          </div>

          {/* 5. Related Projects Section (up to 3 other projects) */}
          {relatedProjects.length > 0 ? (
            <div className="mt-16 border-t border-surface-border pt-12">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gold-text">
                    More Case Studies
                  </p>
                  <h2 className="mt-1 text-2xl font-bold tracking-tight text-navy-900">
                    Related Projects
                  </h2>
                </div>
                <Link
                  to="/portfolio"
                  className="hidden min-h-[44px] items-center gap-1.5 text-sm font-semibold text-navy-900 transition-colors hover:text-gold-text sm:inline-flex"
                >
                  <span>View All Projects</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {relatedProjects.map((rel) => {
                  const relMetric = rel.metrics[0];
                  const relMetricDisplay = relMetric
                    ? relMetric.beforeValue
                      ? `${relMetric.beforeValue} → ${relMetric.afterValue}`
                      : relMetric.afterValue
                    : rel.categoryLabel;

                  return (
                    <article
                      key={rel.id}
                      className="group flex flex-col justify-between overflow-hidden rounded-xl border border-surface-border bg-surface-card shadow-sm transition-all duration-200 hover:shadow-md"
                    >
                      <div className="p-3 pb-0">
                        <MediaFrame
                          src={rel.coverImageUrl}
                          alt={rel.title}
                          label={rel.title}
                          sublabel={relMetricDisplay}
                          aspectClassName="aspect-[16/10]"
                          loading="lazy"
                        />
                      </div>

                      <div className="p-5">
                        <span className="text-xs font-medium text-text-muted">
                          {rel.categoryLabel}
                        </span>
                        <h3 className="mt-2 text-base font-bold text-navy-900 transition-colors group-hover:text-gold-text">
                          <Link to={`/portfolio/${rel.slug}`}>{rel.title}</Link>
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-text-muted">
                          {rel.summary}
                        </p>
                      </div>

                      <div className="border-t border-surface-border px-5 py-3 bg-surface-muted/30">
                        <Link
                          to={`/portfolio/${rel.slug}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-900 transition-colors hover:text-gold-text"
                        >
                          <span>Read Case Study</span>
                          <ArrowRight className="h-3.5 w-3.5 text-gold-text" aria-hidden="true" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* 6. Bottom Conversion CTA Section */}
          <div className="mt-16 rounded-2xl border border-gold-500/40 bg-navy-900 px-6 py-12 text-white shadow-xl sm:px-12 sm:py-16">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-xl">
                <span className="inline-flex items-center rounded-full border border-gold-500/40 bg-gold-500/10 px-3 py-0.5 text-xs font-semibold text-gold-500">
                  Ready to Replicate These Results?
                </span>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  Hire Me for Similar Results
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                  Connect directly with Md Arfan Uddin Sheikh to discuss your current Facebook page status, audience bottlenecks, and targeted advertising goals.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row md:flex-col shrink-0">
                <Link
                  to={`/contact?project=${encodeURIComponent(project.slug)}`}
                  onClick={() =>
                    trackEvent('cta_hire_me_click', {
                      location: 'portfolio_detail_bottom',
                      project_slug: project.slug,
                      project_title: project.title,
                    })
                  }
                  className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-md bg-gold-500 px-6 py-3 text-sm font-semibold text-navy-950 shadow-md transition-colors hover:bg-gold-600"
                >
                  Hire Me for Similar Results
                </Link>

                <Link
                  to="/portfolio"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-md border border-slate-600 bg-navy-800 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-gold-500 hover:text-gold-500"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Back to Portfolio</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      <ImageLightbox
        isOpen={lightboxOpen}
        images={realImages}
        currentIndex={currentImageIndex}
        onClose={() => setLightboxOpen(false)}
        onIndexChange={setCurrentImageIndex}
      />
    </div>
  );
}
