# WanderPlan — AI-Powered Personalized Travel Itinerary Planner

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://wanderplan-travel-planner-six.vercel.app/)
[![Demo Video](https://img.shields.io/badge/Demo_Video-Google_Drive-4285F4?style=for-the-badge&logo=googledrive&logoColor=white)](https://drive.google.com/file/d/1aC8UaEEjgHYAOV8BXu_CrY14gItYbE3r/view?usp=sharing)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Python-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL_&_Auth-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)

**WanderPlan** is a full-stack, AI-powered SaaS travel planning platform that turns destination ideas, travel dates, group size, budget, and personal interests into complete, day-by-day travel itineraries in seconds.

- **Live Application:** [wanderplan-travel-planner-six.vercel.app](https://wanderplan-travel-planner-six.vercel.app/)
- **Video Walkthrough:** [Watch the Full Demo Video (Google Drive)](https://drive.google.com/file/d/1aC8UaEEjgHYAOV8BXu_CrY14gItYbE3r/view?usp=sharing)
- **Project Documentation:** [WanderPlan_Project_Documentation.pdf](./WanderPlan_Project_Documentation.pdf)

---

## About the Project

Manual travel planning often forces travelers to juggle dozens of browser tabs—searching blogs for attractions, checking maps for routes, looking up weather forecasts, comparing hotels, and managing budgets across spreadsheets. Whether planning a quick solo weekend getaway, a romantic couple's vacation, or a multi-day group holiday, this fragmented process causes decision fatigue and wastes hours of research.

**WanderPlan** solves this by uniting **Generative AI (Groq API)**, a modern **React + Tailwind CSS** interface, a **FastAPI** backend, and **Supabase** cloud persistence into one streamlined workspace. In seconds, it produces structured morning-to-evening itineraries complete with **accommodations, transportation logistics, live Open-Meteo weather forecasts, interactive Leaflet GPS route maps, smart packing checklists, currency conversion, PDF exports, and an AI travel concierge (WanderBot)**.

---

## Demo Video

[![Watch WanderPlan Demo on Google Drive](https://img.shields.io/badge/▶_Watch_Full_Demo_Video-Google_Drive-4285F4?style=for-the-badge&logo=googledrive&logoColor=white)](https://drive.google.com/file/d/1aC8UaEEjgHYAOV8BXu_CrY14gItYbE3r/view?usp=sharing)

> Watch the full walkthrough directly on Google Drive: [https://drive.google.com/file/d/1aC8UaEEjgHYAOV8BXu_CrY14gItYbE3r/view?usp=sharing](https://drive.google.com/file/d/1aC8UaEEjgHYAOV8BXu_CrY14gItYbE3r/view?usp=sharing)

---

## Key Features

- **AI Itinerary Engine (1–90 Days):** Powered by **Groq AI (`openai/gpt-oss-120b`)** with structured JSON output, automatic 5-day chunking, and retry/recovery for weekend getaways up to multi-month expeditions.
- **Traveler Type & Group Size Personalization:** Tailors schedules, pacing, and logistics for **Solo Travelers**, **Couples**, and **Small Groups (3–25 travelers)**.
- **Accommodations & Transportation Logistics:** Generates curated stay recommendations and local transit/airport transfer guidance alongside every itinerary.
- **Interactive GPS Route Maps:** Plots numbered daily stops and route polylines on **OpenStreetMap** using **Leaflet** and **Nominatim** geocoding.
- **Live Weather Forecasts:** Integrates real-time destination forecasts via the **Open-Meteo API** (no extra API key required).
- **Interactive Itinerary Workspace:** Drag-and-drop activity reordering (`@dnd-kit`), one-click AI **Swap Stop**, single-day **Regenerate Day**, personal notes, and **Smart AI Packing Checklists**.
- **WanderBot AI Concierge:** Floating conversational assistant backed by a curated FAQ knowledge base that answers local questions and generates structured trip cards.
- **Multi-Currency, Multi-Language & Exports:** Real-time currency conversion (`USD`, `INR`, `EUR`, `GBP`, `JPY`, etc.), multi-language UI, **PDF export**, and **public shareable trip links**.
- **Guest Mode & Cloud Persistence:** Instant **Continue as Guest** exploration or full **Supabase Auth + PostgreSQL** persistence protected by Row Level Security (RLS).

---

## Real-World Scenarios

| Scenario | Traveler Profile | How WanderPlan Solves It |
|---|---|---|
| **1. Weekend Getaway** | **Solo Traveler** | Generates a balanced 2–3 day route with nearby attractions, affordable dining, and minimal research overhead. |
| **2. Personalized Vacation** | **Couple** | Creates a relaxed, scenic itinerary with curated stays, dining, single-day regeneration, and cost tracking. |
| **3. Multi-Day Group Trip** | **Small Group (3–25)** | Accepts custom group size, combines shared interests, recommends group logistics, and enables link sharing. |

---

## System Architecture

```mermaid
flowchart LR
    U["User Browser (React + Vite + Tailwind CSS)"] -->|"REST JSON /api/v1/*"| API["FastAPI Backend (Vercel Serverless)"]
    U -->|"Auth & Saved Trips (RLS)"| SB["Supabase (Auth + PostgreSQL)"]
    U -->|"Weather Forecast"| OM["Open-Meteo API"]
    U -->|"Map Tiles & Geocoding"| OSM["OpenStreetMap & Nominatim"]
    API -->|"Sanitized Prompt + JSON Mode"| GROQ["Groq API (openai/gpt-oss-120b)"]
    API -->|"FAQ Context"| KB["Knowledge Base (CSV)"]
    GROQ -->|"Structured Itinerary JSON"| API
```

---

## Tech Stack

- **Frontend:** React 18, Vite 6, Tailwind CSS v4, Framer Motion, `@dnd-kit`, `react-leaflet`, Leaflet, Axios, Lucide Icons
- **Backend:** FastAPI, Pydantic v2, Uvicorn, Groq Python SDK, `httpx`
- **AI / LLM:** Groq API (`openai/gpt-oss-120b`) + CSV Knowledge Base
- **Database & Auth:** Supabase (PostgreSQL with Row Level Security & Auth)
- **External APIs:** Open-Meteo (Weather), OpenStreetMap & Nominatim (Maps & Geocoding)
- **Deployment:** Vercel (`vercel.json` routing `/api/*` to FastAPI serverless and `/*` to Vite static frontend)

---

## Security & Production Hardening

- **Rate Limiting & Payload Caps:** Tiered per-IP sliding-window rate limiting (`40 req/min` on AI endpoints, `100 req/min` general) and `1 MB` max payload enforcement.
- **Security Headers & CSP:** `Content-Security-Policy`, `Strict-Transport-Security` (`preload`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `Cache-Control: no-store` on API routes.
- **Input & Prompt-Injection Defense:** Strict Pydantic bounds (`Literal["user", "assistant"]` chat roles, string length limits, enum validation) and regex prompt-injection filtering across all LLM endpoints.
- **Zero Hardcoded Secrets & Production Mode:** Credentials load strictly from environment variables; `/docs`, `/openapi.json`, and raw exception details are disabled in production; Supabase RLS restricts user data to `auth.uid() = user_id`.

---

## Project Structure

```text
wanderplan-travel-planner/
├── .env.example                     # Root environment template
├── vercel.json                      # Vercel routing & CSP/security headers
├── supabase_schema.sql              # Trips table + RLS policies
├── supabase_chat_schema.sql         # Chat history table + RLS policies
├── README.md
├── backend/
│   ├── .env.example                 # Backend environment template
│   ├── requirements.txt             # Python dependencies
│   ├── run.py                       # Production Uvicorn runner
│   └── app/
│       ├── config.py                # Environment & settings loader
│       ├── main.py                  # FastAPI app, rate limiter, CORS & headers
│       ├── data/
│       │   └── faq_knowledge_base.csv
│       ├── routers/
│       │   ├── chat.py              # WanderBot AI concierge endpoint
│       │   └── itineraries.py       # Generate, regenerate-day & swap-activity
│       ├── schemas/
│       │   ├── itinerary.py         # Activity, DayPlan, PackingList & ItineraryData
│       │   └── trip.py              # TripCreateRequest (with group size & validation)
│       └── services/
│           ├── groq_service.py      # Groq JSON generation, chunking & retry logic
│           └── knowledge_service.py # CSV FAQ retrieval
└── frontend/
    ├── .env.example                 # Frontend environment template
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx                  # HashRouter & route definitions
        ├── index.css                # Glassmorphism & responsive styles
        ├── components/              # TripPlanningForm, Map, Weather, Packing, WanderBot
        ├── context/                 # AuthContext, CurrencyContext, LanguageContext
        ├── pages/                   # Landing, Explore, Dashboard, TripDetail, Login/Signup
        └── services/                # api.js, supabaseClient.js, pdfExporter.js, weatherService.js
```

---

## Local Development Setup

### Prerequisites
- **Python 3.10+**
- **Node.js 18+**
- **Groq API Key** ([Groq Console](https://console.groq.com))
- **Supabase Project** ([Supabase](https://supabase.com)) — optional for local Guest Mode

### 1. Backend (FastAPI)
```bash
cd backend
python -m venv venv
venv\Scripts\activate          # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
copy .env.example .env         # Fill in GROQ_API_KEY
python run.py
```

### 2. Frontend (React + Vite)
```bash
cd frontend
npm install
copy .env.example .env         # Set VITE_API_BASE_URL=http://localhost:8000/api/v1
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 3. Running Backend Unit Tests
```bash
cd backend
python -m unittest discover -s tests -v
```
