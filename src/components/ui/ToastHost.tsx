import { CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { cn } from '@/lib/utils'

export function ToastHost() {
  const { toasts, dismissToast } = useApp()
  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 w-[340px] max-w-[calc(100vw-2.5rem)] pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            'pointer-events-auto animate-toast-in flex items-start gap-3 px-4 py-3 rounded-xl border shadow-lg bg-white',
            t.type === 'success' && 'border-emerald-200',
            t.type === 'error' && 'border-rose-200',
            t.type === 'info' && 'border-brand-200',
          )}
        >
          {t.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-500 mt-0.5 shrink-0" />}
          {t.type === 'error' && <XCircle className="w-5 h-5 text-rose-500 mt-0.5 shrink-0" />}
          {t.type === 'info' && <Info className="w-5 h-5 text-brand-500 mt-0.5 shrink-0" />}
          <p className="text-sm text-ink-800 leading-snug flex-1">{t.message}</p>
          <button onClick={() => dismissToast(t.id)} className="text-ink-400 hover:text-ink-700 transition-colors -mr-1 -mt-0.5">
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  )
}
