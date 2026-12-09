import { useEffect, useState } from 'react'
import { extractPalette, type PaletteColor } from '@/lib/palette'
import type { LoadedImage } from './useImageUpload'

export function useImagePalette(image: LoadedImage | null, colorCount: number) {
  const [palette, setPalette] = useState<PaletteColor[]>([])
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  useEffect(() => {
    if (!image) return

    let cancelled = false
    let frame = 0
    let computeTimer = 0

    frame = window.requestAnimationFrame(() => {
      if (cancelled) return
      setIsAnalyzing(true)

      computeTimer = window.setTimeout(() => {
        if (cancelled) return
        try {
          const result = extractPalette(image.bitmap, colorCount)
          setPalette(result)
        } catch {
          setPalette([])
        } finally {
          setIsAnalyzing(false)
        }
      }, 30)
    })

    return () => {
      cancelled = true
      window.cancelAnimationFrame(frame)
      window.clearTimeout(computeTimer)
    }
  }, [image, colorCount])

  return {
    palette: image ? palette : [],
    isAnalyzing: image ? isAnalyzing : false,
  }
}
