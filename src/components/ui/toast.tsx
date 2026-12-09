import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, CheckCircle2, Info } from 'lucide-react'
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  ToastContext,
  type ToastItem,
  type ToastOptions,
} from '@/lib/toast-context'
import { cn } from '@/lib/utils'

const AUTO_DISMISS_MS = 2800
const MAX_VISIBLE = 3

function ToastCard({ item }: { item: ToastItem }) {
  const variant = item.variant ?? 'default'

  const Icon =
    variant === 'success'
      ? CheckCircle2
      : variant === 'error'
        ? AlertCircle
        : Info

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
      className="pointer-events-auto flex w-full items-start gap-3 rounded-xl border border-border bg-popover px-4 py-3 text-popover-foreground shadow-lift"
    >
      <span
        className={cn(
          'mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full',
          variant === 'success' && 'bg-emerald-500/15 text-emerald-500',
          variant === 'error' && 'bg-red-500/15 text-red-500',
          variant === 'default' && 'bg-brand-soft text-brand',
        )}
      >
        <Icon className="size-3.5" />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-medium leading-snug">{item.title}</p>
        {item.description ? (
          <p className="mt-0.5 truncate font-mono text-xs text-muted-foreground">
            {item.description}
          </p>
        ) : null}
      </div>
    </motion.div>
  )
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const timers = useRef(new Map<number, number>())
  const counter = useRef(0)

  const toast = useCallback((options: ToastOptions) => {
    counter.current += 1
    const id = counter.current

    setItems((current) => [...current, { ...options, id }].slice(-MAX_VISIBLE))

    const timer = window.setTimeout(() => {
      setItems((current) => current.filter((item) => item.id !== id))
      timers.current.delete(id)
    }, AUTO_DISMISS_MS)

    timers.current.set(id, timer)
  }, [])

  useEffect(() => {
    const pending = timers.current
    return () => {
      pending.forEach((timer) => window.clearTimeout(timer))
      pending.clear()
    }
  }, [])

  const value = useMemo(() => ({ toast }), [toast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
        <div className="flex w-full max-w-sm flex-col gap-2">
          <AnimatePresence initial={false}>
            {items.map((item) => (
              <ToastCard key={item.id} item={item} />
            ))}
          </AnimatePresence>
        </div>
      </div>
    </ToastContext.Provider>
  )
}
