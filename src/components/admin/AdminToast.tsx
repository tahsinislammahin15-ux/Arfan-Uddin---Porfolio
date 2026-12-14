import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export interface ToastNotice {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface AdminToastProps {
  toasts: ToastNotice[];
  onDismiss: (id: string) => void;
}

export function AdminToast({ toasts, onDismiss }: AdminToastProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-start gap-3 rounded-xl p-4 shadow-xl border backdrop-blur-md transition-all ${
            toast.type === 'success'
              ? 'bg-navy-950/95 border-emerald-500/50 text-white'
              : toast.type === 'error'
              ? 'bg-navy-950/95 border-red-500/50 text-white'
              : 'bg-navy-950/95 border-gold-500/50 text-white'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
          ) : toast.type === 'error' ? (
            <AlertCircle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
          ) : (
            <Info className="h-5 w-5 text-gold-400 shrink-0 mt-0.5" />
          )}

          <p className="text-xs sm:text-sm flex-1 leading-snug">{toast.message}</p>

          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            className="text-slate-400 hover:text-white shrink-0 p-0.5"
            aria-label="Dismiss toast"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
