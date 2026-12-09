import { Slider } from '@/components/ui/slider'

interface ControlsProps {
  value: number
  onChange: (value: number) => void
  disabled?: boolean
}

export function Controls({ value, onChange, disabled }: ControlsProps) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold tracking-tight">Colors</h2>
          <p className="text-xs text-muted-foreground">
            How many dominant colors to extract
          </p>
        </div>
        <span className="rounded-md bg-secondary px-2 py-1 font-mono text-sm font-semibold tabular-nums">
          {value}
        </span>
      </div>

      <Slider
        className="mt-4"
        min={5}
        max={10}
        step={1}
        value={[value]}
        onValueChange={([next]) => onChange(next)}
        disabled={disabled}
        aria-label="Number of colors"
      />

      <div className="mt-2 flex justify-between font-mono text-[10px] text-muted-foreground">
        <span>5</span>
        <span>10</span>
      </div>
    </section>
  )
}
