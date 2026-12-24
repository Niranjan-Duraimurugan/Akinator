# Akinator – Guess the Famous Person

An interactive, full-stack **Akinator-style Famous Personality Guessing Game** built with **React.js (Vite)** and **Python (Flask)**.

## Repository Structure

```text
.
├── .github/workflows/ci.yml      # GitHub Actions CI (backend tests + frontend build)
├── .gitignore                    # Excludes node_modules, dist, .venv, __pycache__, .env
├── render.yaml                   # Render Blueprint for backend + frontend deployment
├── README.md
└── akinator-game/
    ├── backend/                  # Python Flask API, NLP question parser, 107-person dataset
    │   ├── app.py
    │   ├── game_engine.py
    │   ├── question_parser.py
    │   ├── dataset.json
    │   ├── questions.json
    │   ├── test_backend.py
    │   ├── requirements.txt
    │   ├── Procfile
    │   ├── runtime.txt
    │   └── .env.example
    └── frontend/                 # React + Vite glassmorphism UI
        ├── src/
        ├── index.html
        ├── package.json
        ├── vite.config.js
        ├── vercel.json
        └── .env.example
```

For full feature details and API documentation, see [akinator-game/README.md](akinator-game/README.md).

---

## Local Development

### 1. Backend (Flask)
```powershell
cd akinator-game/backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

### 2. Frontend (React + Vite)
```powershell
cd akinator-game/frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

---

## Deployment Guide

### Option A: Deploy Both Services on Render (Recommended)
1. Push this repository to GitHub.
2. In Render, click **New → Blueprint** and select your GitHub repository.
3. Render reads `render.yaml` and creates:
   - `akinator-backend` (Python Web Service using `gunicorn`)
   - `akinator-frontend` (Static Site from `dist/`)
4. Update `CORS_ORIGINS` on `akinator-backend` to match your live frontend URL, and `VITE_API_BASE_URL` on `akinator-frontend` to `https://<your-backend>.onrender.com/api`.

### Option B: Backend on Render + Frontend on Vercel
1. **Backend (Render Web Service)**:
   - Root Directory: `akinator-game/backend`
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `gunicorn app:app --bind 0.0.0.0:$PORT`
   - Env Vars: `FLASK_ENV=production`, `SECRET_KEY=<random>`, `CORS_ORIGINS=https://<your-vercel-app>.vercel.app`
2. **Frontend (Vercel)**:
   - Root Directory: `akinator-game/frontend`
   - Framework Preset: `Vite`
   - Env Var: `VITE_API_BASE_URL=https://<your-backend>.onrender.com/api`
