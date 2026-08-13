# ResumeIQ — AI Resume Analyzer & Job-Fit Scorer

**CODEGNAN HACKATHON — DATA MAVERICKS**

ResumeIQ is a production-style, AI-powered web application designed to bridge the gap between job seekers and recruiters. It parses resumes in PDF or DOCX formats, extracts technical skill taxonomies, calculates a transparent 5-part weighted job-fit score (0–100) using TF-IDF text vectorization and cosine similarity, performs ATS quality checks, generates actionable career recommendations, and enables recruiters to conduct bulk resume screening and candidate ranking.

---

## 🚀 Key Features

### 🎓 Students / Job Seekers
* **Authentication**: Secure JWT registration, login, and password hashing.
* **Resume Parsing**: Real-time text & section extraction from PDF (`PyMuPDF`) and DOCX (`python-docx`).
* **Job Fit Scoring**: Transparent 0–100 match score composed of:
  * **Skills Match (50%)**
  * **Semantic Text Similarity (20%)** (TF-IDF + Cosine Similarity)
  * **Experience Requirement (15%)**
  * **Education Criteria (5%)**
  * **ATS Quality Check (10%)**
* **Matched vs Missing Skills**: Positive chips for detected competencies; negative chips ("Not detected in resume") for job skill gaps.
* **ATS & Formatting Checker**: Identifies missing contact details, section headings, and layout issues.
* **Explainable Feedback**: Auto-generates natural language summaries explaining why a candidate received their score.
* **Downloadable Reports**: Generates downloadable PDF candidate reports using ReportLab.
* **Analysis History**: View and track all past job fit scores.

### 💼 Recruiters
* **Job Posting Manager**: Create and manage job roles with automated skill keyword extraction.
* **Bulk Resume Screening**: Multi-file upload (PDF/DOCX) with automated batch parsing and scoring.
* **Candidate Ranking**: Objective, real-time candidate leaderboard sorted by fit score.
* **Recruiter Analytics**: Fit score distribution bar charts and aggregated most commonly missing skills across candidate pools.

### 🛡️ System Admin
* **Admin Dashboard**: System-wide statistics (total users, students, recruiters, resumes, jobs, analyses).
* **User Management**: View and manage application users with role-based restrictions.

---

## 🛠️ Tech Stack

### Frontend
* **Core**: React 18 + Vite
* **Styling**: Tailwind CSS + Lucide React Icons
* **Visualization**: Recharts (Radar, Bar charts, Score distribution)
* **API Client**: Axios with Bearer token interceptor
* **Routing**: React Router v6 with `ProtectedRoute` guards

### Backend
* **Framework**: Python FastAPI + Uvicorn
* **Database**: SQLite (SQLAlchemy ORM + Pydantic v2 schemas)
* **Authentication**: JWT (`python-jose`) + `passlib` with `bcrypt`
* **Resume Parsers**: PyMuPDF (`fitz`), `python-docx`
* **AI / NLP Engine**: `scikit-learn` (TF-IDF Vectorizer & Cosine Similarity), custom skill taxonomy normalizer (100+ technical terms and alias mapping)
* **PDF Report Generator**: ReportLab

---

## 📐 Application Architecture

```
                               ┌──────────────────────┐
                               │  React 18 + Vite UI  │
                               │  (Tailwind CSS)      │
                               └──────────┬───────────┘
                                          │ Axios REST API
                                          ▼
                               ┌──────────────────────┐
                               │  FastAPI Backend     │
                               └──────────┬───────────┘
                                          │
        ┌─────────────────────────────────┼─────────────────────────────────┐
        ▼                                 ▼                                 ▼
┌──────────────┐                 ┌─────────────────┐               ┌─────────────────┐
│ SQLite DB    │                 │ NLP AI Engine   │               │ Resume Parsers  │
│ (SQLAlchemy) │                 │ TF-IDF + Cosine │               │ PyMuPDF + Docx  │
└──────────────┘                 └─────────────────┘               └─────────────────┘
```

---

## ⚡ Quick Start & Setup

### 1. Prerequisites
* Python 3.10+
* Node.js v18+

### 2. Backend Setup
```bash
# Navigate to backend folder
cd backend

# Install dependencies
pip install -r requirements.txt

# Start FastAPI server
uvicorn app.main:app --reload --port 8000
```
Backend API interactive documentation will be live at: `http://localhost:8000/docs`

### 3. Frontend Setup
```bash
# Open a new terminal and navigate to frontend folder
cd frontend

# Install npm packages
npm install

# Start Vite development server
npm run dev
```
Frontend Web App will be live at: `http://localhost:5173`

---

## 🔑 Pre-seeded Demo Credentials

ResumeIQ automatically seeds initial sample data on first startup for zero-setup hackathon testing:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Student** | `student@demo.com` | `password123` |
| **Recruiter** | `recruiter@demo.com` | `password123` |
| **Admin** | `admin@demo.com` | `password123` |

---

## 🧪 Running Automated Tests

Run backend unit and NLP integration tests using pytest:

```bash
cd backend
python -m pytest -v
```

---

## 🌟 End-to-End Hackathon Demo Flow

1. **Sign In as Student**: Log in with `student@demo.com` / `password123`.
2. **Analyze Resume**: Upload a PDF/DOCX resume and paste a software developer job description.
3. **Review Results**: Observe the 0–100 radial score, matched/missing skill chips, score breakdown chart, ATS check, recommendations, and click **Download PDF Report**.
4. **Sign In as Recruiter**: Log in with `recruiter@demo.com` / `password123`.
5. **Bulk Resume Screening**: Go to **Bulk Screening**, upload 3–5 candidate resumes, and click **Start Bulk Analysis**.
6. **Rank Candidates**: View candidate rankings leaderboard and explore aggregated recruiter analytics.
