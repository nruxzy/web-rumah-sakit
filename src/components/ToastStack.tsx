import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import type { ToastItem } from '../types';

export function ToastStack({ toasts }: { toasts: ToastItem[] }) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
    >
      {toasts.map((toast) => {
        const style =
          toast.tone === 'critical'
            ? 'bg-critical text-white'
            : toast.tone === 'warning'
              ? 'bg-warning text-white'
              : toast.tone === 'success'
                ? 'bg-brand text-white'
                : 'bg-primary text-white';

        const Icon =
          toast.tone === 'critical' || toast.tone === 'warning'
            ? AlertTriangle
            : toast.tone === 'success'
              ? CheckCircle2
              : Info;

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto px-4 py-3 rounded-panel shadow-toast flex items-center gap-2.5 text-[13.5px] font-medium animate-toast-in ${style}`}
          >
            <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{toast.message}</span>
          </div>
        );
      })}
    </div>
  );
}
