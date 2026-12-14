import { AlertTriangle, CheckCircle, Code, Eye, RefreshCw } from 'lucide-react';

interface SetupNeededScreenProps {
  onContinueDemo: () => void;
}

export function SetupNeededScreen({ onContinueDemo }: SetupNeededScreenProps) {
  return (
    <div className="min-h-screen bg-navy-950 text-white flex flex-col justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-2xl">
        {/* Branded Card Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-gold-500/10 px-3.5 py-1 text-xs font-semibold text-gold-400">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            <span>Arfan Digital Zone • Configuration Required</span>
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Setup Needed: Edit <span className="text-gold-400 font-mono">config.js</span>
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
            Your website files are uploaded and running. To enable live Supabase database sync, lead capturing, and the Admin CMS, fill in your public credentials in <code className="text-gold-300 bg-navy-900 px-1.5 py-0.5 rounded font-mono text-xs">config.js</code>.
          </p>
        </div>

        {/* Step-by-Step Instructions Card */}
        <div className="rounded-2xl border border-navy-800 bg-navy-900/80 p-6 sm:p-8 shadow-xl backdrop-blur-xs space-y-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-gold-400">
            3-Step Quick Setup (No Rebuilding Needed)
          </h2>

          <ol className="space-y-4 text-xs sm:text-sm text-slate-300">
            <li className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold-500 text-navy-950 font-bold text-xs">
                1
              </span>
              <div>
                <strong className="text-white">Open cPanel File Manager:</strong> Navigate to your site root (usually <code className="bg-navy-950 px-1 py-0.5 rounded font-mono text-slate-200">public_html</code>).
              </div>
            </li>

            <li className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold-500 text-navy-950 font-bold text-xs">
                2
              </span>
              <div>
                <strong className="text-white">Edit config.js:</strong> Right-click <code className="bg-navy-950 px-1 py-0.5 rounded font-mono text-slate-200">config.js</code> and select <strong className="text-white">Edit</strong> (or Code Editor).
              </div>
            </li>

            <li className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold-500 text-navy-950 font-bold text-xs">
                3
              </span>
              <div>
                <strong className="text-white">Paste your Supabase credentials:</strong> Copy the Project URL and <code className="bg-navy-950 px-1 py-0.5 rounded font-mono text-slate-200">anon</code> public API key from your Supabase Dashboard (<span className="text-slate-400">Project Settings &gt; API</span>).
              </div>
            </li>
          </ol>

          {/* Code Illustration */}
          <div className="rounded-xl border border-navy-800 bg-navy-950 p-4 font-mono text-xs text-slate-300 space-y-1 overflow-x-auto">
            <div className="flex items-center gap-2 text-slate-500 text-[11px] pb-1 border-b border-navy-800">
              <Code className="h-3.5 w-3.5 text-gold-500" />
              <span>public/config.js preview</span>
            </div>
            <pre className="pt-2 text-slate-300 leading-relaxed">
{`window.APP_CONFIG = {
  SUPABASE_URL: "https://your-project.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOi...",
  SITE_URL: "https://arfandigitalzone.com",
  GA4_ID: ""
};`}
            </pre>
          </div>

          {/* Security Guarantee */}
          <div className="flex items-start gap-3 rounded-lg border border-emerald-500/20 bg-emerald-950/20 p-3.5 text-xs text-emerald-300">
            <CheckCircle className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
            <span>
              <strong>Security Rule:</strong> Only public values belong in <code className="font-mono">config.js</code>. Never use or paste the Supabase <code className="font-mono">service_role</code> secret key anywhere.
            </span>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-gold-500 px-6 py-2.5 text-xs sm:text-sm font-semibold text-navy-950 shadow-md transition-colors hover:bg-gold-600 cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Reload Page (Check config.js)</span>
            </button>

            <button
              type="button"
              onClick={onContinueDemo}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-700 bg-navy-800 px-4 py-2.5 text-xs sm:text-sm font-medium text-slate-200 transition-colors hover:border-gold-500/60 hover:text-white cursor-pointer"
            >
              <Eye className="h-4 w-4 text-gold-400" />
              <span>Explore in Preview Mode (Demo Data)</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <p className="mt-8 text-center text-xs text-slate-500">
          Md Arfan Uddin Sheikh • Facebook Marketing Expert & Social Media Ads Expert
        </p>
      </div>
    </div>
  );
}
