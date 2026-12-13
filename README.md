# MediScope AI — Autonomous Health Intelligence Agent

An autonomous medical research platform for researchers, medical students, and healthcare professionals. MediScope AI investigates clinical and biomedical research questions via live web navigation, extracts structured metadata from credible sources (PubMed, WHO, NIH, CDC), compares scientific evidence across studies, flags conflicting findings, and supports natural-language follow-up conversations grounded strictly in retrieved evidence.

> **Research Scope Notice:** MediScope AI is strictly a biomedical research and evidence synthesis tool. It is **not** a patient consultation, appointment booking, or disease diagnosis platform.

---

## Architecture & Tech Stack

- **Frontend:** React 18 + Vite, Tailwind CSS (`Inter` typography with `JetBrains Mono` for identifiers), subtle UI animations, Lucide icons, LocalStorage per-user research history
- **Backend:** Node.js + Express, Zod validation, salted `scrypt` password auth + HMAC-SHA256 session tokens + Google Identity Services ID token verification, Server-Sent Events (SSE) for real-time per-source extraction progress
- **Live Web Research Engine:** TinyFish Search API (`api.search.tinyfish.ai`) + TinyFish Browser Automation SSE API (`agent.tinyfish.ai/v1/automation/run-sse`) with structured `output_schema` extraction + TinyFish Fetch API (`api.fetch.tinyfish.ai`) for live follow-up verification

---

## Key Features

- **Authentication & Researcher Accounts:** Email/Password Sign Up & Log In, Google Sign-Up / Sign-In (when `GOOGLE_CLIENT_ID` / `VITE_GOOGLE_CLIENT_ID` are set), and Log Out.
- **Dedicated Researcher Profile Page:** Overview, Saved Studies, Research History, and Settings tabs with inline profile editor (full name, clinical role, institution, medical specialty, ORCID iD, research bio, preferred sources) and real activity statistics.
- **Concurrent Autonomous Research:** Investigates PubMed, WHO, NIH, and CDC concurrently with real-time SSE extraction status and live TinyFish browser preview links.
- **Structured 9-Section Evidence Dossiers:** Executive Summary, Key Scientific Findings, Individual Source Cards (marking missing metadata as `"Not reported"`), Comparative Evidence Table (`Agrees` / `Conflicts` / `Cannot be directly compared`), Supporting & Conflicting Evidence, Limitations & Gaps, Source References, and Contextual Research Copilot.
- **Report Export, Citation Copy & Study Bookmarks:** Export full reports as Markdown (`.md`) or JSON (`.json`), filter source cards by evidence stance, copy formatted citations, and bookmark studies to your profile.

---

## Project Structure

```
.
├── .env.example                 # Environment variable template
├── package.json                 # Workspace convenience scripts
├── backend/
│   ├── package.json
│   └── src/
│       ├── authStore.js         # Salted scrypt auth, HMAC tokens, user profile & bookmark store
│       ├── config.js            # Loads env configuration securely
│       ├── medicalSources.js    # PubMed, WHO, NIH, CDC source configs & suggested questions
│       ├── tinyfishClient.js    # Concurrent TinyFish Search + Automation SSE + schema normalization
│       ├── evidenceEngine.js    # Cross-source evidence comparison, synthesis & grounded follow-up copilot
│       ├── routes/auth.js       # /api/auth/{config,signup,login,google,me,profile,bookmarks,logout}
│       ├── routes/research.js   # /api/health, /api/sources, /api/research/{stream,synthesize,followup}
│       └── index.js             # Express server entrypoint
└── frontend/
    ├── public/images/hero-lab.jpg
    ├── index.html
    ├── tailwind.config.js
    ├── vite.config.js           # Proxies /api -> http://localhost:3001
    └── src/
        ├── App.jsx
        ├── utils/api.js
        ├── utils/authStorage.js
        ├── utils/historyStorage.js
        ├── utils/reportExport.js
        └── components/
            ├── AuthPage.jsx
            ├── ProfilePage.jsx
            ├── Navbar.jsx
            ├── Footer.jsx
            ├── LandingPage.jsx
            ├── WorkspaceSidebar.jsx
            ├── ResearchWorkspace.jsx
            ├── ResearchResults.jsx
            ├── EvidenceComparisonTable.jsx
            └── ResearchCopilot.jsx
```

---

## Environment Setup

1. Copy `.env.example` to `.env` in the repository root (or export the variables in your shell):

```env
TINYFISH_API_KEY=your_tinyfish_api_key_here
TINYFISH_API_URL=
PORT=3001
AUTH_SECRET=
ALLOWED_ORIGINS=http://localhost:5173
GOOGLE_CLIENT_ID=
VITE_API_URL=
VITE_GOOGLE_CLIENT_ID=
```

* `TINYFISH_API_KEY` is required on the backend and is **never** exposed to the frontend.
* `TINYFISH_API_URL` is optional (defaults to `https://agent.tinyfish.ai` for automation and `https://api.search.tinyfish.ai` / `https://api.fetch.tinyfish.ai` for search/fetch).
* `ALLOWED_ORIGINS` is a comma-separated list of allowed frontend origins on the backend (e.g., `https://your-app.vercel.app,http://localhost:5173`).
* `VITE_API_URL` is unset during local development (`npm run dev` proxies `/api` to `http://localhost:3001`), while `frontend/.env.production` configures `VITE_API_URL=https://buidai.onrender.com` for production builds (overridable in Vercel Environment Variables).
* `GOOGLE_CLIENT_ID` and `VITE_GOOGLE_CLIENT_ID` are optional; configure an OAuth 2.0 Web Client ID from Google Cloud Console to activate live Google Sign-Up / Sign-In.
* Optional: set `OPENAI_API_KEY` or `GEMINI_API_KEY` in `.env` if you want LLM-enhanced prose synthesis on top of the strictly grounded evidence engine.

---

## Deployment (Render Backend + Vercel Frontend)

### Backend (Render)
- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment Variables:**
  - `TINYFISH_API_KEY=<your_key>`
  - `AUTH_SECRET=<strong_random_secret>`
  - `ALLOWED_ORIGINS=https://buidai-theta.vercel.app` (comma-separated if adding additional origins)
  - `DAILY_RESEARCH_LIMIT=15` (per-user daily live TinyFish investigation cap)
  - `DAILY_FOLLOWUP_LIMIT=40` (per-user daily copilot query cap)
  - Optional: `GOOGLE_CLIENT_ID`, `TINYFISH_API_URL`

### Frontend (Vercel)
- **Framework Preset:** `Vite`
- **Root Directory:** `frontend` (or repo root `.`; both `frontend/vercel.json` and root `vercel.json` include SPA rewrites)
- **Build Command:** `npm run build` (when Root Directory is `frontend`)
- **Output Directory:** `dist` (when Root Directory is `frontend`)
- **Environment Variables:**
  - `VITE_API_URL=https://buidai.onrender.com`
  - Optional: `VITE_GOOGLE_CLIENT_ID`

---

## Running Locally

### 1. Install Dependencies

```bash
npm run install:all
```

### 2. Start the Backend (Port 3001)

```bash
npm run dev:backend
```

### 3. Start the Frontend (Port 5173)

In a second terminal:

```bash
npm run dev:frontend
```

Open `http://localhost:5173` in your browser.
