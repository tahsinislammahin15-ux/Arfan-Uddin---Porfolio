import { Link } from 'react-router-dom';
import { useSiteData } from '../context/SiteDataContext';

export function AdminPanelPage() {
  const { data, dataSource, isSupabaseReady, refreshData, isLoading } = useSiteData();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold text-gold-text">Admin Panel</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
          Arfan Digital Zone CMS Workspace
        </h1>
        <p className="mt-4 text-base leading-relaxed text-text-muted">
          Stage 1 foundation shell for managing portfolio projects, services, certificates, and site settings via Supabase.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-surface-border bg-surface-card p-5">
          <p className="text-xs font-medium text-text-muted">Services Loaded</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-navy-900">
            {data.services.length}
          </p>
        </div>
        <div className="rounded-lg border border-surface-border bg-surface-card p-5">
          <p className="text-xs font-medium text-text-muted">Portfolio Projects</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-navy-900">
            {data.projects.length}
          </p>
        </div>
        <div className="rounded-lg border border-surface-border bg-surface-card p-5">
          <p className="text-xs font-medium text-text-muted">Certificates</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-navy-900">
            {data.certificates.length}
          </p>
        </div>
      </div>

      <div className="mt-8 rounded-lg border border-surface-border bg-surface-card p-6">
        <h2 className="text-lg font-semibold text-navy-900">Backend Connection Summary</h2>
        <p className="mt-2 text-sm leading-relaxed text-text-muted">
          Current data mode:{' '}
          <span className="font-semibold text-navy-900">
            {dataSource === 'supabase' ? 'Supabase Live Data' : 'Verified Local Fallback Data'}
          </span>
          .{' '}
          {isSupabaseReady
            ? 'Supabase environment variables are configured.'
            : 'Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY when deploying to connect live CMS tables and admin authentication.'}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void refreshData()}
            disabled={isLoading}
            className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-md bg-navy-900 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-navy-800 disabled:opacity-60"
          >
            {isLoading ? 'Refreshing...' : 'Refresh Data'}
          </button>
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-md border border-surface-border bg-surface-bg px-5 py-2 text-sm font-semibold text-navy-900 transition-colors hover:bg-surface-muted"
          >
            Return to Public Site
          </Link>
        </div>
      </div>
    </div>
  );
}
