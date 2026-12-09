import { AnimatePresence, motion } from 'framer-motion'
import { Copy, Pipette, Upload, X } from 'lucide-react'
import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from 'react'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import type { LoadedImage } from '@/hooks/useImageUpload'
import { clamp, formatRgb, rgbToHex, type Rgb } from '@/lib/color'
import { cn } from '@/lib/utils'

interface ImagePreviewProps {
  image: LoadedImage
  onReplace: (file: File) => void
  onRemove: () => void
  onCopy: (hex: string) => void
}

interface PickedColor {
  hex: string
  rgb: Rgb
}

const MAX_PREVIEW_DIMENSION = 1600

export function ImagePreview({
  image,
  onReplace,
  onRemove,
  onCopy,
}: ImagePreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [isPicking, setIsPicking] = useState(false)
  const [picked, setPicked] = useState<PickedColor | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const scale = Math.min(
      1,
      MAX_PREVIEW_DIMENSION / Math.max(image.width, image.height),
    )
    canvas.width = Math.max(1, Math.round(image.width * scale))
    canvas.height = Math.max(1, Math.round(image.height * scale))

    const context = canvas.getContext('2d', { willReadFrequently: true })
    if (!context) return
    context.imageSmoothingEnabled = true
    context.imageSmoothingQuality = 'high'
    context.clearRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image.bitmap, 0, 0, canvas.width, canvas.height)

    setPicked(null)
    setIsPicking(false)
  }, [image])

  const handleCanvasClick = (event: ReactMouseEvent<HTMLCanvasElement>) => {
    if (!isPicking) return
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = clamp(
      Math.floor(((event.clientX - rect.left) / rect.width) * canvas.width),
      0,
      canvas.width - 1,
    )
    const y = clamp(
      Math.floor(((event.clientY - rect.top) / rect.height) * canvas.height),
      0,
      canvas.height - 1,
    )

    const context = canvas.getContext('2d', { willReadFrequently: true })
    if (!context) return

    const [r, g, b] = context.getImageData(x, y, 1, 1).data
    const rgb: Rgb = { r, g, b }
    setPicked({ hex: rgbToHex(rgb), rgb })
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{image.name}</p>
          <p className="font-mono text-[11px] text-muted-foreground">
            {image.width} × {image.height}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => inputRef.current?.click()}
                aria-label="Replace image"
              >
                <Upload className="size-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Replace image</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={onRemove}
                aria-label="Remove image"
              >
                <X className="size-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Remove image</TooltipContent>
          </Tooltip>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0]
          if (file) onReplace(file)
          event.target.value = ''
        }}
      />

      <div className="relative overflow-hidden rounded-xl border border-border bg-[repeating-conic-gradient(var(--muted)_0%_25%,transparent_0%_50%)] bg-[length:16px_16px]">
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          className={cn(
            'block h-auto w-full',
            isPicking ? 'cursor-crosshair' : 'cursor-default',
          )}
        />

        <Button
          variant={isPicking ? 'brand' : 'secondary'}
          size="sm"
          className="absolute right-3 top-3 shadow-lift backdrop-blur"
          onClick={() => {
            const next = !isPicking
            setIsPicking(next)
            if (!next) setPicked(null)
          }}
        >
          <Pipette className="size-3.5" />
          {isPicking ? 'Picking…' : 'Pick color'}
        </Button>

        <AnimatePresence>
          {isPicking && !picked ? (
            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-[11px] font-medium text-white backdrop-blur"
            >
              Click the image to sample a color
            </motion.p>
          ) : null}
        </AnimatePresence>

        <AnimatePresence>
          {picked ? (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className="absolute bottom-3 left-3 flex items-center gap-2 rounded-xl border border-white/15 bg-black/55 p-1.5 pr-1.5 backdrop-blur-md"
            >
              <span
                className="size-9 rounded-lg border border-white/25"
                style={{ backgroundColor: picked.hex }}
              />
              <div className="leading-tight text-white">
                <p className="font-mono text-xs font-semibold">{picked.hex}</p>
                <p className="font-mono text-[10px] text-white/60">
                  {formatRgb(picked.rgb)}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="size-8 text-white hover:bg-white/15 hover:text-white"
                onClick={() => onCopy(picked.hex)}
                aria-label={`Copy ${picked.hex}`}
              >
                <Copy className="size-3.5" />
              </Button>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  )
}
