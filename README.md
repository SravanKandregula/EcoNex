# EcoNex

AI-driven pollution source identification, 48-hour forecasting, satellite trend analysis, interactive hotspot heatmaps, and GRAP policy action dashboard for Delhi-NCR.

## Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS
- **Maps & Charts:** Leaflet, `leaflet.heat`, Recharts
- **Icons & Motion:** `lucide-react`, Motion
- **Backend & AI:** Express, TypeScript (`tsx`), Google Gemini (`@google/genai`)

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm start
```

Type-check:

```bash
npm run lint
```

## Project Structure

- `src/` — frontend dashboard components, maps, and visualizations
- `server.ts` — Express server and server-side Gemini integration
- `metadata.json` — project metadata and capability summary
