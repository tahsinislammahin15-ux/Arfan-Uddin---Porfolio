import { useState, type FormEvent } from 'react';
import { Lock, Mail, ShieldAlert, Sparkles, UserCheck } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';

interface AdminAuthProps {
  onAuthenticated: (email: string) => void;
  onEnterDemoMode?: () => void;
  unauthorizedUser?: { email: string } | null;
  onSignOut?: () => void;
}

export function AdminAuth({
  onAuthenticated,
  onEnterDemoMode,
  unauthorizedUser,
  onSignOut,
}: AdminAuthProps) {
  const [tab, setTab] = useState<'signin' | 'register'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  // Handle unauthorized account logged in
  if (unauthorizedUser) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-red-500/40 bg-surface-card p-8 shadow-xl text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h2 className="mt-4 text-2xl font-bold text-navy-900">Access Restricted</h2>
        <p className="mt-2 text-sm text-text-muted">
          Logged in as <strong className="text-navy-950">{unauthorizedUser.email}</strong>.
        </p>
        <p className="mt-2 text-xs leading-relaxed text-red-600">
          This account is not registered in the <code>admin_users</code> whitelist. Only authorized administrators (such as <code>arfandigital.bd@gmail.com</code>) can manage Arfan Digital Zone.
        </p>
        <div className="mt-6 flex flex-col gap-2">
          {onSignOut ? (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800"
            >
              Sign Out & Switch Account
            </button>
          ) : null}
          {onEnterDemoMode ? (
            <button
              type="button"
              onClick={onEnterDemoMode}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-surface-border bg-surface-bg px-5 py-2.5 text-sm font-semibold text-navy-900 hover:bg-surface-muted"
            >
              Enter Preview Demo Mode
            </button>
          ) : null}
        </div>
      </div>
    );
  }

  const handleEmailAuth = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage('');
    setInfoMessage('');

    if (!isSupabaseConfigured || !supabase) {
      if (onEnterDemoMode) {
        onEnterDemoMode();
      }
      return;
    }

    setLoading(true);

    if (tab === 'signin') {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      setLoading(false);

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      if (data.user?.email) {
        onAuthenticated(data.user.email);
      }
    } else {
      // Register
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/admin`,
        },
      });

      setLoading(false);

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      if (data.session) {
        if (data.user?.email) onAuthenticated(data.user.email);
      } else {
        setInfoMessage(
          'Registration request submitted! Please check your email to confirm your account, then sign in.'
        );
      }
    }
  };

  const handleGoogleOAuth = async () => {
    setErrorMessage('');
    if (!isSupabaseConfigured || !supabase) {
      if (onEnterDemoMode) onEnterDemoMode();
      return;
    }

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/admin`,
        },
      });
      if (error) setErrorMessage(error.message);
    } catch {
      setErrorMessage('Google Sign-In failed to initialize.');
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-surface-border bg-surface-card p-6 sm:p-8 shadow-xl">
      <div className="text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-navy-950 text-gold-500 shadow-inner">
          <Lock className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-navy-900">
          Admin Portal Gate
        </h1>
        <p className="mt-1 text-xs text-text-muted">
          Arfan Digital Zone Content Management System
        </p>
      </div>

      {/* Tabs: Sign In vs First-Time Owner Register */}
      <div className="mt-6 flex rounded-lg border border-surface-border bg-surface-bg p-1 text-xs font-semibold">
        <button
          type="button"
          onClick={() => {
            setTab('signin');
            setErrorMessage('');
          }}
          className={`flex-1 rounded-md py-2 transition-all ${
            tab === 'signin'
              ? 'bg-navy-950 text-white shadow-sm'
              : 'text-text-muted hover:text-navy-900'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setTab('register');
            setErrorMessage('');
          }}
          className={`flex-1 rounded-md py-2 transition-all ${
            tab === 'register'
              ? 'bg-navy-950 text-white shadow-sm'
              : 'text-text-muted hover:text-navy-900'
          }`}
        >
          First-Time Register
        </button>
      </div>

      {/* Google OAuth Button */}
      <div className="mt-6">
        <button
          type="button"
          onClick={handleGoogleOAuth}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-3 rounded-lg border border-surface-border bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 shadow-sm transition-all hover:bg-slate-50 hover:border-slate-400"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span>Continue with Google</span>
        </button>
      </div>

      <div className="relative my-6 flex items-center justify-center">
        <div className="w-full border-t border-surface-border" />
        <span className="absolute bg-surface-card px-3 text-xs uppercase tracking-wider text-text-muted">
          Or with email
        </span>
      </div>

      {/* Email / Password Form */}
      <form onSubmit={handleEmailAuth} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-navy-900">Email Address</label>
          <div className="relative mt-1">
            <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-text-muted" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="arfandigital.bd@gmail.com"
              className="block min-h-[44px] w-full rounded-lg border border-surface-border bg-surface-bg pl-9 pr-3.5 text-sm text-text-primary focus:border-navy-900 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-navy-900">Password</label>
          <div className="relative mt-1">
            <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-text-muted" />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="block min-h-[44px] w-full rounded-lg border border-surface-border bg-surface-bg pl-9 pr-3.5 text-sm text-text-primary focus:border-navy-900 focus:outline-none"
            />
          </div>
          {tab === 'register' ? (
            <p className="mt-1 text-[11px] text-text-muted">
              Must be at least 6 characters. Whitelisted email: <code>arfandigital.bd@gmail.com</code>.
            </p>
          ) : null}
        </div>

        {errorMessage ? (
          <div className="rounded-lg bg-red-50 p-3 text-xs font-medium text-red-700">
            {errorMessage}
          </div>
        ) : null}

        {infoMessage ? (
          <div className="rounded-lg bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
            {infoMessage}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-gold-500 px-4 py-2.5 text-sm font-semibold text-navy-950 shadow-md transition-colors hover:bg-gold-600 disabled:opacity-60"
        >
          {loading ? 'Authenticating...' : tab === 'signin' ? 'Sign In to Dashboard' : 'Create Admin Account'}
        </button>
      </form>

      {/* Preview Demo Mode Button */}
      {onEnterDemoMode ? (
        <div className="mt-6 border-t border-surface-border pt-5 text-center">
          <p className="text-xs text-text-muted mb-2">
            {!isSupabaseConfigured
              ? 'Supabase environment variables are currently unconfigured.'
              : 'Testing admin features in evaluation preview?'}
          </p>
          <button
            type="button"
            onClick={onEnterDemoMode}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-gold-500/40 bg-gold-soft px-4 py-2 text-xs font-semibold text-navy-950 transition-colors hover:bg-gold-500/20"
          >
            <Sparkles className="h-4 w-4 text-gold-text" />
            <span>Enter Preview Demo Admin Mode</span>
          </button>
        </div>
      ) : null}

      <div className="mt-6 flex items-center justify-center gap-1.5 text-[11px] text-text-muted">
        <UserCheck className="h-3.5 w-3.5 text-gold-text" />
        <span>Owner whitelist verification enforced by backend RLS</span>
      </div>
    </div>
  );
}
