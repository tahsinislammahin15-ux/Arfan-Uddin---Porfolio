import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { trackPageView } from '../lib/analytics';
import type { PortfolioProject, SiteSettings } from '../types/cms';

export interface SeoHeadProps {
  title: string;
  description: string;
  canonicalPath?: string;
  ogType?: 'website' | 'article' | 'profile';
  ogImage?: string;
  noindex?: boolean;
  structuredData?: Record<string, unknown> | Record<string, unknown>[];
}

const rawSiteUrl = (import.meta.env.VITE_SITE_URL as string | undefined)?.trim();

export function getFullSiteUrl(path = ''): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  if (rawSiteUrl && rawSiteUrl.length > 0) {
    const base = rawSiteUrl.endsWith('/') ? rawSiteUrl.slice(0, -1) : rawSiteUrl;
    return `${base}${cleanPath}`;
  }
  if (typeof window !== 'undefined' && window.location.origin) {
    return `${window.location.origin}${cleanPath}`;
  }
  return `https://arfandigitalzone.com${cleanPath}`;
}

/**
 * Updates or creates a <meta> element in document.head
 */
function setMetaTag(selectorKey: 'name' | 'property', selectorValue: string, content: string) {
  let element = document.head.querySelector(`meta[${selectorKey}="${selectorValue}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(selectorKey, selectorValue);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

/**
 * Updates or creates a <link rel="..."> element in document.head
 */
function setLinkTag(rel: string, href: string) {
  let element = document.head.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', rel);
    document.head.appendChild(element);
  }
  element.setAttribute('href', href);
}

export function SeoHead({
  title,
  description,
  canonicalPath,
  ogType = 'website',
  ogImage = '/images/arfan-hero.jpg',
  noindex = false,
  structuredData,
}: SeoHeadProps) {
  const location = useLocation();
  const currentPath = canonicalPath || location.pathname;
  const canonicalUrl = getFullSiteUrl(currentPath);
  const fullOgImageUrl = ogImage.startsWith('http') ? ogImage : getFullSiteUrl(ogImage);

  useEffect(() => {
    // 1. Title
    document.title = title;

    // 2. Meta description
    setMetaTag('name', 'description', description);

    // 3. Robots indexing
    if (noindex) {
      setMetaTag('name', 'robots', 'noindex, nofollow');
    } else {
      setMetaTag('name', 'robots', 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1');
    }

    // 4. Canonical link
    setLinkTag('canonical', canonicalUrl);

    // 5. OpenGraph
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:type', ogType);
    setMetaTag('property', 'og:image', fullOgImageUrl);
    setMetaTag('property', 'og:site_name', 'Arfan Digital Zone');
    setMetaTag('property', 'og:locale', 'en_US');

    // 6. Twitter Card
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description);
    setMetaTag('name', 'twitter:image', fullOgImageUrl);

    // 7. Structured Data (JSON-LD)
    const scriptId = 'seo-structured-data-script';
    let scriptElement = document.getElementById(scriptId) as HTMLScriptElement | null;

    if (structuredData) {
      if (!scriptElement) {
        scriptElement = document.createElement('script');
        scriptElement.id = scriptId;
        scriptElement.type = 'application/ld+json';
        document.head.appendChild(scriptElement);
      }
      scriptElement.text = JSON.stringify(
        Array.isArray(structuredData) ? structuredData : structuredData,
        null,
        2
      );
    } else if (scriptElement) {
      scriptElement.remove();
    }

    // 8. Track GA4 page view
    trackPageView(currentPath, title);

    return () => {
      // Clean up structured data on unmount if needed
      const existing = document.getElementById(scriptId);
      if (existing) {
        existing.remove();
      }
    };
  }, [title, description, canonicalUrl, fullOgImageUrl, ogType, noindex, structuredData, currentPath]);

  return null;
}

/**
 * JSON-LD Generator: Person schema for Md Arfan Uddin Sheikh
 * Strictly uses real client information; no invented address or reviews.
 */
export function buildPersonJsonLd(settings: SiteSettings) {
  const sameAsLinks = [settings.telegramUrl];
  if (settings.facebookUrl && !settings.facebookUrl.startsWith('[')) {
    sameAsLinks.push(settings.facebookUrl);
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${getFullSiteUrl('/#person')}`,
    name: settings.ownerName || 'Md Arfan Uddin Sheikh',
    alternateName: 'Arfan',
    jobTitle: settings.roleTitle || 'Facebook Marketing Expert & Social Media Ads Expert',
    description: settings.heroSummary || 'Facebook Marketing & Social Media Advertising Expert.',
    url: getFullSiteUrl('/'),
    image: getFullSiteUrl(settings.heroPhotoUrl || '/images/arfan-hero.jpg'),
    email: `mailto:${settings.email || 'arfandigital.bd@gmail.com'}`,
    sameAs: sameAsLinks,
    worksFor: {
      '@type': 'Organization',
      name: settings.brandName || 'Arfan Digital Zone',
      url: getFullSiteUrl('/'),
    },
    knowsAbout: [
      'Facebook Marketing',
      'Meta Ads Management',
      'Facebook Page Optimization',
      'Audience Engagement & Growth Strategy',
      'Social Media Advertising',
      'Online Presence Consultation',
    ],
  };
}

/**
 * JSON-LD Generator: ProfessionalService schema for Arfan Digital Zone
 * Strictly uses real client information; no invented address or reviews.
 */
export function buildProfessionalServiceJsonLd(settings: SiteSettings) {
  const sameAsLinks = [settings.telegramUrl];
  if (settings.facebookUrl && !settings.facebookUrl.startsWith('[')) {
    sameAsLinks.push(settings.facebookUrl);
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': `${getFullSiteUrl('/#organization')}`,
    name: settings.brandName || 'Arfan Digital Zone',
    url: getFullSiteUrl('/'),
    logo: getFullSiteUrl('/favicon.svg'),
    image: getFullSiteUrl(settings.heroPhotoUrl || '/images/arfan-hero.jpg'),
    description:
      settings.tagline ||
      'Helping Businesses Grow Through Facebook Marketing & Social Media Advertising.',
    email: settings.email || 'arfandigital.bd@gmail.com',
    founder: {
      '@type': 'Person',
      name: settings.ownerName || 'Md Arfan Uddin Sheikh',
    },
    areaServed: [
      {
        '@type': 'Country',
        name: 'Bangladesh',
      },
      {
        '@type': 'AdministrativeArea',
        name: 'Worldwide',
      },
    ],
    sameAs: sameAsLinks,
    priceRange: 'Custom Quotes on Inquiry',
  };
}

/**
 * JSON-LD Generator: Case Study Article schema for Portfolio Detail pages
 */
export function buildCaseStudyJsonLd(project: PortfolioProject, settings: SiteSettings) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': getFullSiteUrl(`/portfolio/${project.slug}`),
    headline: project.title,
    description: project.summary,
    url: getFullSiteUrl(`/portfolio/${project.slug}`),
    image:
      project.coverImageUrl && !project.coverImageUrl.startsWith('[')
        ? project.coverImageUrl.startsWith('http')
          ? project.coverImageUrl
          : getFullSiteUrl(project.coverImageUrl)
        : getFullSiteUrl('/images/arfan-hero.jpg'),
    author: {
      '@type': 'Person',
      name: settings.ownerName || 'Md Arfan Uddin Sheikh',
      url: getFullSiteUrl('/about'),
    },
    publisher: {
      '@type': 'Organization',
      name: settings.brandName || 'Arfan Digital Zone',
      logo: {
        '@type': 'ImageObject',
        url: getFullSiteUrl('/favicon.svg'),
      },
    },
    about: {
      '@type': 'Thing',
      name: project.categoryLabel || 'Social Media Marketing Case Study',
    },
  };
}
