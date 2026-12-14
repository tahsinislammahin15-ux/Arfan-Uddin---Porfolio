import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { fallbackSiteData } from '../data/fallbackData';
import type {
  CertificateItem,
  ContactInquiryInput,
  ContactInquiryResult,
  PortfolioProject,
  ServiceItem,
  SiteData,
  SiteSettings,
} from '../types/cms';

const rawSupabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const rawSupabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

function isValidSupabaseUrl(url: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const isSupabaseConfigured: boolean =
  isValidSupabaseUrl(rawSupabaseUrl) && rawSupabaseAnonKey.length > 0;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(rawSupabaseUrl, rawSupabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

interface SiteDataFetchResult {
  data: SiteData;
  source: 'supabase' | 'fallback';
}

export async function fetchSiteData(): Promise<SiteDataFetchResult> {
  if (!supabase) {
    return {
      data: fallbackSiteData,
      source: 'fallback',
    };
  }

  try {
    const [settingsRes, servicesRes, projectsRes, certificatesRes] = await Promise.all([
      supabase.from('site_settings').select('*').limit(1).maybeSingle(),
      supabase.from('services').select('*').eq('is_active', true).order('display_order', { ascending: true }),
      supabase.from('portfolio_projects').select('*').order('display_order', { ascending: true }),
      supabase.from('certificates').select('*').order('display_order', { ascending: true }),
    ]);

    const hasAnyLiveRecord =
      Boolean(settingsRes.data) ||
      Boolean(servicesRes.data && servicesRes.data.length > 0) ||
      Boolean(projectsRes.data && projectsRes.data.length > 0) ||
      Boolean(certificatesRes.data && certificatesRes.data.length > 0);

    if (!hasAnyLiveRecord) {
      return {
        data: fallbackSiteData,
        source: 'fallback',
      };
    }

    const mappedSettings: SiteSettings = settingsRes.data
      ? {
          id: String(settingsRes.data.id ?? fallbackSiteData.settings.id),
          brandName: String(settingsRes.data.brand_name ?? fallbackSiteData.settings.brandName),
          ownerName: String(settingsRes.data.owner_name ?? fallbackSiteData.settings.ownerName),
          roleTitle: String(settingsRes.data.role_title ?? fallbackSiteData.settings.roleTitle),
          tagline: String(settingsRes.data.tagline ?? fallbackSiteData.settings.tagline),
          heroSummary: String(settingsRes.data.hero_summary ?? fallbackSiteData.settings.heroSummary),
          email: String(settingsRes.data.email ?? fallbackSiteData.settings.email),
          telegramHandle: String(settingsRes.data.telegram_handle ?? fallbackSiteData.settings.telegramHandle),
          telegramUrl: String(settingsRes.data.telegram_url ?? fallbackSiteData.settings.telegramUrl),
          facebookPageName: String(settingsRes.data.facebook_page_name ?? fallbackSiteData.settings.facebookPageName),
          facebookUrl: String(settingsRes.data.facebook_url ?? fallbackSiteData.settings.facebookUrl),
          profilePhotoUrl: String(settingsRes.data.profile_photo_url ?? fallbackSiteData.settings.profilePhotoUrl),
          heroPhotoUrl: String(settingsRes.data.hero_photo_url ?? fallbackSiteData.settings.heroPhotoUrl),
          aboutPhotoUrl: String(settingsRes.data.about_photo_url ?? fallbackSiteData.settings.aboutPhotoUrl),
          about_short: String(settingsRes.data.about_short ?? fallbackSiteData.settings.about_short),
          aboutShort: String(settingsRes.data.about_short ?? settingsRes.data.about_short_text ?? fallbackSiteData.settings.about_short),
          about_story: Array.isArray(settingsRes.data.about_story)
            ? settingsRes.data.about_story
            : typeof settingsRes.data.about_story === 'string'
            ? [settingsRes.data.about_story]
            : fallbackSiteData.settings.about_story,
          aboutStory: Array.isArray(settingsRes.data.about_story)
            ? settingsRes.data.about_story
            : fallbackSiteData.settings.about_story,
          mission: String(settingsRes.data.mission ?? fallbackSiteData.settings.mission),
          vision: String(settingsRes.data.vision ?? fallbackSiteData.settings.vision),
          stats: Array.isArray(settingsRes.data.stats) ? settingsRes.data.stats : fallbackSiteData.settings.stats,
          copyrightText: String(settingsRes.data.copyright_text ?? fallbackSiteData.settings.copyrightText),
          updatedAt: String(settingsRes.data.updated_at ?? fallbackSiteData.settings.updatedAt),
        }
      : fallbackSiteData.settings;

    const mappedServices: ServiceItem[] =
      servicesRes.data && servicesRes.data.length > 0
        ? servicesRes.data.map((row, index) => ({
            id: String(row.id ?? `service-${index + 1}`),
            slug: String(row.slug ?? `service-${index + 1}`),
            title: String(row.title ?? ''),
            shortDescription: String(row.short_description ?? ''),
            deliverables: Array.isArray(row.deliverables) ? row.deliverables.map(String) : [],
            category: (row.category as ServiceItem['category']) ?? 'organic-growth',
            displayOrder: Number(row.display_order ?? index + 1),
            isActive: Boolean(row.is_active ?? true),
          }))
        : fallbackSiteData.services;

    const mappedProjects: PortfolioProject[] =
      projectsRes.data && projectsRes.data.length > 0
        ? projectsRes.data.map((row, index) => ({
            id: String(row.id ?? `project-${index + 1}`),
            slug: String(row.slug ?? `project-${index + 1}`),
            title: String(row.title ?? ''),
            clientName: String(row.client_name ?? ''),
            category: (row.category as PortfolioProject['category']) ?? 'organic-growth',
            categoryLabel: String(row.category_label ?? 'Case Study'),
            summary: String(row.summary ?? ''),
            overview: String(row.overview ?? ''),
            challenge: row.challenge ? String(row.challenge) : undefined,
            strategy: Array.isArray(row.strategy) ? row.strategy.map(String) : undefined,
            keyActions: Array.isArray(row.key_actions) ? row.key_actions.map(String) : [],
            outcomeSummary: String(row.outcome_summary ?? ''),
            results: row.results ? String(row.results) : undefined,
            metrics: Array.isArray(row.metrics) ? row.metrics : [],
            coverImageUrl: String(row.cover_image_url ?? '[placeholder_project_image]'),
            galleryImageUrls: Array.isArray(row.gallery_image_urls) ? row.gallery_image_urls.map(String) : [],
            featured: Boolean(row.featured ?? false),
            displayOrder: Number(row.display_order ?? index + 1),
          }))
        : fallbackSiteData.projects;

    const mappedCertificates: CertificateItem[] =
      certificatesRes.data && certificatesRes.data.length > 0
        ? certificatesRes.data.map((row, index) => ({
            id: String(row.id ?? `cert-${index + 1}`),
            title: String(row.title ?? ''),
            issuer: String(row.issuer ?? ''),
            issueDate: String(row.issue_date ?? ''),
            status: row.status === 'in-progress' ? 'in-progress' : 'completed',
            description: String(row.description ?? ''),
            credentialImageUrl: String(row.credential_image_url ?? '[placeholder_certificate_image]'),
            displayOrder: Number(row.display_order ?? index + 1),
          }))
        : fallbackSiteData.certificates;

    return {
      data: {
        settings: mappedSettings,
        about: fallbackSiteData.about,
        services: mappedServices,
        projects: mappedProjects,
        certificates: mappedCertificates,
      },
      source: 'supabase',
    };
  } catch {
    return {
      data: fallbackSiteData,
      source: 'fallback',
    };
  }
}

export async function submitContactInquiry(
  payload: ContactInquiryInput
): Promise<ContactInquiryResult> {
  if (!supabase) {
    return {
      success: true,
      mode: 'fallback',
      message:
        'Your inquiry details have been validated. Connect Supabase environment variables to store messages directly, or reach out via Email or Telegram below.',
    };
  }

  try {
    const { error } = await supabase.from('contact_inquiries').insert({
      name: payload.name.trim(),
      email: payload.email.trim(),
      business_name: payload.businessName?.trim() || null,
      service_interest: payload.serviceInterest.trim(),
      message: payload.message.trim(),
    });

    if (error) {
      return {
        success: false,
        mode: 'supabase',
        message: 'Could not save your message right now. Please contact arfandigital.bd@gmail.com directly.',
      };
    }

    return {
      success: true,
      mode: 'supabase',
      message: 'Thank you. Your inquiry has been received and Md Arfan Uddin Sheikh will respond shortly.',
    };
  } catch {
    return {
      success: false,
      mode: 'supabase',
      message: 'Unable to reach the server right now. Please reach out directly via Email or Telegram.',
    };
  }
}
