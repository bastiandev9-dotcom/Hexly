import { Loader2, Palette as PaletteIcon } from 'lucide-react'
import type { PaletteColor } from '@/lib/palette'
import { cn } from '@/lib/utils'
import { SwatchCard } from './SwatchCard'

interface PaletteGridProps {
  palette: PaletteColor[]
  isAnalyzing: boolean
  onCopy: (hex: string) => void
}

function StackedBar({ palette }: { palette: PaletteColor[] }) {
  return (
    <div className="flex h-14 w-full overflow-hidden rounded-xl border border-border">
      {palette.map((color) => (
        <div
          key={color.hex}
          className="h-full transition-[flex-grow] duration-500 ease-out"
          style={{
            backgroundColor: color.hex,
            flexGrow: Math.max(color.percentage, 0.5),
            flexBasis: 0,
          }}
          title={`${color.hex} · ${color.percentage.toFixed(1)}%`}
        />
      ))}
    </div>
  )
}

function Skeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="aspect-[6/5] animate-pulse rounded-xl border border-border bg-secondary"
          style={{ animationDelay: `${index * 70}ms` }}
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
        <p className="text-sm font-medium">Your palette will appear here</p>
        <p className="mx-auto max-w-[230px] text-xs text-muted-foreground">
          Upload an image and Hexly will extract its dominant colors.
        </p>
      </div>
    </div>
  )
}

export function PaletteGrid({
  palette,
  isAnalyzing,
  onCopy,
}: PaletteGridProps) {
  const hasPalette = palette.length > 0

  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold tracking-tight">Palette</h2>
          <p className="text-xs text-muted-foreground">
            {hasPalette
              ? `${palette.length} dominant colors · click to copy`
              : 'Dominant colors with coverage'}
          </p>
        </div>
        {isAnalyzing ? (
          <span className="flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
            <Loader2 className="size-3 animate-spin" />
            Analyzing
          </span>
        ) : hasPalette ? (
          <span className="rounded-full bg-brand-soft px-2.5 py-1 font-mono text-[11px] font-semibold text-brand">
            {palette.length}
          </span>
        ) : null}
      </div>

      <div
        className={cn(
          'space-y-4 transition-opacity duration-200',
          isAnalyzing && hasPalette && 'opacity-60',
        )}
      >
        {hasPalette ? (
          <>
            <StackedBar palette={palette} />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {palette.map((color, index) => (
                <SwatchCard
                  key={color.hex}
                  color={color}
                  index={index}
                  onCopy={onCopy}
                />
              ))}
            </div>
          </>
        ) : isAnalyzing ? (
          <Skeleton />
        ) : (
          <EmptyState />
        )}
      </div>
    </section>
  )
}
