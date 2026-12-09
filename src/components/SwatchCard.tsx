import { motion } from 'framer-motion'
import { Copy } from 'lucide-react'
import { formatRgb, readableTextColor } from '@/lib/color'
import type { PaletteColor } from '@/lib/palette'

interface SwatchCardProps {
  color: PaletteColor
  index: number
  onCopy: (hex: string) => void
}

export function SwatchCard({ color, index, onCopy }: SwatchCardProps) {
  const textColor = readableTextColor(color.rgb)
  const isLightText = textColor === '#FFFFFF'
  const softBackground = isLightText
    ? 'rgba(255, 255, 255, 0.16)'
    : 'rgba(10, 10, 12, 0.08)'

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.32, delay: index * 0.035, ease: 'easeOut' }}
      whileHover={{ y: -3 }}
      onClick={() => onCopy(color.hex)}
      aria-label={`Copy ${color.hex}`}
      title={`Copy ${color.hex}`}
      className="group relative flex aspect-[6/5] flex-col justify-between overflow-hidden rounded-xl border border-black/5 p-3 text-left shadow-soft outline-none transition-shadow hover:shadow-lift focus-visible:ring-2 focus-visible:ring-ring/50 dark:border-white/10"
      style={{ backgroundColor: color.hex, color: textColor }}
    >
      <div className="flex items-start justify-between">
        <span
          className="rounded-md px-1.5 py-0.5 font-mono text-[10px] font-medium tabular-nums opacity-70"
          style={{ backgroundColor: softBackground }}
        >
          {color.percentage.toFixed(1)}%
        </span>
        <span
          className="flex size-6 items-center justify-center rounded-md opacity-0 transition-opacity duration-200 group-hover:opacity-100"
          style={{ backgroundColor: softBackground }}
        >
          <Copy className="size-3" />
        </span>
      </div>

      <div className="space-y-0.5">
        <p className="font-mono text-[13px] font-semibold leading-tight tracking-tight">
          {color.hex}
        </p>
        <p className="font-mono text-[10px] leading-tight opacity-55">
          {formatRgb(color.rgb)}
        </p>
      </div>
    </motion.button>
  )
}
