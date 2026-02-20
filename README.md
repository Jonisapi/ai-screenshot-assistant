# Academic + AI Screenshot Extension/App

This project now supports **two modes** in the same codebase:

- **Academic** mode (web + extension): upload docs and run source-grounded workflows.
- **AI Screenshot** mode (extension): analyze captured page screenshots.

## Run locally (web)

```bash
npm install
npm run dev -- --host 0.0.0.0 --port 4173
```

Open:

- `http://localhost:4173/?mode=academic` (works in any browser)
- `http://localhost:4173/?mode=screenshot` (shows a warning unless running in Chrome extension context)

## Chrome extension (unpacked)

```bash
npm run build
```

Then in Chrome:

1. Open `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select this project's `dist/` folder

The side panel entry is `index.html` from the manifest, and mode switching is available inside the UI.

## Shareable code link

You can share this repository link with others; they can:

1. Clone the repo
2. Run `npm install`
3. Run `npm run dev -- --host 0.0.0.0 --port 4173`
4. Open `?mode=academic` directly in their browser

This makes Academic mode easy to use without requiring extension APIs.
