import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { ToastContext } from './toast-context.ts'

// A short confirmation that disappears by itself. Each new message replaces the one before.
export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<string | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const show = useCallback((next: string) => {
    setMessage(next)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setMessage(null), 2500)
  }, [])
  const api = useMemo(() => ({ show }), [show])
  return (
    <ToastContext.Provider value={api}>
      {children}
      {message && (
        <div role="status" aria-live="polite" className="toast enter fixed bottom-6 left-1/2 z-30 -translate-x-1/2 rounded-md border border-line-strong bg-surface px-4 py-2 text-sm text-ink">
          {message}
        </div>
      )}
    </ToastContext.Provider>
  )
}

