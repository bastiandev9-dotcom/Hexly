import { rgbToHex, rgbToHsl, type Rgb } from './color'

export interface PaletteColor {
  hex: string
  rgb: Rgb
  percentage: number
  count: number
}

interface Bucket {
  r: number
  g: number
  b: number
  count: number
}

interface Bucketized {
  colors: PaletteColor[]
  sampled: number
}

const MAX_ANALYSIS_DIMENSION = 480
const ALPHA_THRESHOLD = 125
const NEUTRAL_SATURATION = 0.08

const QUANTIZE_SHIFTS = [3, 4, 5]
const MAX_COLORS = 4000

function readPixels(bitmap: ImageBitmap): Uint8ClampedArray | null {
  const longestSide = Math.max(bitmap.width, bitmap.height)
  const scale = Math.min(1, MAX_ANALYSIS_DIMENSION / longestSide)
  const width = Math.max(1, Math.round(bitmap.width * scale))
  const height = Math.max(1, Math.round(bitmap.height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height

  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) return null

  context.imageSmoothingEnabled = true
  context.imageSmoothingQuality = 'high'
  context.drawImage(bitmap, 0, 0, width, height)

  return context.getImageData(0, 0, width, height).data
}

function bucketize(data: Uint8ClampedArray, shift: number): Bucketized {
  const bits = 8 - shift
  const buckets = new Map<number, Bucket>()
  let sampled = 0

  for (let offset = 0; offset < data.length; offset += 4) {
    if (data[offset + 3] < ALPHA_THRESHOLD) continue

    const r = data[offset]
    const g = data[offset + 1]
    const b = data[offset + 2]

    const key = ((r >> shift) << (bits * 2)) | ((g >> shift) << bits) | (b >> shift)

    const bucket = buckets.get(key)
    if (bucket) {
      bucket.r += r
      bucket.g += g
      bucket.b += b
      bucket.count += 1
    } else {
      buckets.set(key, { r, g, b, count: 1 })
    }
    sampled += 1
  }

  if (sampled === 0) return { colors: [], sampled: 0 }

  const colors: PaletteColor[] = []
  for (const bucket of buckets.values()) {
    const rgb: Rgb = {
      r: Math.round(bucket.r / bucket.count),
      g: Math.round(bucket.g / bucket.count),
      b: Math.round(bucket.b / bucket.count),
    }
    colors.push({
      hex: rgbToHex(rgb),
      rgb,
      count: bucket.count,
      percentage: (bucket.count / sampled) * 100,
    })
  }

  return { colors, sampled }
}

function mergeDuplicates(colors: PaletteColor[], sampled: number): PaletteColor[] {
  const merged = new Map<string, { rgb: Rgb; count: number }>()

  for (const color of colors) {
    const existing = merged.get(color.hex)
    if (existing) {
      existing.count += color.count
    } else {
      merged.set(color.hex, { rgb: color.rgb, count: color.count })
    }
  }

  return [...merged.entries()].map(([hex, value]) => ({
    hex,
    rgb: value.rgb,
    count: value.count,
    percentage: (value.count / sampled) * 100,
  }))
}

function sortByHue(colors: PaletteColor[]): PaletteColor[] {
  const chromatic: { color: PaletteColor; hue: number; lightness: number }[] = []
  const neutral: { color: PaletteColor; lightness: number }[] = []

  for (const color of colors) {
    const { h, s, l } = rgbToHsl(color.rgb)
    if (s < NEUTRAL_SATURATION || l < 0.03 || l > 0.97) {
      neutral.push({ color, lightness: l })
    } else {
      chromatic.push({ color, hue: h, lightness: l })
    }
  }

  chromatic.sort(
    (a, b) => a.hue - b.hue || a.lightness - b.lightness,
  )
  neutral.sort((a, b) => a.lightness - b.lightness)

  return [
    ...chromatic.map((entry) => entry.color),
    ...neutral.map((entry) => entry.color),
  ]
}

export function extractColors(bitmap: ImageBitmap): PaletteColor[] {
  const data = readPixels(bitmap)
  if (!data) return []

  let result = bucketize(data, QUANTIZE_SHIFTS[0])
  for (let index = 1; index < QUANTIZE_SHIFTS.length; index += 1) {
    if (result.colors.length <= MAX_COLORS) break
    result = bucketize(data, QUANTIZE_SHIFTS[index])
  }

  return sortByHue(mergeDuplicates(result.colors, result.sampled))
}
