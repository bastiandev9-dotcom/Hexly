import { Loader2, Palette as PaletteIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { PaletteColor } from '@/lib/palette'
import { cn } from '@/lib/utils'
import { ColorRow, COLOR_ROW_HEIGHT } from './ColorRow'

const VIEWPORT_HEIGHT = 560
const OVERSCAN = 6

interface ColorListProps {
  colors: PaletteColor[]
  isAnalyzing: boolean
  onCopy: (hex: string) => void
}

function SkeletonRows() {
  return (
    <div
      className="overflow-hidden rounded-xl border border-border"
      style={{ height: VIEWPORT_HEIGHT }}
    >
      {Array.from({
        length: Math.ceil(VIEWPORT_HEIGHT / COLOR_ROW_HEIGHT),
      }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse border-b border-border bg-secondary last:border-b-0"
          style={{
            height: COLOR_ROW_HEIGHT,
            animationDelay: `${index * 60}ms`,
          }}
        />
      ))}
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex min-h-[248px] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border p-8 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-brand-soft text-brand">
        <PaletteIcon className="size-5" />
      </span>
      <div className="space-y-1">
        <p className="text-sm font-medium">Your colors will appear here</p>
        <p className="mx-auto max-w-[240px] text-xs text-muted-foreground">
          Upload an image and Hexly will list every visible color, sorted by hue.
        </p>
      </div>
    </div>
  )
}

export function ColorList({ colors, isAnalyzing, onCopy }: ColorListProps) {
  const [scrollTop, setScrollTop] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const hasColors = colors.length > 0
  const total = colors.length

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      if (containerRef.current) containerRef.current.scrollTop = 0
      setScrollTop(0)
    })
    return () => window.cancelAnimationFrame(frame)
  }, [colors])

  const first = Math.max(0, Math.floor(scrollTop / COLOR_ROW_HEIGHT) - OVERSCAN)
  const visibleCount =
    Math.ceil(VIEWPORT_HEIGHT / COLOR_ROW_HEIGHT) + OVERSCAN * 2
  const last = Math.min(total, first + visibleCount)
  const visible = colors.slice(first, last)

  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold tracking-tight">All colors</h2>
          <p className="text-xs text-muted-foreground">
            {hasColors
              ? `${total.toLocaleString('en-US')} colors · sorted by hue · click to copy`
              : 'Every visible color, sorted by hue'}
          </p>
        </div>
        {isAnalyzing ? (
          <span className="flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
            <Loader2 className="size-3 animate-spin" />
            Analyzing
          </span>
        ) : hasColors ? (
          <span className="rounded-full bg-brand-soft px-2.5 py-1 font-mono text-[11px] font-semibold text-brand">
            {total.toLocaleString('en-US')}
          </span>
        ) : null}
      </div>

      <div
        className={cn(
          'transition-opacity duration-200',
          isAnalyzing && hasColors && 'opacity-60',
        )}
      >
        {hasColors ? (
          <div
            ref={containerRef}
            onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
            className="relative overflow-y-auto overscroll-contain rounded-xl border border-border"
            style={{ height: VIEWPORT_HEIGHT }}
          >
            <div
              className="relative"
              style={{ height: total * COLOR_ROW_HEIGHT }}
            >
              {visible.map((color, index) => (
                <ColorRow
                  key={color.hex}
                  color={color}
                  top={(first + index) * COLOR_ROW_HEIGHT}
                  onCopy={onCopy}
                />
              ))}
            </div>
          </div>
        ) : isAnalyzing ? (
          <SkeletonRows />
        ) : (
          <EmptyState />
        )}
      </div>
    </section>
  )
}
