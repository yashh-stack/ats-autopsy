# ATS Autopsy & Impact Sniper

**Live App:** [https://ats-autopsy.ai.studio/](https://ats-autopsy.ai.studio/)

Full-stack ATS resume diagnostics, Google XYZ impact scoring, and recruiter outreach copilot built with React, TypeScript, Express, and `@google/genai` (`gemini-3.8-flash`) with an offline client-side heuristic fallback.

## Architecture

- **Client-Side Heuristic Engine (`src/utils/heuristics.ts`):** Instant offline fallback for keyword alignment, seniority calibration, Google XYZ bullet scoring, and pitch generation when `GEMINI_API_KEY` is unavailable or rate-limited.
- **Express Gemini Proxy (`server.ts`):**
  - `POST /api/gemini/analyze`: Server-side `@google/genai` (`gemini-3.8-flash`) structured JSON analysis with allowlisted career/seniority parameters, prompt-injection isolation, payload caps, and per-IP rate limiting.
  - `POST /api/parse-resume`: Transient in-memory extraction for `.pdf` (`unpdf` + Gemini OCR fallback), `.docx` (`mammoth`), and `.txt`/`.md` files (10 MB limit).
- **ATS-Safe PDF Export (`src/utils/pdfExport.ts`):** Single-column, parser-friendly PDF generation via `jspdf`.
- **Application Tracker (`src/components/ApplicationTracker.tsx`):** `localStorage`-backed pipeline tracker across 6 career tracks (`Engineering & AI`, `Product & Design`, `Data & Analytics`, `Marketing & Growth`, `Sales & Business`, `Operations & Finance`).

## Project Structure

```text
ats-autopsy/
├── server.ts                  # Express API proxy, rate limiter, & Vite middleware
├── index.html                 # App entry & typography
├── metadata.json              # AI Studio app metadata
├── .env.example               # Environment variable template
├── package.json               # Dependencies & scripts
└── src/
    ├── App.tsx                # Main workspace & state orchestration
    ├── components/            # UI panels (InputPanel, TriVectorGauges, DisqualificationMatrix,
    │                          # PitchConsole, InterviewDrills, ResumeBuilder, ApplicationTracker)
    ├── data/demoData.ts       # Sample JD & resume presets
    ├── types/index.ts         # Shared TypeScript interfaces
    └── utils/
        ├── heuristics.ts      # Offline deterministic ATS & XYZ scoring engine
        └── pdfExport.ts       # Single-column ATS-safe PDF exporter
```

## Environment Setup

Copy `.env.example` to `.env` and configure your Gemini API key:

```bash
cp .env.example .env
```

```env
GEMINI_API_KEY="your-gemini-api-key"
APP_URL="http://localhost:3000"
```

## Local Development

Using **Bun**:

```bash
bun install
bun run dev        # Starts Express + Vite dev server on http://localhost:3000
bun run lint       # TypeScript typecheck (tsc --noEmit)
bun run build      # Production Vite build
```

Using **npm**:

```bash
npm install
npm run dev        # Starts Express + Vite dev server on http://localhost:3000
npm run lint       # TypeScript typecheck (tsc --noEmit)
npm run build      # Production Vite build
```
