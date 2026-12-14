import { Link } from 'react-router-dom';
import { ArrowRight, Award, Compass, Eye, GraduationCap, TrendingUp, Users } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { PortraitFrame } from '../components/ui/PortraitFrame';
import { SeoHead, buildPersonJsonLd } from '../components/SeoHead';
import { trackEvent } from '../lib/analytics';

export function AboutPage() {
  const {
    data: { settings, about, certificates },
  } = useSiteData();

  // Story paragraphs: admin-editable from settings.about_story or about.bioParagraphs
  const storyParagraphs: string[] = (() => {
    if (Array.isArray(settings.about_story) && settings.about_story.length > 0) {
      return settings.about_story;
    }
    if (typeof settings.about_story === 'string' && settings.about_story.trim()) {
      return [settings.about_story];
    }
    if (Array.isArray(settings.aboutStory) && settings.aboutStory.length > 0) {
      return settings.aboutStory;
    }
    if (about.bioParagraphs && about.bioParagraphs.length > 0) {
      return about.bioParagraphs;
    }
    return [
      'Arfan Digital Zone was founded by Md Arfan Uddin Sheikh with a focused mission: helping businesses turn their Facebook presence into an active engine for growth. As a dedicated Freelancer and Digital Marketer, I specialize in Facebook Marketing and Social Media Advertising tailored for small businesses, online shops, and ambitious entrepreneurs across Bangladesh and internationally.',
      'My approach is rooted in real, verifiable execution. On my personal Facebook profile, I tested organic reach techniques and audience retention habits to scale my followers from 6.3K to 10K. Applying these principles to client brand building, I led the Facebook marketing execution for Asbab Shop, scaling their business page from 146 followers to 6.9K engaged followers.',
      'Beyond organic audience development, I construct professional, conversion-ready Facebook business page setups that build immediate credibility with prospective customers, and manage targeted social media ad campaigns structured to reach the right buyers without wasting ad spend.',
      'To continually elevate campaign strategy and technical precision, I completed the formal Facebook Marketing Course at MOS IT BD on 25 May 2026. I am also currently undertaking advanced Ad Expert training, ensuring client campaigns benefit from the latest paid media algorithms and audience targeting practices.',
    ];
  })();

  const missionText =
    settings.mission ||
    about.mission ||
    'To help small businesses, online shops, and entrepreneurs build a credible digital presence on Facebook and generate real customer inquiries through disciplined, ROI-focused social media marketing and advertising.';

  const visionText =
    settings.vision ||
    about.vision ||
    'To establish Arfan Digital Zone as a trusted digital marketing partner recognized for transparent execution, measurable audience growth, and high-impact social media ad campaigns across Bangladesh and internationally.';

  // Training items from certificates or fallback
  const trainingItems =
    certificates && certificates.length > 0
      ? certificates
      : [
          {
            id: 'cert-mos-it-bd-fb-marketing',
            title: 'Facebook Marketing Course',
            issuer: 'MOS IT BD',
            issueDate: '25 May 2026',
            status: 'completed' as const,
            description:
              'Completed structured training in Facebook marketing strategy, business page setup, audience building, and campaign fundamentals at MOS IT BD.',
            credentialImageUrl: '[placeholder_mos_it_bd_certificate_image]',
            displayOrder: 1,
          },
          {
            id: 'cert-ad-expert-training',
            title: 'Ad Expert Training',
            issuer: 'Ongoing Professional Training',
            issueDate: 'Ongoing',
            status: 'in-progress' as const,
            description:
              'Currently advancing paid social media advertising expertise with deeper focus on campaign structure, targeting strategy, and ad performance optimization.',
            credentialImageUrl: '[placeholder_ad_expert_training_image]',
            displayOrder: 2,
          },
        ];

  return (
    <div className="w-full">
      <SeoHead
        title={`About ${settings.ownerName} | Facebook Marketing Specialist | Arfan Digital Zone`}
        description={`Learn about ${settings.ownerName}, digital marketer and Facebook advertising specialist trained at MOS IT BD. Scaling business pages and running ROI-focused Meta ads.`}
        canonicalPath="/about"
        ogImage="/images/arfan-about.jpg"
        structuredData={buildPersonJsonLd(settings)}
      />

      {/* 1. PAGE HERO BANNER (Dark Navy #071226) */}
      <section className="relative overflow-hidden bg-navy-950 py-16 text-white sm:py-20 lg:py-24">
        {/* Subtle radial navy glow and gold ambient light */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(19,43,82,0.70)_0%,_rgba(11,29,58,0.50)_50%,_rgba(7,18,38,1)_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 right-1/3 h-72 w-72 rounded-full bg-gold-500/10 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center rounded-full border border-gold-500/40 bg-gold-500/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-gold-500 sm:text-sm">
              Freelancer & Digital Marketer
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              About Arfan Digital Zone
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              {settings.ownerName} — Helping small businesses, online shops, and entrepreneurs grow their brand presence and customer inquiries through structured Facebook Marketing and Social Media Advertising.
            </p>
          </div>
        </div>
      </section>

      {/* 2. STORY SECTION (2-Column with Formal Grey-Background Portrait) */}
      <section className="bg-surface-card py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Left side: Formal portrait on clean grey background */}
            <div className="lg:col-span-5">
              <div className="sticky top-24">
                <PortraitFrame
                  src={settings.aboutPhotoUrl || '/images/arfan-about.jpg'}
                  alt="Md Arfan Uddin Sheikh in tailored formal black suit on clean grey background"
                  name={settings.ownerName}
                  roleTitle={settings.roleTitle}
                  floatingBadge={settings.brandName || 'Arfan Digital Zone'}
                  aspectClassName="aspect-[4/5]"
                  loading="eager"
                  fetchPriority="high"
                  className="mx-auto w-full max-w-sm sm:max-w-md lg:max-w-none"
                />

                {/* Audience & Scope Summary Badge */}
                <div className="mt-6 rounded-lg border border-surface-border bg-surface-muted/60 p-4 text-xs text-text-muted">
                  <div className="flex items-center gap-2 font-semibold text-navy-900">
                    <Users className="h-4 w-4 text-gold-text" aria-hidden="true" />
                    <span>Client Scope & Target Audience</span>
                  </div>
                  <p className="mt-1.5 leading-relaxed">
                    Working with Bangladesh small businesses, online shops, local brands, and international clients worldwide.
                  </p>
                </div>
              </div>
            </div>

            {/* Right side: Story prose & Verified milestones */}
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-wider text-gold-text">
                The Journey & Methodology
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl lg:text-4xl">
                Real Strategy, Measurable Execution
              </h2>

              {/* Story Paragraphs */}
              <div className="mt-6 space-y-4 text-base leading-relaxed text-text-primary">
                {storyParagraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>

              {/* Verified Milestones Highlight Card */}
              <div className="mt-8 rounded-xl border border-gold-500/30 bg-gold-soft/50 p-6 sm:p-7">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold-text">
                  <TrendingUp className="h-4 w-4 text-gold-text" aria-hidden="true" />
                  <span>Key Growth Milestones</span>
                </div>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-lg border border-gold-500/20 bg-white p-4 shadow-sm">
                    <p className="text-2xl font-bold tabular-nums text-navy-950">
                      6.3K → 10K
                    </p>
                    <p className="mt-1 text-xs font-semibold text-text-primary">
                      Personal Facebook Profile
                    </p>
                    <p className="text-[11px] text-text-muted">
                      Organic reach & audience engagement milestone
                    </p>
                  </div>

                  <div className="rounded-lg border border-gold-500/20 bg-white p-4 shadow-sm">
                    <p className="text-2xl font-bold tabular-nums text-navy-950">
                      146 → 6.9K
                    </p>
                    <p className="mt-1 text-xs font-semibold text-text-primary">
                      Asbab Shop Facebook Page
                    </p>
                    <p className="text-[11px] text-text-muted">
                      Verified commercial page scaling & optimization
                    </p>
                  </div>
                </div>
              </div>

              {/* Specializations List */}
              <div className="mt-8 border-t border-surface-border pt-6">
                <h3 className="text-sm font-bold uppercase tracking-wider text-navy-900">
                  Core Specializations
                </h3>
                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {[
                    'Facebook Organic Audience Growth',
                    'Facebook Business Page Setup & Optimization',
                    'Social Media Advertising Campaign Management',
                    'Audience Targeting & Funnel Structuring',
                  ].map((specialty) => (
                    <div
                      key={specialty}
                      className="flex items-center gap-2.5 rounded-lg border border-surface-border bg-surface-bg px-3.5 py-2.5 text-xs font-medium text-navy-900 sm:text-sm"
                    >
                      <span className="h-2 w-2 rounded-full bg-gold-500 shrink-0" />
                      <span>{specialty}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. MISSION & VISION SECTION (Two Elevated Side-by-Side Cards) */}
      <section className="bg-surface-bg py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-text">
              Guiding Principles
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
              Mission & Vision
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-text-muted sm:text-base">
              The foundational values and forward-looking direction behind every campaign managed at Arfan Digital Zone.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Mission Card (Navy Accent) */}
            <div className="relative overflow-hidden rounded-2xl border border-navy-800 bg-navy-950 p-8 text-white shadow-lg transition-transform duration-200 hover:-translate-y-1">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-navy-800/80 blur-2xl"
              />
              <div className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 border border-gold-500/30 text-gold-500 shadow-inner">
                <Compass className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="relative mt-6 text-xl font-bold text-white sm:text-2xl">
                Our Mission
              </h3>
              <p className="relative mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                {missionText}
              </p>
            </div>

            {/* Vision Card (Gold Accent) */}
            <div className="relative overflow-hidden rounded-2xl border border-gold-500/40 bg-gold-soft/70 p-8 text-navy-950 shadow-lg transition-transform duration-200 hover:-translate-y-1">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gold-500/20 blur-2xl"
              />
              <div className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-white border border-gold-500/40 text-gold-text shadow-inner">
                <Eye className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="relative mt-6 text-xl font-bold text-navy-900 sm:text-2xl">
                Our Vision
              </h3>
              <p className="relative mt-3 text-sm leading-relaxed text-text-primary sm:text-base">
                {visionText}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. TRAINING & CREDENTIALS SUMMARY (Compact Timeline/Cards) */}
      <section className="bg-surface-card py-16 sm:py-20 lg:py-24 border-t border-surface-border">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-gold-text">
                Verified Credentials
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
                Training & Professional Development
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-text-muted sm:text-base">
                Structured marketing education from MOS IT BD paired with continuous paid media training.
              </p>
            </div>
            <Link
              to="/certificates"
              className="inline-flex min-h-[44px] items-center gap-1.5 self-start text-sm font-semibold text-navy-900 transition-colors hover:text-gold-text sm:self-auto"
            >
              <span>View Certificates</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {trainingItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-surface-border bg-surface-bg p-6 shadow-sm transition-all duration-200 hover:shadow-md sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        item.status === 'completed'
                          ? 'border border-gold-500/40 bg-gold-soft text-gold-text'
                          : 'border border-surface-border bg-surface-muted text-navy-900'
                      }`}
                    >
                      {item.status === 'completed' ? 'Course Completed' : 'In Progress'}
                    </span>
                    <span className="text-xs font-medium text-text-muted tabular-nums">
                      {item.issueDate}
                    </span>
                  </div>

                  <div className="mt-4 flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-950 text-gold-500">
                      {item.status === 'completed' ? (
                        <Award className="h-5 w-5" aria-hidden="true" />
                      ) : (
                        <GraduationCap className="h-5 w-5" aria-hidden="true" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-navy-900">
                        {item.title}
                      </h3>
                      <p className="text-xs font-semibold text-gold-text">
                        {item.issuer}
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-text-muted">
                    {item.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-surface-border pt-4">
                  <Link
                    to="/certificates"
                    className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-navy-900 transition-colors hover:text-gold-text sm:text-sm"
                  >
                    <span>Inspect credential record</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 text-center sm:hidden">
            <Link
              to="/certificates"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-gold-text"
            >
              <span>View Certificates</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. BOTTOM CONVERSION SECTION (Dual CTAs: "Hire Me" & "View My Work") */}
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
                  Let&apos;s Build Your Audience
                </span>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
                  Ready to Work with a Dedicated Facebook Marketing Specialist?
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                  Whether you need a complete Facebook business page setup, organic community growth, or targeted paid advertising campaigns, let&apos;s discuss your goals and craft a clear roadmap.
                </p>
              </div>

              <div className="flex flex-col gap-3.5 sm:flex-row lg:col-span-4 lg:flex-col lg:items-end">
                <Link
                  to="/contact"
                  onClick={() => trackEvent('cta_hire_me_click', { location: 'about_bottom_banner' })}
                  className="inline-flex min-h-[44px] w-full items-center justify-center whitespace-nowrap rounded-md bg-gold-500 px-6 py-3 text-sm font-semibold text-navy-950 shadow-md transition-colors hover:bg-gold-600 sm:w-auto lg:w-full"
                >
                  Hire Me
                </Link>

                <Link
                  to="/portfolio"
                  onClick={() => trackEvent('cta_view_work_click', { location: 'about_bottom_banner' })}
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
    </div>
  );
}
