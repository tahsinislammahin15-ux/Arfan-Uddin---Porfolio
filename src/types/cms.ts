export type PortfolioCategory = 'organic-growth' | 'page-setup' | 'ads-campaign' | 'consultation';

export type CertificateStatus = 'completed' | 'in-progress';

export type DataSourceMode = 'supabase' | 'fallback';

export interface GrowthStatItem {
  id?: string;
  label: string;
  value: string;
  context?: string;
}

export interface SiteSettings {
  id: string;
  brandName: string;
  ownerName: string;
  roleTitle: string;
  tagline: string;
  heroSummary: string;
  about_short?: string;
  aboutShort?: string;
  about_story?: string[] | string;
  aboutStory?: string[] | string;
  mission?: string;
  vision?: string;
  stats?: GrowthStatItem[];
  email: string;
  telegramHandle: string;
  telegramUrl: string;
  facebookPageName: string;
  facebookUrl: string;
  phone?: string;
  whatsapp?: string;
  address?: string;
  instagramUrl?: string;
  profilePhotoUrl: string;
  heroPhotoUrl?: string;
  aboutPhotoUrl?: string;
  copyrightText: string;
  updatedAt: string;
}

export interface AboutProfile {
  headline: string;
  summary: string;
  bioParagraphs: string[];
  specialties: string[];
  trainingFocus: string;
  profileImageUrl: string;
  mission?: string;
  vision?: string;
}

export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  deliverables: string[];
  category: PortfolioCategory;
  displayOrder: number;
  isActive: boolean;
}

export interface PortfolioMetric {
  label: string;
  beforeValue?: string;
  afterValue: string;
  context?: string;
}

export interface PortfolioProject {
  id: string;
  slug: string;
  title: string;
  clientName: string;
  category: PortfolioCategory;
  categoryLabel: string;
  summary: string;
  overview: string;
  challenge?: string;
  strategy?: string[];
  keyActions: string[];
  outcomeSummary: string;
  results?: string;
  metrics: PortfolioMetric[];
  coverImageUrl: string;
  galleryImageUrls: string[];
  featured: boolean;
  displayOrder: number;
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  issueDate: string;
  status: CertificateStatus;
  description: string;
  credentialImageUrl: string;
  displayOrder: number;
}

export interface ContactInquiryInput {
  name: string;
  email: string;
  businessName?: string;
  serviceInterest: string;
  message: string;
}

export interface ContactInquiryResult {
  success: boolean;
  mode: DataSourceMode;
  message: string;
}

export interface SiteData {
  settings: SiteSettings;
  about: AboutProfile;
  services: ServiceItem[];
  projects: PortfolioProject[];
  certificates: CertificateItem[];
}

export function isPlaceholderValue(value?: string | null): boolean {
  if (!value) return true;
  const trimmed = value.trim();
  return trimmed.length === 0 || (trimmed.startsWith('[') && trimmed.endsWith(']'));
}
