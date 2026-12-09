import { AnimatePresence, motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Controls } from '@/components/Controls'
import { ExportBar, type ExportFormat } from '@/components/ExportBar'
import { Header } from '@/components/Header'
import { ImagePreview } from '@/components/ImagePreview'
import { PaletteGrid } from '@/components/PaletteGrid'
import { UploadZone } from '@/components/UploadZone'
import { useImagePalette } from '@/hooks/useImagePalette'
import { useImageUpload } from '@/hooks/useImageUpload'
import { useTheme } from '@/hooks/useTheme'
import { useToast } from '@/lib/toast-context'
import { copyText } from '@/lib/utils'

function App() {
  const { theme, toggleTheme } = useTheme()
  const { toast } = useToast()
  const { image, error, isLoading, loadImage, clear } = useImageUpload()
  const [colorCount, setColorCount] = useState(6)
  const { palette, isAnalyzing } = useImagePalette(image, colorCount)

  const handleCopy = useCallback(
    async (hex: string) => {
      const ok = await copyText(hex)
      toast({
        title: ok ? 'Copied to clipboard' : 'Copy failed',
        description: hex,
        variant: ok ? 'success' : 'error',
      })
    },
    [toast],
  )

  const handleExport = useCallback(
    (format: ExportFormat) => {
      toast({
        title: `${format.toUpperCase()} exported`,
        description: 'Saved to your downloads folder',
        variant: 'success',
      })
    },
    [toast],
  )

  useEffect(() => {
    if (!error) return
    toast({
      title: 'Could not load image',
      description: error,
      variant: 'error',
    })
  }, [error, toast])

  useEffect(() => {
    const handlePaste = (event: ClipboardEvent) => {
      const items = event.clipboardData?.items
      if (!items) return

      for (let index = 0; index < items.length; index += 1) {
        const item = items[index]
        if (item.kind === 'file' && item.type.startsWith('image/')) {
          const file = item.getAsFile()
          if (file) {
            event.preventDefault()
            void loadImage(file)
            return
          }
        }
      }
    }

    window.addEventListener('paste', handlePaste)
    return () => window.removeEventListener('paste', handlePaste)
  }, [loadImage])

  return (
    <div className="flex min-h-svh flex-col">
      <Header theme={theme} onToggleTheme={toggleTheme} />

      <main className="flex-1">
        <section className="relative mx-auto w-full max-w-6xl px-6 pb-8 pt-14 sm:pt-20">
          <div className="pointer-events-none absolute inset-x-6 top-0 h-64 bg-grid opacity-40" />
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="relative max-w-2xl"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card/70 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
              <Sparkles className="size-3.5 text-brand" />
              Image to palette
            </span>
            <h1 className="mt-5 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
              Colors from{' '}
              <span className="text-brand">any image</span>.
            </h1>
            <p className="mt-4 max-w-xl text-balance text-base leading-relaxed text-muted-foreground">
              Drop in a photo or screenshot. Hexly extracts the dominant colors
              and hands you clean, copy-ready hex codes.
            </p>
          </motion.div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-6 pb-20">
          <div className="grid items-start gap-5 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="rounded-2xl border border-border bg-card p-3 shadow-soft sm:p-4">
              <AnimatePresence mode="wait" initial={false}>
                {image ? (
                  <motion.div
                    key="preview"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <ImagePreview
                      image={image}
                      onReplace={loadImage}
                      onRemove={clear}
                      onCopy={handleCopy}
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    key="upload"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <UploadZone onFile={loadImage} isLoading={isLoading} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="flex flex-col gap-5">
              <Controls
                value={colorCount}
                onChange={setColorCount}
                disabled={!image}
              />
              <PaletteGrid
                palette={palette}
                isAnalyzing={isAnalyzing}
                onCopy={handleCopy}
              />
              <ExportBar palette={palette} onExport={handleExport} />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/60">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-6 py-6 text-xs text-muted-foreground sm:flex-row">
          <p>
            <span className="font-medium text-foreground">Hexly</span> · image to
            hex palette
          </p>
          <p>Processed locally in your browser. Images never leave your device.</p>
        </div>
      </footer>
    </div>
  )
}

export default App
