import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Briefcase,
  ExternalLink,
  Layers,
  LogOut,
  Mail,
  RefreshCw,
  Settings,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { AdminAuth } from '../components/admin/AdminAuth';
import { AdminToast, type ToastNotice } from '../components/admin/AdminToast';
import { MessagesTab } from '../components/admin/MessagesTab';
import { SiteSettingsTab } from '../components/admin/SiteSettingsTab';
import { ServicesTab } from '../components/admin/ServicesTab';
import { PortfolioTab } from '../components/admin/PortfolioTab';
import { CertificatesTab } from '../components/admin/CertificatesTab';
import { ContactSettingsTab } from '../components/admin/ContactSettingsTab';
import { SeoHead } from '../components/SeoHead';

type AdminTab = 'messages' | 'settings' | 'services' | 'portfolio' | 'certificates' | 'contact';

export function AdminPage() {
  const { data, dataSource, refreshData, isLoading } = useSiteData();

  // Auth state
  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(null);
  const [unauthorizedUser, setUnauthorizedUser] = useState<{ email: string } | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Active navigation tab
  const [activeTab, setActiveTab] = useState<AdminTab>('messages');

  // Toasts
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  const addToast = useCallback((type: 'success' | 'error' | 'info', message: string) => {
    const newToast: ToastNotice = {
      id: `toast-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      type,
      message,
    };
    setToasts((prev) => [...prev, newToast]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== newToast.id));
    }, 4500);
  }, []);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Check initial Supabase auth session
  useEffect(() => {
    let isMounted = true;

    async function checkSession() {
      if (!isSupabaseConfigured || !supabase) {
        if (isMounted) {
          // If demo was already activated in localStorage
          const savedDemo = localStorage.getItem('arfan_admin_demo_active');
          if (savedDemo === 'true') {
            setIsDemoMode(true);
            setCurrentUserEmail('demo.admin@arfandigital.com');
          }
          setCheckingAuth(false);
        }
        return;
      }

      try {
        const { data: sessionData } = await supabase.auth.getSession();
        const user = sessionData?.session?.user;

        if (user && user.email) {
          // Verify with admin_users table
          const { data: adminRow } = await supabase
            .from('admin_users')
            .select('role, is_active')
            .eq('id', user.id)
            .maybeSingle();

          if (adminRow && adminRow.is_active) {
            if (isMounted) {
              setCurrentUserEmail(user.email);
              setUnauthorizedUser(null);
            }
          } else {
            // Not whitelisted admin
            if (isMounted) {
              setUnauthorizedUser({ email: user.email });
              setCurrentUserEmail(null);
            }
          }
        }
      } catch {
        // Network / session check error
      } finally {
        if (isMounted) setCheckingAuth(false);
      }
    }

    void checkSession();

    // Listen to auth changes
    let authSubscription: { unsubscribe: () => void } | null = null;
    if (isSupabaseConfigured && supabase) {
      const { data: sub } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (!isMounted) return;
        if (event === 'SIGNED_OUT') {
          setCurrentUserEmail(null);
          setUnauthorizedUser(null);
        } else if (session?.user?.email) {
          const user = session.user;
          const userEmail = session.user.email;
          const { data: adminRow } = await supabase!
            .from('admin_users')
            .select('role, is_active')
            .eq('id', user.id)
            .maybeSingle();

          if (adminRow && adminRow.is_active) {
            setCurrentUserEmail(userEmail);
            setUnauthorizedUser(null);
          } else {
            setUnauthorizedUser({ email: userEmail });
            setCurrentUserEmail(null);
          }
        }
      });
      authSubscription = sub.subscription;
    }

    return () => {
      isMounted = false;
      if (authSubscription) authSubscription.unsubscribe();
    };
  }, []);

  const handleAuthenticated = (email: string) => {
    setCurrentUserEmail(email);
    setUnauthorizedUser(null);
    addToast('success', `Signed in as ${email}`);
  };

  const handleEnterDemoMode = () => {
    setIsDemoMode(true);
    setCurrentUserEmail('preview.demo@arfandigital.com');
    setUnauthorizedUser(null);
    try {
      localStorage.setItem('arfan_admin_demo_active', 'true');
    } catch {
      // Ignore
    }
    addToast('info', 'Entered Preview Demo Admin Mode. Edits persist locally in your session.');
  };

  const handleSignOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setIsDemoMode(false);
    setCurrentUserEmail(null);
    setUnauthorizedUser(null);
    try {
      localStorage.removeItem('arfan_admin_demo_active');
    } catch {
      // Ignore
    }
    addToast('info', 'Signed out of Admin Panel.');
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <SeoHead
          title="Admin Portal | Arfan Digital Zone"
          description="Content Management System for Arfan Digital Zone."
          noindex={true}
        />
        <div className="flex items-center gap-3 rounded-xl border border-surface-border bg-surface-card px-6 py-4 shadow-sm">
          <RefreshCw className="h-5 w-5 animate-spin text-gold-text" />
          <span className="text-xs font-semibold text-navy-900">Verifying admin session...</span>
        </div>
      </div>
    );
  }

  // If not logged in and not in demo mode, show Auth Gate
  if (!currentUserEmail && !isDemoMode) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <SeoHead
          title="Admin Portal | Arfan Digital Zone"
          description="Content Management System for Arfan Digital Zone."
          noindex={true}
        />
        <AdminToast toasts={toasts} onDismiss={dismissToast} />
        <AdminAuth
          onAuthenticated={handleAuthenticated}
          onEnterDemoMode={handleEnterDemoMode}
          unauthorizedUser={unauthorizedUser}
          onSignOut={handleSignOut}
        />
      </div>
    );
  }

  // Dashboard Metrics
  const activeServicesCount = data.services.filter((s) => s.isActive).length;
  const portfolioCount = data.projects.length;
  const certsCount = data.certificates.length;

  return (
    <div className="min-h-screen bg-surface-bg pb-16">
      <SeoHead
        title="Admin Portal | Arfan Digital Zone"
        description="Content Management System for Arfan Digital Zone."
        noindex={true}
      />
      <AdminToast toasts={toasts} onDismiss={dismissToast} />

      {/* Top Admin App Bar */}
      <header className="border-b border-navy-900/10 bg-navy-950 text-white shadow-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold-500 font-bold text-navy-950 shadow-inner">
              ADZ
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold tracking-tight text-white">Arfan Digital Zone</span>
                <span className="rounded bg-gold-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold-400 border border-gold-500/30">
                  CMS Portal
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Logged in: <strong className="text-slate-200">{currentUserEmail}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {isDemoMode ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-gold-500/20 border border-gold-500/40 px-2.5 py-1 text-xs font-semibold text-gold-300">
                <Sparkles className="h-3.5 w-3.5 text-gold-400" />
                <span>Preview Mode</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/20 border border-emerald-500/40 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                <span>Supabase Live</span>
              </span>
            )}

            <button
              type="button"
              onClick={() => void refreshData()}
              disabled={isLoading}
              title="Refresh data from database"
              aria-label="Refresh data from database"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-gold-500"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="View live public site in new tab"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-gold-500"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">View Site</span>
            </Link>

            <button
              type="button"
              onClick={handleSignOut}
              aria-label="Sign out of admin portal"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/20 focus-visible:ring-2 focus-visible:ring-red-400"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        {/* Quick Stats Strip */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-4 mb-6">
          <div className="rounded-xl border border-surface-border bg-surface-card p-4 shadow-xs">
            <div className="flex items-center justify-between text-text-muted">
              <span className="text-xs font-medium">Inquiries & Leads</span>
              <Mail className="h-4 w-4 text-gold-text" />
            </div>
            <p className="mt-1.5 text-2xl font-bold tabular-nums text-navy-900">
              Live Inbox
            </p>
            <p className="text-[11px] text-text-muted mt-0.5">Click Messages tab to inspect</p>
          </div>

          <div className="rounded-xl border border-surface-border bg-surface-card p-4 shadow-xs">
            <div className="flex items-center justify-between text-text-muted">
              <span className="text-xs font-medium">Active Services</span>
              <Layers className="h-4 w-4 text-gold-text" />
            </div>
            <p className="mt-1.5 text-2xl font-bold tabular-nums text-navy-900">
              {activeServicesCount}
            </p>
            <p className="text-[11px] text-text-muted mt-0.5">Zero public pricing shown</p>
          </div>

          <div className="rounded-xl border border-surface-border bg-surface-card p-4 shadow-xs">
            <div className="flex items-center justify-between text-text-muted">
              <span className="text-xs font-medium">Case Studies</span>
              <Briefcase className="h-4 w-4 text-gold-text" />
            </div>
            <p className="mt-1.5 text-2xl font-bold tabular-nums text-navy-900">
              {portfolioCount}
            </p>
            <p className="text-[11px] text-text-muted mt-0.5">Verified follower milestones</p>
          </div>

          <div className="rounded-xl border border-surface-border bg-surface-card p-4 shadow-xs">
            <div className="flex items-center justify-between text-text-muted">
              <span className="text-xs font-medium">Certificates</span>
              <Award className="h-4 w-4 text-gold-text" />
            </div>
            <p className="mt-1.5 text-2xl font-bold tabular-nums text-navy-900">
              {certsCount}
            </p>
            <p className="text-[11px] text-text-muted mt-0.5">MOS IT BD & ongoing training</p>
          </div>
        </div>

        {/* Tab Navigation Navigation Pills */}
        <div className="flex overflow-x-auto border-b border-surface-border pb-px mb-6 scrollbar-none">
          <div role="tablist" aria-label="Admin CMS sections" className="flex gap-2 min-w-max">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'messages'}
              onClick={() => setActiveTab('messages')}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all focus-visible:ring-2 focus-visible:ring-gold-500 ${
                activeTab === 'messages'
                  ? 'bg-navy-950 text-white shadow-sm'
                  : 'text-text-muted hover:bg-surface-card hover:text-navy-900'
              }`}
            >
              <Mail className="h-4 w-4" />
              <span>Messages & Leads</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'settings'}
              onClick={() => setActiveTab('settings')}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all focus-visible:ring-2 focus-visible:ring-gold-500 ${
                activeTab === 'settings'
                  ? 'bg-navy-950 text-white shadow-sm'
                  : 'text-text-muted hover:bg-surface-card hover:text-navy-900'
              }`}
            >
              <Settings className="h-4 w-4" />
              <span>Site Copy & About</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'services'}
              onClick={() => setActiveTab('services')}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all focus-visible:ring-2 focus-visible:ring-gold-500 ${
                activeTab === 'services'
                  ? 'bg-navy-950 text-white shadow-sm'
                  : 'text-text-muted hover:bg-surface-card hover:text-navy-900'
              }`}
            >
              <Layers className="h-4 w-4" />
              <span>Services</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'portfolio'}
              onClick={() => setActiveTab('portfolio')}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all focus-visible:ring-2 focus-visible:ring-gold-500 ${
                activeTab === 'portfolio'
                  ? 'bg-navy-950 text-white shadow-sm'
                  : 'text-text-muted hover:bg-surface-card hover:text-navy-900'
              }`}
            >
              <Briefcase className="h-4 w-4" />
              <span>Portfolio & Case Studies</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'certificates'}
              onClick={() => setActiveTab('certificates')}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all focus-visible:ring-2 focus-visible:ring-gold-500 ${
                activeTab === 'certificates'
                  ? 'bg-navy-950 text-white shadow-sm'
                  : 'text-text-muted hover:bg-surface-card hover:text-navy-900'
              }`}
            >
              <Award className="h-4 w-4" />
              <span>Certificates & Training</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'contact'}
              onClick={() => setActiveTab('contact')}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all focus-visible:ring-2 focus-visible:ring-gold-500 ${
                activeTab === 'contact'
                  ? 'bg-navy-950 text-white shadow-sm'
                  : 'text-text-muted hover:bg-surface-card hover:text-navy-900'
              }`}
            >
              <Mail className="h-4 w-4" />
              <span>Contact & Social Links</span>
            </button>
          </div>
        </div>

        {/* Tab Content Panes */}
        <div className="rounded-2xl border border-surface-border bg-surface-card p-6 sm:p-8 shadow-xs">
          {activeTab === 'messages' && <MessagesTab onNotify={addToast} />}
          {activeTab === 'settings' && <SiteSettingsTab onNotify={addToast} />}
          {activeTab === 'services' && <ServicesTab onNotify={addToast} />}
          {activeTab === 'portfolio' && <PortfolioTab onNotify={addToast} />}
          {activeTab === 'certificates' && <CertificatesTab onNotify={addToast} />}
          {activeTab === 'contact' && <ContactSettingsTab onNotify={addToast} />}
        </div>
      </div>
    </div>
  );
}
