<div align="center">

# Hexly

**Colors from any image.**

Drop in a photo or screenshot and get its dominant colors as clean, copy-ready hex codes — analyzed entirely in your browser.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![License: MIT](https://img.shields.io/badge/License-MIT-22c55e.svg)](LICENSE)

[![Hexly — dark theme](docs/screenshot-dark.png)](docs/screenshot-dark.png)

</div>

## Features

- **Upload any way you like** — click, drag & drop, or paste with `Ctrl`/`Cmd` + `V`.
- **Dominant palette** — extracts 5–10 dominant colors using median-cut quantization, each with its coverage percentage.
- **Click to copy** — tap any swatch to copy its hex code to the clipboard.
- **Eyedropper** — click any point on the image to sample that exact color.
- **Export** — download the palette as **JSON**, **CSS custom properties**, or a styled **PNG**.
- **Dark & light themes** — remembers your preference; respects the system theme by default.
- **Fully responsive** — works on desktop and mobile.
- **Private by design** — images are processed locally with the Canvas API and never leave your device.

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | React 19 + TypeScript |
| Build tool | Vite 8 |
| Styling | Tailwind CSS v4 |
| UI primitives | Radix UI (shadcn-style components) |
| Motion | Framer Motion |
| Icons | Lucide |
| Color analysis | Canvas `ImageData` + median-cut |

## How it works

1. The uploaded image is drawn to an offscreen `<canvas>` and downscaled to keep analysis fast.
2. Transparent pixels are discarded, then the remaining pixels are reduced to a small set with **median-cut quantization**.
3. Each resulting bucket is averaged into a color and its share of the sampled pixels becomes the percentage.
4. The palette is rendered as swatches you can copy, pick from, or export.

Everything runs client-side — there is no backend and no upload step.

## Screenshots

| Light theme | Exported PNG |
| --- | --- |
| ![Hexly light theme](docs/screenshot-light.png) | ![Exported palette](docs/export-sample.png) |

## Getting started

**Requirements:** Node.js `^20.19.0` or `>=22.12.0` and npm.

```bash
# install dependencies
npm install

# start the dev server (hot reload)
npm run dev
```

Open the URL printed in the terminal (usually `http://localhost:5173/`).

### Production build

```bash
npm run build     # type-check + build to dist/
npm run preview   # preview the production build
```

### Lint

```bash
npm run lint
```

## Usage

1. Upload an image (drag & drop, browse, or paste).
2. Adjust the **Colors** slider to choose how many dominant colors to extract (5–10).
3. Click a swatch to copy its hex, or hit **Pick color** and click anywhere on the image.
4. Export the palette as JSON, CSS, or PNG.

## Project structure

```text
Hex/
├── docs/                     # README screenshots & sample output
├── public/                   # static assets (favicon)
├── src/
│   ├── components/
│   │   ├── ui/               # Radix-based primitives (button, slider, switch, toast, tooltip)
│   │   ├── Controls.tsx      # color-count slider
│   │   ├── ExportBar.tsx     # JSON / CSS / PNG export
│   │   ├── Header.tsx        # logo + theme toggle
│   │   ├── ImagePreview.tsx  # canvas preview + eyedropper
│   │   ├── PaletteGrid.tsx   # stacked bar + swatch grid
│   │   ├── SwatchCard.tsx    # individual copyable swatch
│   │   └── UploadZone.tsx    # drop / browse / paste upload
│   ├── hooks/
│   │   ├── useImagePalette.ts
│   │   ├── useImageUpload.ts
│   │   └── useTheme.ts
│   ├── lib/
│   │   ├── color.ts          # rgb ↔ hex, luminance, contrast
│   │   ├── export.ts         # JSON / CSS / PNG generation
│   │   ├── palette.ts        # median-cut color extraction
│   │   ├── toast-context.ts
│   │   └── utils.ts
│   ├── App.tsx
│   ├── index.css             # Tailwind + theme tokens
│   └── main.tsx
├── index.html
├── package.json
└── vite.config.ts
```

## Privacy

All image processing happens in your browser using the Canvas API. Your images are never uploaded, stored, or sent anywhere.

## License

Released under the [MIT License](LICENSE).
