import { rgbToHex, type Rgb } from './color'

export interface PaletteColor {
  hex: string
  rgb: Rgb
  percentage: number
  count: number
}

type Pixel = Rgb

type Channel = 'r' | 'g' | 'b'

const SAMPLE_LIMIT = 48000
const MAX_ANALYSIS_DIMENSION = 480
const ALPHA_THRESHOLD = 125

function widestChannel(pixels: Pixel[]): { channel: Channel; range: number } {
  let minR = 255
  let maxR = 0
  let minG = 255
  let maxG = 0
  let minB = 255
  let maxB = 0

  for (const pixel of pixels) {
    if (pixel.r < minR) minR = pixel.r
    if (pixel.r > maxR) maxR = pixel.r
    if (pixel.g < minG) minG = pixel.g
    if (pixel.g > maxG) maxG = pixel.g
    if (pixel.b < minB) minB = pixel.b
    if (pixel.b > maxB) maxB = pixel.b
  }

  const rangeR = maxR - minR
  const rangeG = maxG - minG
  const rangeB = maxB - minB

  if (rangeR >= rangeG && rangeR >= rangeB) {
    return { channel: 'r', range: rangeR }
  }
  if (rangeG >= rangeB) {
    return { channel: 'g', range: rangeG }
  }
  return { channel: 'b', range: rangeB }
}

function medianCut(pixels: Pixel[], target: number): Pixel[][] {
  if (pixels.length === 0) return []

  const boxes: Pixel[][] = [pixels]

  while (boxes.length < target) {
    let bestIndex = -1
    let bestScore = -1
    let bestChannel: Channel = 'r'

    for (let i = 0; i < boxes.length; i += 1) {
      const box = boxes[i]
      if (box.length < 2) continue
      const { channel, range } = widestChannel(box)
      if (range > bestScore) {
        bestScore = range
        bestIndex = i
        bestChannel = channel
      }
    }

    if (bestIndex === -1) break

    const box = boxes[bestIndex]
    box.sort((a, b) => a[bestChannel] - b[bestChannel])
    const mid = Math.floor(box.length / 2)
    boxes.splice(bestIndex, 1, box.slice(0, mid), box.slice(mid))
  }

  return boxes.filter((box) => box.length > 0)
}

function averageColor(pixels: Pixel[]): Rgb {
  let r = 0
  let g = 0
  let b = 0
  for (const pixel of pixels) {
    r += pixel.r
    g += pixel.g
    b += pixel.b
  }
  const length = pixels.length
  return {
    r: Math.round(r / length),
    g: Math.round(g / length),
    b: Math.round(b / length),
  }
}

export function extractPalette(
  bitmap: ImageBitmap,
  colorCount: number,
): PaletteColor[] {
  const longestSide = Math.max(bitmap.width, bitmap.height)
  const scale = Math.min(1, MAX_ANALYSIS_DIMENSION / longestSide)
  const width = Math.max(1, Math.round(bitmap.width * scale))
  const height = Math.max(1, Math.round(bitmap.height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height

  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) return []

  context.imageSmoothingEnabled = true
  context.imageSmoothingQuality = 'high'
  context.drawImage(bitmap, 0, 0, width, height)

  const { data } = context.getImageData(0, 0, width, height)
  const totalPixels = width * height
  const step = Math.max(1, Math.floor(totalPixels / SAMPLE_LIMIT))

  const pixels: Pixel[] = []
  for (let index = 0; index < totalPixels; index += step) {
    const offset = index * 4
    if (data[offset + 3] < ALPHA_THRESHOLD) continue
    pixels.push({
      r: data[offset],
      g: data[offset + 1],
      b: data[offset + 2],
    })
  }

  const sampled = pixels.length
  if (sampled === 0) return []

  const boxes = medianCut(pixels, colorCount)

  const merged = new Map<string, { rgb: Rgb; count: number }>()
  for (const box of boxes) {
    const rgb = averageColor(box)
    const hex = rgbToHex(rgb)
    const existing = merged.get(hex)
    if (existing) {
      existing.count += box.length
    } else {
      merged.set(hex, { rgb, count: box.length })
    }
  }

  return [...merged.entries()]
    .map(([hex, value]) => ({
      hex,
      rgb: value.rgb,
      count: value.count,
      percentage: (value.count / sampled) * 100,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, colorCount)
}
