import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import type { ToastMessage } from '../types';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed top-[68px] left-1/2 -translate-x-1/2 z-[70] flex flex-col gap-2 w-[calc(100%-24px)] max-w-md pointer-events-none"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isWarning = toast.type === 'warning';

        return (
          <div
            key={toast.id}
            className={`animate-toast pointer-events-auto flex items-start gap-2.5 rounded-xl px-4 py-3 text-sm font-medium shadow-lg shadow-slate-900/10 border ${
              isSuccess
                ? 'bg-[#0F172A] text-white border-[#10B981]/50'
                : isWarning
                ? 'bg-[#FFF7ED] text-[#9A3412] border-[#FDBA74]'
                : 'bg-white text-[#0F172A] border-slate-200'
            }`}
          >
            {isSuccess ? (
              <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
            ) : isWarning ? (
              <AlertTriangle className="w-4 h-4 text-[#F97316] shrink-0 mt-0.5" />
            ) : (
              <Info className="w-4 h-4 text-[#1E3A8A] shrink-0 mt-0.5" />
            )}
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="p-0.5 rounded-md opacity-70 hover:opacity-100 transition-opacity shrink-0"
              aria-label="Fechar notificação"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
