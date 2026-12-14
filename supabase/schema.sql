-- ==============================================================================
-- Arfan Digital Zone - Complete Idempotent Database Schema & RLS Policies
-- Deployment target: Supabase (PostgreSQL 15+)
-- Client: Md Arfan Uddin Sheikh (Brand: Arfan Digital Zone)
-- ==============================================================================

-- 1. EXTENSIONS
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- 2. ADMIN USERS TABLE (Whitelisted Admin Accounts)
create table if not exists public.admin_users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  role text not null default 'admin' check (role in ('admin', 'editor')),
  created_at timestamptz not null default now()
);

-- Helper function to check if current user is an authenticated admin
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.admin_users
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- 3. SITE SETTINGS TABLE (Single-row or editable settings)
create table if not exists public.site_settings (
  id text primary key default 'default',
  brand_name text not null default 'Arfan Digital Zone',
  owner_name text not null default 'Md Arfan Uddin Sheikh',
  role_title text not null default 'Facebook Marketing Expert & Social Media Ads Expert',
  tagline text not null default 'Helping Businesses Grow Through Facebook Marketing & Social Media Advertising',
  hero_summary text not null,
  about_short text,
  about_story jsonb not null default '[]'::jsonb,
  mission text,
  vision text,
  stats jsonb not null default '[]'::jsonb,
  email text not null default 'arfandigital.bd@gmail.com',
  telegram_handle text not null default '@dm_arfan_official',
  telegram_url text not null default 'https://t.me/dm_arfan_official',
  facebook_page_name text not null default 'Arfan Digital Zone',
  facebook_url text not null default '[placeholder_facebook_url]',
  phone text,
  whatsapp text,
  address text,
  instagram_url text,
  profile_photo_url text not null default '/images/arfan-hero.jpg',
  hero_photo_url text not null default '/images/arfan-hero.jpg',
  about_photo_url text not null default '/images/arfan-about.jpg',
  copyright_text text not null default '© 2026 Arfan Digital Zone. All rights reserved.',
  updated_at timestamptz not null default now()
);

-- 4. SERVICES TABLE
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  short_description text not null,
  deliverables jsonb not null default '[]'::jsonb,
  category text not null default 'organic-growth',
  display_order int not null default 1,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. PORTFOLIO PROJECTS TABLE
create table if not exists public.portfolio_projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  client_name text not null,
  category text not null default 'organic-growth',
  category_label text not null default 'Case Study',
  summary text not null,
  overview text not null,
  challenge text,
  strategy jsonb default '[]'::jsonb,
  key_actions jsonb not null default '[]'::jsonb,
  outcome_summary text not null,
  results text,
  metrics jsonb not null default '[]'::jsonb,
  cover_image_url text not null default '[placeholder_project_image]',
  gallery_image_urls jsonb not null default '[]'::jsonb,
  featured boolean not null default false,
  display_order int not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. CERTIFICATES TABLE
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuer text not null,
  issue_date text not null,
  status text not null default 'completed' check (status in ('completed', 'in-progress')),
  description text not null,
  credential_image_url text not null default '[placeholder_certificate_image]',
  display_order int not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. CONTACT MESSAGES / LEADS TABLE
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  is_international boolean not null default false,
  message text not null,
  service_interest text,
  ip_hash text,
  status text not null default 'new' check (status in ('new', 'read', 'archived')),
  created_at timestamptz not null default now()
);

-- 8. STORAGE BUCKET CONFIGURATION (Public Read, Admin Write, max 2MB)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  2097152, -- 2MB in bytes
  array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 2097152,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];

-- 9. ROW LEVEL SECURITY (RLS) POLICIES
alter table public.admin_users enable row level security;
alter table public.site_settings enable row level security;
alter table public.services enable row level security;
alter table public.portfolio_projects enable row level security;
alter table public.certificates enable row level security;
alter table public.contact_messages enable row level security;

-- admin_users policies
drop policy if exists "admin_users_select" on public.admin_users;
create policy "admin_users_select"
  on public.admin_users for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "admin_users_all" on public.admin_users;
create policy "admin_users_all"
  on public.admin_users for all
  using (public.is_admin());

-- site_settings policies (public read, admin write)
drop policy if exists "site_settings_public_read" on public.site_settings;
create policy "site_settings_public_read"
  on public.site_settings for select
  using (true);

drop policy if exists "site_settings_admin_write" on public.site_settings;
create policy "site_settings_admin_write"
  on public.site_settings for all
  using (public.is_admin());

-- services policies (public read, admin write)
drop policy if exists "services_public_read" on public.services;
create policy "services_public_read"
  on public.services for select
  using (true);

drop policy if exists "services_admin_write" on public.services;
create policy "services_admin_write"
  on public.services for all
  using (public.is_admin());

-- portfolio_projects policies (public read, admin write)
drop policy if exists "portfolio_projects_public_read" on public.portfolio_projects;
create policy "portfolio_projects_public_read"
  on public.portfolio_projects for select
  using (true);

drop policy if exists "portfolio_projects_admin_write" on public.portfolio_projects;
create policy "portfolio_projects_admin_write"
  on public.portfolio_projects for all
  using (public.is_admin());

-- certificates policies (public read, admin write)
drop policy if exists "certificates_public_read" on public.certificates;
create policy "certificates_public_read"
  on public.certificates for select
  using (true);

drop policy if exists "certificates_admin_write" on public.certificates;
create policy "certificates_admin_write"
  on public.certificates for all
  using (public.is_admin());

-- contact_messages policies (public can insert lead, admin can select/update/delete)
drop policy if exists "contact_messages_public_insert" on public.contact_messages;
create policy "contact_messages_public_insert"
  on public.contact_messages for insert
  with check (true);

drop policy if exists "contact_messages_admin_manage" on public.contact_messages;
create policy "contact_messages_admin_manage"
  on public.contact_messages for all
  using (public.is_admin());

-- Storage policies for 'media' bucket
drop policy if exists "media_public_read" on storage.objects;
create policy "media_public_read"
  on storage.objects for select
  using (bucket_id = 'media');

drop policy if exists "media_admin_upload" on storage.objects;
create policy "media_admin_upload"
  on storage.objects for insert
  with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "media_admin_update" on storage.objects;
create policy "media_admin_update"
  on storage.objects for update
  using (bucket_id = 'media' and public.is_admin());

drop policy if exists "media_admin_delete" on storage.objects;
create policy "media_admin_delete"
  on storage.objects for delete
  using (bucket_id = 'media' and public.is_admin());

-- 10. AUTH TRIGGER TO AUTO-PROVISION WHITELISTED ADMIN
-- Configured whitelisted admin email
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  whitelisted_admin_email text := 'arfandigital.bd@gmail.com';
begin
  -- Automatically whitelist owner on registration or Google OAuth login
  if lower(trim(new.email)) = lower(whitelisted_admin_email) then
    insert into public.admin_users (id, email, role)
    values (new.id, new.email, 'admin')
    on conflict (id) do update set
      email = excluded.email,
      role = 'admin';
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert or update on auth.users
  for each row execute function public.handle_new_auth_user();

-- 11. SEED DATA (Exact Verified Client Facts)
-- Seed site settings
insert into public.site_settings (
  id,
  brand_name,
  owner_name,
  role_title,
  tagline,
  hero_summary,
  about_short,
  about_story,
  mission,
  vision,
  stats,
  email,
  telegram_handle,
  telegram_url,
  facebook_page_name,
  facebook_url,
  profile_photo_url,
  hero_photo_url,
  about_photo_url,
  copyright_text
) values (
  'default',
  'Arfan Digital Zone',
  'Md Arfan Uddin Sheikh',
  'Facebook Marketing Expert & Social Media Ads Expert',
  'Helping Businesses Grow Through Facebook Marketing & Social Media Advertising',
  'Focused on measurable Facebook page growth, professional business page setup, and targeted social media ad campaigns built to reach the right audience.',
  'I am Md Arfan Uddin Sheikh, Facebook Marketing & Social Media Ads Specialist and founder of Arfan Digital Zone. I help businesses build professional page foundations, grow engaged organic audiences, and manage targeted advertising campaigns that turn attention into inquiries.',
  '[
    "Arfan Digital Zone was founded by Md Arfan Uddin Sheikh with a focused mission: helping businesses turn their Facebook presence into an active engine for growth. As a dedicated Freelancer and Digital Marketer, I specialize in Facebook Marketing and Social Media Advertising tailored for small businesses, online shops, and ambitious entrepreneurs across Bangladesh and internationally.",
    "My approach is rooted in real, verifiable execution. On my personal Facebook profile, I tested organic reach techniques and audience retention habits to scale my followers from 6.3K to 10K. Applying these principles to client brand building, I led the Facebook marketing execution for Asbab Shop, scaling their business page from 146 followers to 6.9K engaged followers.",
    "Beyond organic audience development, I construct professional, conversion-ready Facebook business page setups that build immediate credibility with prospective customers, and manage targeted social media ad campaigns structured to reach the right buyers without wasting ad spend.",
    "To continually elevate campaign strategy and technical precision, I completed the formal Facebook Marketing Course at MOS IT BD on 25 May 2026. I am also currently undertaking advanced Ad Expert training, ensuring client campaigns benefit from the latest paid media algorithms and audience targeting practices."
  ]'::jsonb,
  'To help small businesses, online shops, and entrepreneurs build a credible digital presence on Facebook and generate real customer inquiries through disciplined, ROI-focused social media marketing and advertising.',
  'To establish Arfan Digital Zone as a trusted digital marketing partner recognized for transparent execution, measurable audience growth, and high-impact social media ad campaigns across Bangladesh and internationally.',
  '[
    {"id": "stat-personal-profile", "label": "Personal Facebook Profile", "value": "6.3K → 10K Followers", "context": "Organic growth milestone"},
    {"id": "stat-asbab-shop", "label": "Asbab Shop Business Page", "value": "146 → 6.9K Followers", "context": "Verified page scaling"},
    {"id": "stat-ads-campaigns", "label": "Social Media Ads Campaigns", "value": "3+ Projects", "context": "Targeted campaign management"}
  ]'::jsonb,
  'arfandigital.bd@gmail.com',
  '@dm_arfan_official',
  'https://t.me/dm_arfan_official',
  'Arfan Digital Zone',
  '[placeholder_facebook_url]',
  '/images/arfan-hero.jpg',
  '/images/arfan-hero.jpg',
  '/images/arfan-about.jpg',
  '© 2026 Arfan Digital Zone. All rights reserved.'
) on conflict (id) do nothing;

-- Seed services (NO PRICES)
insert into public.services (slug, title, short_description, deliverables, category, display_order, is_active)
values
(
  'facebook-page-setup-optimization',
  'Facebook Page Setup & Optimization',
  'End-to-end creation, structure configuration, and visual branding of Facebook business pages, ensuring your brand establishes immediate credibility and is fully prepared for customer inquiries and paid ads.',
  '["Complete business page creation & categorization", "Profile branding, cover layout & bio positioning", "Action button (CTA) & direct messaging setup", "Initial tab structure and ad account readiness alignment"]'::jsonb,
  'page-setup',
  1,
  true
),
(
  'facebook-page-growth-strategy',
  'Facebook Page Growth Strategy',
  'Data-backed organic growth frameworks, content pacing, and audience engagement practices designed to build authentic followers and enhance brand visibility without vanity inflation.',
  '["Comprehensive current page & audience audit", "Custom organic reach and content roadmap", "Follower engagement & consistency recommendations", "Milestone tracking with transparent growth metrics"]'::jsonb,
  'organic-growth',
  2,
  true
),
(
  'social-media-ads-campaign-management',
  'Social Media Ads & Campaign Management',
  'Full-funnel paid Facebook and social media advertising campaigns designed to reach targeted prospective buyers, generate measurable leads, and maximize return on ad spend.',
  '["Campaign objective & audience persona definition", "Interest, demographic & placement targeting setup", "Ad copy formatting, creative review & campaign launch", "Ongoing performance monitoring, pacing & optimization"]'::jsonb,
  'ads-campaign',
  3,
  true
),
(
  'online-presence-consultation',
  'Online Presence Consultation',
  'One-on-one strategic advisory sessions for small business owners and online entrepreneurs seeking direct clarity on Facebook marketing, page positioning, and advertising budgets.',
  '["Detailed evaluation of your existing social footprint", "Actionable positioning & messaging recommendations", "Paid advertising budget & funnel viability roadmap", "Direct Q&A tailored to your specific business challenges"]'::jsonb,
  'consultation',
  4,
  true
)
on conflict (slug) do nothing;

-- Seed portfolio projects
insert into public.portfolio_projects (
  slug, title, client_name, category, category_label, summary, overview, challenge, strategy, key_actions, outcome_summary, results, metrics, cover_image_url, gallery_image_urls, featured, display_order
) values
(
  'personal-profile-growth',
  'Personal Profile Growth',
  'Md Arfan Uddin Sheikh',
  'organic-growth',
  'Page Growth',
  'Built and scaled a personal Facebook creator profile from 6.3K followers to 10K followers using consistent organic growth techniques and audience engagement.',
  'Demonstrated hands-on audience growth directly on a personal Facebook profile, testing hook formulas, algorithmic engagement loops, and consistent value delivery to scale beyond the 10K follower milestone.',
  'Breaking past an initial plateau at 6.3K followers where organic reach had slowed down, without resorting to paid post boosting or unengaged vanity tactics.',
  '["Restructured profile bio, positioning statement, and featured content for immediate credibility", "Implemented a disciplined publishing cadence centered on practical digital marketing education and actionable advice", "Fostered genuine two-way community interactions across relevant creator and entrepreneur networks", "Analyzed post reach patterns weekly to double down on high-performing topics and formats"]'::jsonb,
  '["Optimized personal creator profile for high-conversion discoverability", "Published consistent value-driven marketing content with engaging conversational hooks", "Engaged proactively in targeted communities to spark inbound profile visits"]'::jsonb,
  'Achieved verified milestone growth from 6.3K to 10K authentic followers with sustained organic interaction.',
  'Reached 10K genuine followers starting from 6.3K followers, significantly increasing profile interaction and generating inbound client inquiries organically.',
  '[{"label": "Follower Growth", "beforeValue": "6.3K", "afterValue": "10K Followers", "context": "Personal profile milestone"}]'::jsonb,
  '[placeholder_personal_profile_growth_image]',
  '["[placeholder_personal_profile_growth_image]"]'::jsonb,
  true,
  1
),
(
  'asbab-shop-page-growth',
  'Asbab Shop Page Growth',
  'Asbab Shop',
  'organic-growth',
  'Page Growth',
  'Scaled the Asbab Shop Facebook business page from 146 followers to 6.9K followers through consistent Facebook marketing and commercial page optimization.',
  'Asbab Shop needed to grow from an early-stage Facebook business page with limited reach into a trusted commercial destination that prospective customers recognize and engage with.',
  'Starting with only 146 followers, the page struggled with minimal brand awareness, sporadic engagement, and zero structured post scheduling.',
  '["Restructured complete page branding, description, product categories, and call-to-action buttons for commercial trust", "Created a steady posting schedule highlighting product utility, customer reviews, and clear contact instructions", "Leveraged localized interest targeting and active message responsiveness to improve Facebook algorithm ranking", "Monitored follower retention and audience sentiment to refine content topics week over week"]'::jsonb,
  '["Redesigned page presentation and category tags for optimal mobile discoverability", "Executed structured content strategy focused on commercial product appeal and consistency", "Maintained fast response times and active follower interaction to boost page quality score"]'::jsonb,
  'Grew the Asbab Shop Facebook page audience from 146 followers to 6.9K active followers.',
  'Scaled the page from 146 followers to 6.9K engaged followers, creating a reliable foundation for daily customer inquiries.',
  '[{"label": "Page Growth", "beforeValue": "146", "afterValue": "6.9K Followers", "context": "Verified commercial scaling"}]'::jsonb,
  '[placeholder_asbab_shop_growth_image]',
  '["[placeholder_asbab_shop_growth_image]"]'::jsonb,
  true,
  2
),
(
  'facebook-page-setup-project',
  'Facebook Page Setup Project',
  'Commercial Business Setup',
  'page-setup',
  'Page Setup',
  'End-to-end Facebook business page setup and optimization configured for brand trust, seamless customer inquiries, and paid ad account readiness.',
  'Built a complete, professionally configured Facebook business page foundation so the business could launch marketing initiatives with verified credibility.',
  'The client lacked a coherent Facebook presence, with missing business details, incorrect categorization, and no structured messaging channels to handle incoming customer leads.',
  '["Configured verified business category, location details, custom page username, and direct WhatsApp/Messenger buttons", "Formatted high-resolution profile icon and banner graphics with clear brand positioning copy", "Configured automated greeting messages and FAQ auto-responders to instantly engage visitors", "Prepared the backend page settings, role permissions, and asset connections for future ad campaigns"]'::jsonb,
  '["Configured all official business information, tabs, and direct contact call-to-action buttons", "Aligned visual assets and copywriting across mobile and desktop interfaces", "Connected business assets and verified page health for upcoming marketing activities"]'::jsonb,
  'Delivered a polished, 100% ad-ready Facebook business page setup.',
  'Completed full page launch and optimization, establishing immediate brand credibility and preparing the account for paid social campaigns.',
  '[{"label": "Page Setup", "afterValue": "100% Ad-Ready", "context": "Full branding & structure"}]'::jsonb,
  '[placeholder_page_setup_image]',
  '["[placeholder_page_setup_image]"]'::jsonb,
  true,
  3
),
(
  'social-media-ads-campaigns',
  'Social Media Ads Campaigns',
  'Paid Media Client Portfolio',
  'ads-campaign',
  'Ads Campaigns',
  'Managed 3 targeted Facebook advertising campaign projects designed to connect business offers with high-intent social media audiences.',
  'Planned, launched, and optimized three targeted Facebook ad campaign projects tailored to generate customer leads and direct inquiries efficiently.',
  'Balancing rising ad impression costs and avoiding low-intent clicks by structuring tight audience parameters and testing clear value-oriented ad hooks.',
  '["Identified high-affinity interest clusters and demographic parameters tailored to client offerings", "Structured campaign objectives around direct messaging and qualified lead capture", "Tested multiple creative formats with bold value propositions tailored for mobile newsfeeds", "Monitored frequency, cost-per-result, and budget pacing daily to prevent budget leakage"]'::jsonb,
  '["Built targeted audience segments and custom demographic filters", "Configured ad sets, creative variants, and campaign budgets", "Monitored ad pacing and refined delivery to keep cost-per-lead disciplined"]'::jsonb,
  'Executed 3 structured paid advertising campaigns with disciplined budget allocation.',
  'Delivered 3 successful campaign projects with steady customer inquiries and transparent performance tracking.',
  '[{"label": "Campaigns Managed", "afterValue": "3 Projects", "context": "Paid social media campaigns"}]'::jsonb,
  '[placeholder_ads_campaign_1_image]',
  '["[placeholder_ads_campaign_1_image]"]'::jsonb,
  true,
  4
)
on conflict (slug) do nothing;

-- Seed certificates
insert into public.certificates (title, issuer, issue_date, status, description, credential_image_url, display_order)
values
(
  'Facebook Marketing Course',
  'MOS IT BD',
  '25 May 2026',
  'completed',
  'Completed structured training in Facebook marketing strategy, business page setup, audience building, and campaign fundamentals at MOS IT BD.',
  '[placeholder_mos_it_bd_certificate_image]',
  1
),
(
  'Ad Expert Training',
  'Ongoing Professional Training',
  'Ongoing',
  'in-progress',
  'Currently advancing paid social media advertising expertise with deeper focus on campaign structure, targeting strategy, and ad performance optimization.',
  '[placeholder_ad_expert_training_image]',
  2
)
on conflict do nothing;
