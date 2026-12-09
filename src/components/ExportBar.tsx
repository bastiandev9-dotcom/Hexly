import { Braces, FileCode2, ImageDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  downloadPaletteCss,
  downloadPaletteJson,
  downloadPalettePng,
} from '@/lib/export'
import type { PaletteColor } from '@/lib/palette'

export type ExportFormat = 'json' | 'css' | 'png'

interface ExportBarProps {
  palette: PaletteColor[]
  onExport: (format: ExportFormat) => void
}

const OPTIONS = [
  { format: 'json' as const, label: 'JSON', icon: Braces },
  { format: 'css' as const, label: 'CSS', icon: FileCode2 },
  { format: 'png' as const, label: 'PNG', icon: ImageDown },
]

export function ExportBar({ palette, onExport }: ExportBarProps) {
  const disabled = palette.length === 0

  const handleExport = (format: ExportFormat) => {
    if (format === 'json') downloadPaletteJson(palette)
    if (format === 'css') downloadPaletteCss(palette)
    if (format === 'png') downloadPalettePng(palette)
    onExport(format)
  }

  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
      <div className="mb-3">
        <h2 className="text-sm font-semibold tracking-tight">Export</h2>
        <p className="text-xs text-muted-foreground">
          Save this palette for your project
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {OPTIONS.map(({ format, label, icon: Icon }) => (
          <Button
            key={format}
            variant="outline"
            className="h-auto flex-col gap-1.5 py-3"
            onClick={() => handleExport(format)}
            disabled={disabled}
          >
            <Icon className="size-4" />
            <span className="text-xs font-medium">{label}</span>
          </Button>
        ))}
      </div>
    </section>
  )
}
