# MediScope AI — Autonomous Health Intelligence Agent

An autonomous medical research platform for researchers, medical students, and healthcare professionals. MediScope AI investigates clinical and biomedical research questions via live web navigation, extracts structured metadata from credible sources (PubMed, WHO, NIH, CDC), compares scientific evidence across studies, flags conflicting findings, and supports natural-language follow-up conversations grounded strictly in retrieved evidence.

> **Research Scope Notice:** MediScope AI is strictly a biomedical research and evidence synthesis tool. It is **not** a patient consultation, appointment booking, or disease diagnosis platform.

---

## Architecture & Tech Stack

- **Frontend:** React 18 + Vite, Tailwind CSS, Lucide icons, LocalStorage research history
- **Backend:** Node.js + Express, Zod validation, Server-Sent Events (SSE) for real-time per-source extraction progress
- **Live Web Research Engine:** TinyFish Search API (`api.search.tinyfish.ai`) + TinyFish Browser Automation SSE API (`agent.tinyfish.ai/v1/automation/run-sse`) with structured `output_schema` extraction + TinyFish Fetch API (`api.fetch.tinyfish.ai`) for live follow-up verification

---

## Project Structure

```
.
├── .env.example                 # Environment variable template (TINYFISH_API_KEY, TINYFISH_API_URL)
├── package.json                 # Workspace convenience scripts
├── backend/
│   ├── package.json
│   └── src/
│       ├── config.js            # Loads env configuration securely
│       ├── medicalSources.js    # PubMed, WHO, NIH, CDC source configs & suggested questions
│       ├── tinyfishClient.js    # Concurrent TinyFish Search + Automation SSE + schema normalization
│       ├── evidenceEngine.js    # Cross-source evidence comparison, synthesis & grounded follow-up copilot
│       ├── routes/research.js   # /api/health, /api/sources, /api/research/stream, /api/research, /api/research/followup
│       └── index.js             # Express server entrypoint
└── frontend/
    ├── public/images/hero-lab.jpg
    ├── index.html
    ├── tailwind.config.js
    ├── vite.config.js           # Proxies /api -> http://localhost:3001
    └── src/
        ├── App.jsx
        ├── utils/historyStorage.js
        └── components/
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
```

* `TINYFISH_API_KEY` is required on the backend and is **never** exposed to the frontend.
* `TINYFISH_API_URL` is optional (defaults to `https://agent.tinyfish.ai` for automation and `https://api.search.tinyfish.ai` / `https://api.fetch.tinyfish.ai` for search/fetch).
* Optional: set `OPENAI_API_KEY` or `GEMINI_API_KEY` in `.env` if you want LLM-enhanced prose synthesis on top of the strictly grounded evidence engine.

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

---

## Demo Walkthrough

1. **Landing Page (`/`):** Click **Start Research** in the navbar or hero section (`Discover Evidence. Advance Science.`).
2. **Research Workspace:**
   - Select one of the suggested research questions or enter your own clinical/biomedical query.
   - Choose at least 2 credible medical sources (e.g., **PubMed**, **NIH**, **WHO**, **CDC**).
   - Click **Start Research** to launch concurrent live TinyFish extractions and watch real-time progress events (including live browser `streaming_url` links).
3. **Structured Research Results:** Review all 9 report sections:
   - Executive Summary, Key Scientific Findings, Individual Source Cards (with missing fields marked `"Not reported"`), Comparative Evidence Table (`Agrees` / `Conflicts` / `Cannot be directly compared`), Supporting Evidence, Conflicting Evidence, Research Limitations & Gaps, Source References, and the **Contextual Research Copilot**.
4. **Follow-up Conversations:** Ask follow-up questions in the **Contextual Research Copilot** grounded in the retrieved studies, or toggle **Live TinyFish follow-up lookup** to fetch additional evidence in real time.
