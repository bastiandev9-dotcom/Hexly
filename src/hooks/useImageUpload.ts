import { useCallback, useEffect, useRef, useState } from 'react'

export interface LoadedImage {
  file: File
  name: string
  width: number
  height: number
  bitmap: ImageBitmap
}

export function useImageUpload() {
  const [image, setImage] = useState<LoadedImage | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const currentBitmap = useRef<ImageBitmap | null>(null)

  const loadImage = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('That file is not an image. Try PNG, JPG, WEBP or GIF.')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const bitmap = await createImageBitmap(file)
      currentBitmap.current?.close()
      currentBitmap.current = bitmap
      setImage({
        file,
        name: file.name || 'Pasted image',
        width: bitmap.width,
        height: bitmap.height,
        bitmap,
      })
    } catch {
      setError(
        "Couldn't read that image. Try a PNG, JPG, WEBP or GIF file.",
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  const clear = useCallback(() => {
    currentBitmap.current?.close()
    currentBitmap.current = null
    setImage(null)
    setError(null)
  }, [])

  useEffect(() => {
    return () => {
      currentBitmap.current?.close()
    }
  }, [])

  return { image, error, isLoading, loadImage, clear }
}
