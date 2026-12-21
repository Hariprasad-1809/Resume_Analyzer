# RoleMatch AI — Resume Role Match Analyzer

An AI-powered web application that evaluates a candidate's PDF resume against any target job role. Instead of an opaque keyword score, it combines PDF layout auditing, structured section extraction, local sentence-transformer embeddings (`all-MiniLM-L6-v2`), and optional OpenRouter LLM feedback into an explainable 100-point report.

Live Demo: https://resume-analyzer-swart-two.vercel.app/

---

## Architecture

```mermaid
flowchart TB
    User["User Browser"] --> FE["Next.js 16 Frontend (App Router, Tailwind CSS, Recharts)"]

    FE -->|"GET /api/v1/resume/roles"| API["FastAPI Backend (/api/v1)"]
    FE -->|"POST /api/v1/resume/analyze (PDF + Job Title)"| API
    FE -->|"GET /api/v1/resume/analysis/{id}"| API

    subgraph Backend["Backend Services"]
        API --> Sec["Security & File Validation (%PDF header, 5 MB limit)"]
        Sec --> Analysis["AnalysisService Orchestrator"]
        Analysis --> Parser["ParserService (PyMuPDF text & layout audit)"]
        Analysis --> Extractor["ExtractorService (Sections, skills, projects, experience)"]
        Analysis --> Matcher["MatchingService (RapidFuzz + all-MiniLM-L6-v2 embeddings)"]
        Analysis --> Recommender["RecommendationService"]
        Recommender -->|"When OPENROUTER_API_KEY is set"| LLM["OpenRouter LLM API"]
        Recommender -->|"Fallback / no key / credits over"| Rules["Rule-Based Recommendation Engine"]
    end

    Analysis --> DB[("SQLite / PostgreSQL (SQLAlchemy ORM)")]
    API -->|"JSON AnalysisResponse"| FE
```

---

## Features

- **PDF Validation & Layout Audit**: Validates `%PDF` magic headers and the 5 MB limit, extracts text with PyMuPDF, and checks page count, average font size, and font families.
- **Structured Section Extraction**: Detects summary, education, experience, projects, skills, certifications, and achievements with confidence scores.
- **Explainable 100-Point Role Scoring**:
  - **Required Skills (`40 pts`)** & **Preferred Skills (`15 pts`)** via normalized & RapidFuzz matching
  - **Experience Alignment (`20 pts`)** via `all-MiniLM-L6-v2` cosine similarity and years comparison
  - **Projects (`10 pts`)** & **Education (`5 pts`)**
  - **Section Structure (`5 pts`)** & **Formatting (`5 pts`)**
- **Evidence-Backed Recommendations**: Generates recruiter review, prioritized improvement cards, a Top 10 action plan, a 7/30/60/90-day learning roadmap, technical interview prep, and expandable project/experience audits via OpenRouter or the built-in rule engine.
- **Redesigned Frontend UI**: Built with Next.js 16, React 19, Tailwind CSS v4, and Recharts, featuring dark/light theme parity, an interactive role-match preview on the landing page, and responsive navigation.

---

## Tech Stack

### Backend
- **Framework**: Python 3.10+, FastAPI, Uvicorn
- **Parsing & NLP**: PyMuPDF (`fitz`), Sentence-Transformers (`all-MiniLM-L6-v2`), RapidFuzz, scikit-learn
- **AI Integration**: OpenRouter API (`httpx`)
- **Database & ORM**: SQLite (default) or PostgreSQL via SQLAlchemy 2.0
- **Validation**: Pydantic v2 & `pydantic-settings`

### Frontend
- **Framework**: Next.js 16 (App Router, Turbopack, TypeScript)
- **Styling & Icons**: Tailwind CSS v4, Lucide React
- **Data Visualization & Forms**: Recharts, Axios, React Dropzone

---

## Project Structure

```text
Resume_Analyzer/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── v1/
│   │   │       ├── endpoints/
│   │   │       │   ├── ai_analysis.py    # Direct AI analysis endpoint (/api/v1/ai/analyze)
│   │   │       │   └── resume.py         # Upload, roles, and analysis detail endpoints
│   │   │       └── router.py             # API v1 router registration
│   │   ├── core/
│   │   │   ├── config.py                 # Pydantic settings (case-insensitive env loading)
│   │   │   ├── database.py               # SQLAlchemy engine and session management
│   │   │   ├── exceptions.py             # Custom HTTP exception classes
│   │   │   └── security.py               # PDF magic-header and file size validation
│   │   ├── db/
│   │   │   └── seed.py                   # Idempotent JobProfile seeding on startup
│   │   ├── models/                       # SQLAlchemy ORM models (Resume, Analysis, JobProfile)
│   │   ├── prompts/                      # Structured OpenRouter prompt templates
│   │   ├── schemas/                      # Pydantic request/response schemas
│   │   ├── services/                     # Analysis, parser, extractor, matcher, recommender, OpenRouter
│   │   └── main.py                       # FastAPI application, CORS, and startup lifecycle
│   ├── uploads/                          # Uploaded PDF storage (git-ignored)
│   ├── .env.example                      # Backend environment template
│   ├── Dockerfile                        # Backend container definition
│   └── requirements.txt                  # Python dependencies
├── frontend/
│   ├── public/                           # Static SVG assets
│   ├── src/
│   │   ├── app/
│   │   │   ├── about/page.tsx            # Mission and scoring methodology
│   │   │   ├── dashboard/[id]/page.tsx   # Full recruiter report & radar visualization
│   │   │   ├── features/page.tsx         # Platform capabilities overview
│   │   │   ├── upload/page.tsx           # Target role selection & PDF dropzone
│   │   │   ├── globals.css               # Design tokens, dark/light themes, utilities
│   │   │   ├── layout.tsx                # Root layout, fonts, skip link, Chrome
│   │   │   ├── not-found.tsx             # 404 page
│   │   │   └── page.tsx                  # Landing page with interactive preview
│   │   ├── components/
│   │   │   ├── Footer.tsx                # Site footer
│   │   │   ├── Navbar.tsx                # Responsive header & mobile drawer
│   │   │   └── ThemeProvider.tsx         # Dark/light theme context
│   │   └── lib/
│   │       └── api.ts                    # Axios client and backend base URL resolver
│   ├── .env.example                      # Frontend environment template
│   ├── next.config.ts                    # Next.js configuration
│   └── package.json                      # Node dependencies & scripts
├── LICENSE                               # MIT License
└── README.md                             # Project documentation
```

---

## Environment Setup

> [!CAUTION]
> Never commit `.env` or `.env.local` files containing API keys or secrets. Both are ignored by `.gitignore`.

### 1. Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env`:

```env
DATABASE_URL=sqlite:///./sql_app.db
ENV=development
PROJECT_NAME="Resume Role Match Analyzer"
ALLOWED_ORIGINS=["http://localhost:3000","http://127.0.0.1:3000"]

# Optional: enables LLM-generated recommendations via OpenRouter
OPENROUTER_API_KEY=your_openrouter_api_key_here
OPENROUTER_MODEL=nvidia/nemotron-3-ultra-550b-a55b:free
OPENROUTER_URL=https://openrouter.ai/api/v1/chat/completions
```

### 2. Frontend (`frontend/.env.local`)
Copy `frontend/.env.example` to `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

---

## Running Locally

### 1. Start the Backend

```bash
cd backend
python -m venv venv

# Windows
.\venv\Scripts\activate
# macOS / Linux
source venv/bin/activate

pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --log-level warning
```

- **API Base URL**: `http://127.0.0.1:8000`
- **Swagger UI**: `http://127.0.0.1:8000/docs`
- **ReDoc**: `http://127.0.0.1:8000/redoc`

### 2. Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

- **Frontend URL**: `http://localhost:3000`

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/resume/roles` | List seeded target job roles |
| `POST` | `/api/v1/resume/analyze` | Upload a PDF resume and target job title for full evaluation |
| `GET` | `/api/v1/resume/analysis/{id}` | Retrieve a specific evaluation report by ID |
| `POST` | `/api/v1/ai/analyze` | Run direct AI analysis on structured JSON resume data |

---

## License

Distributed under the MIT License. See [LICENSE](file:///C:/Users/HP/Desktop/Resume_Analyzer/LICENSE) for details.
