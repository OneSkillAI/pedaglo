import { useState, useEffect, useCallback, createContext, useContext } from 'react'
import { CheckCircle, AlertCircle, X } from 'lucide-react'
import { cn } from '@/lib/utils'

const ToastContext = createContext(null)

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 4000)
  }, [])

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  return (
    <ToastContext.Provider value={{ toast: addToast }}>
      {children}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2.5">
        {toasts.map(t => (
          <Toast key={t.id} toast={t} onDismiss={() => removeToast(t.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

function Toast({ toast, onDismiss }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true))
  }, [])

  const isError = toast.type === 'error'
  const Icon = isError ? AlertCircle : CheckCircle

  return (
    <div className={cn(
      'flex items-center gap-3 rounded-2xl border px-5 py-3.5 shadow-warm-lg backdrop-blur-sm min-w-[320px] max-w-md',
      'transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
      isError
        ? 'border-rose-200/60 bg-rose-50/95 text-rose-800'
        : 'border-emerald-200/60 bg-emerald-50/95 text-emerald-800',
      visible ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
    )}>
      <Icon className={cn('h-4.5 w-4.5 shrink-0', isError ? 'text-rose-500' : 'text-emerald-500')} />
      <p className="text-sm font-medium flex-1">{toast.message}</p>
      <button onClick={onDismiss} className="text-current opacity-40 hover:opacity-80 transition-opacity">
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}
