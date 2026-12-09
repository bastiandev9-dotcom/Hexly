import { Copy } from 'lucide-react'
import { readableTextColor } from '@/lib/color'
import type { PaletteColor } from '@/lib/palette'

export const COLOR_ROW_HEIGHT = 56

interface ColorRowProps {
  color: PaletteColor
  top: number
  onCopy: (hex: string) => void
}

function formatPercentage(value: number) {
  if (value >= 1) return `${value.toFixed(1)}%`
  if (value >= 0.01) return `${value.toFixed(2)}%`
  return '<0.01%'
}

export function ColorRow({ color, top, onCopy }: ColorRowProps) {
  const textColor = readableTextColor(color.rgb)
  const isLightText = textColor === '#FFFFFF'
  const divider = isLightText ? 'rgba(255, 255, 255, 0.1)' : 'rgba(10, 10, 12, 0.06)'

  return (
    <button
      type="button"
      onClick={() => onCopy(color.hex)}
      title={`Copy ${color.hex}`}
      aria-label={`Copy ${color.hex}`}
      className="group absolute inset-x-0 flex items-center justify-between px-4 text-left outline-none transition-[filter] duration-150 hover:brightness-110 focus-visible:brightness-110 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/60"
      style={{
        top,
        height: COLOR_ROW_HEIGHT,
        backgroundColor: color.hex,
        color: textColor,
        borderBottom: `1px solid ${divider}`,
      }}
    >
      <span className="flex items-center gap-2">
        <span className="font-mono text-sm font-semibold tracking-tight">
          {color.hex}
        </span>
        <Copy className="size-3.5 opacity-0 transition-opacity duration-150 group-hover:opacity-60 group-focus-visible:opacity-60" />
      </span>
      <span className="font-mono text-xs font-medium tabular-nums opacity-80">
        {formatPercentage(color.percentage)}
      </span>
    </button>
  )
}
