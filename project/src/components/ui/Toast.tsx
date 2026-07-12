import { CheckCircle, XCircle, Info, AlertTriangle, X } from 'lucide-react';
import { Toast as ToastType } from '../../hooks/useToast';

const icons = {
  success: <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />,
  error: <XCircle className="w-5 h-5 text-red-500 shrink-0" />,
  info: <Info className="w-5 h-5 text-blue-500 shrink-0" />,
  warning: <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />,
};

export function ToastContainer({ toasts, remove }: { toasts: ToastType[]; remove: (id: string) => void }) {
  return (
    <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-2">
      {toasts.map((t) => (
        <div key={t.id} className="glass px-4 py-3 rounded-xl shadow-glass flex items-center gap-3 min-w-72 animate-slide-up">
          {icons[t.type]}
          <span className="text-sm font-medium text-brown-800 flex-1">{t.message}</span>
          <button onClick={() => remove(t.id)} className="text-brown-400 hover:text-brown-700 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
