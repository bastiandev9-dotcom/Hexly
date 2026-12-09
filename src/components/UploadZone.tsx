import { ImagePlus, Loader2 } from 'lucide-react'
import { useRef, useState, type DragEvent, type KeyboardEvent } from 'react'
import { cn } from '@/lib/utils'

interface UploadZoneProps {
  onFile: (file: File) => void
  isLoading?: boolean
}

const FORMATS = ['PNG', 'JPG', 'WEBP', 'GIF']

export function UploadZone({ onFile, isLoading }: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  const openPicker = () => inputRef.current?.click()

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(false)
    const file = event.dataTransfer.files?.[0]
    if (file) onFile(file)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openPicker()
    }
  }

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Upload an image"
      onClick={openPicker}
      onKeyDown={handleKeyDown}
      onDragOver={(event) => {
        event.preventDefault()
        setIsDragging(true)
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={cn(
        'group relative flex min-h-[400px] cursor-pointer flex-col items-center justify-center gap-6 rounded-2xl border border-dashed p-8 text-center outline-none transition-colors duration-200',
        isDragging
          ? 'border-brand bg-brand-soft'
          : 'border-border hover:border-brand/50 hover:bg-accent/40',
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0]
          if (file) onFile(file)
          event.target.value = ''
        }}
      />

      <span
        className={cn(
          'flex size-16 items-center justify-center rounded-2xl bg-brand-soft text-brand transition-transform duration-300',
          isDragging ? 'scale-110' : 'group-hover:scale-105',
        )}
      >
        {isLoading ? (
          <Loader2 className="size-7 animate-spin" />
        ) : (
          <ImagePlus className="size-7" />
        )}
      </span>

      <div className="space-y-2">
        <p className="text-lg font-semibold tracking-tight">
          Drop an image here
        </p>
        <p className="text-sm text-muted-foreground">
          or click to browse — paste with{' '}
          <kbd className="mx-0.5 rounded border border-border bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-foreground">
            Ctrl
          </kbd>
          <span className="mx-0.5">+</span>
          <kbd className="rounded border border-border bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-foreground">
            V
          </kbd>
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {FORMATS.map((format) => (
          <span
            key={format}
            className="rounded-full border border-border bg-card/60 px-2.5 py-1 font-mono text-[10px] font-medium tracking-wide text-muted-foreground"
          >
            {format}
          </span>
        ))}
      </div>

      <p className="text-[11px] text-muted-foreground">
        Processed locally in your browser — nothing is uploaded.
      </p>
    </div>
  )
}
