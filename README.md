<div align="center">

# Hexly

**Colors from any image.**

Drop in a photo or screenshot and get every color it contains as clean, copy-ready hex codes — analyzed entirely in your browser.

[![Hexly — dark theme](docs/screenshot-dark.png)](docs/screenshot-dark.png)

</div>

## Features

- **Upload any way you like** — click, drag & drop, or paste with `Ctrl`/`Cmd` + `V`.
- **Every visible color** — builds a full histogram of the image and merges near-identical colors, so you see the complete palette instead of just a handful of dominants.
- **Sorted by hue** — colors flow across the spectrum for an at-a-glance palette.
- **Smooth with thousands of colors** — the list is virtualized, rendering only the rows in view.
- **Click to copy** — tap any row to copy its hex code to the clipboard.
- **Eyedropper** — click any point on the image to sample that exact color.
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
| Color analysis | Canvas `ImageData` + hue-sorted histogram |

## How it works

1. The uploaded image is drawn to an offscreen `<canvas>` and downscaled to keep analysis fast.
2. Transparent pixels are discarded, then remaining pixels are grouped into near-identical buckets (within ~8/255 per channel) and averaged into a representative color.
3. Chromatic colors are sorted by hue and neutrals by lightness; each color's share of the sampled pixels becomes its percentage.
4. A custom virtualized list renders only the visible rows, so even thousands of colors scroll smoothly.

Everything runs client-side — there is no backend and no upload step.

## Screenshots

![Hexly light theme](docs/screenshot-light.png)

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
2. Browse the full list of colors, sorted by hue.
3. Click a row to copy its hex code.
4. Hit **Pick color** and click anywhere on the image to sample a specific pixel.

## Project structure

```text
Hex/
├── docs/                     # README screenshots & sample image
├── public/                   # static assets (favicon)
├── src/
│   ├── components/
│   │   ├── ui/               # Radix-based primitives (button, toast, tooltip)
│   │   ├── ColorList.tsx     # virtualized, hue-sorted color list
│   │   ├── ColorRow.tsx      # individual copyable color row
│   │   ├── Header.tsx        # logo + theme toggle
│   │   ├── ImagePreview.tsx  # canvas preview + eyedropper
│   │   └── UploadZone.tsx    # drop / browse / paste upload
│   ├── hooks/
│   │   ├── useImagePalette.ts
│   │   ├── useImageUpload.ts
│   │   └── useTheme.ts
│   ├── lib/
│   │   ├── color.ts          # rgb ↔ hex/hsl, luminance, contrast
│   │   ├── palette.ts        # full color histogram + hue sort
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
