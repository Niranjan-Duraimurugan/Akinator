# Akinator – Guess the Famous Person

An interactive, full-stack **Akinator-style Famous Personality Guessing Game** built with **React.js (Vite)** on the frontend and **Python (Flask)** on the backend.

## Features

- **107 Verified Living Personalities** across 11 categories (Indian & International actors/actresses, male & female sportspersons, entrepreneurs, scientists, politicians, and other public figures).
- **Server-Side Secret Selection**: Each game generates a unique session ID and selects a random personality using `secrets.choice`. The secret identity is never sent to the client until won or revealed.
- **Dual Question Modes**:
  - **Predefined Questions**: One-click curated questions across gender, nationality, profession, sport, and industry.
  - **Custom Natural-Language Questions**: Rule-based Python NLP parser maps phrases and synonyms (e.g., *"Is he a cricketer?"*, *"Is this person a Bollywood actor?"*) to dataset attributes. Unsupported questions safely return `"Sorry, I cannot answer that question. Try asking another question."`
- **Real-Time Candidate Filtering**: Tracks and displays how many candidates match all YES/NO answers so far without altering the originally selected secret person.
- **Searchable Autocomplete Guessing**: Guess at any time using the public personality directory with up to **3 guesses** per game and alternate-name matching.
- **Modern Glassmorphism UI**: Responsive dark navy & purple gradient design with smooth animations, Lucide icons, and shareable results.
- **Optional MongoDB History**: Set `MONGODB_URI` in `.env` to persist completed game statistics.

## Project Structure

```text
akinator-game/
├── backend/
│   ├── app.py
│   ├── game_engine.py
│   ├── question_parser.py
│   ├── dataset.json
│   ├── questions.json
│   ├── test_backend.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── About.jsx
│   │   │   ├── Game.jsx
│   │   │   ├── GuessInput.jsx
│   │   │   ├── Landing.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── QuestionHistory.jsx
│   │   │   ├── QuestionPanel.jsx
│   │   │   └── Result.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Setup & Installation

### 1. Backend (Python + Flask)

```bash
cd akinator-game/backend
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
```

Optional: copy `.env.example` to `.env` and configure `PORT`, `SECRET_KEY`, `CORS_ORIGINS`, or `MONGODB_URI`.

Run backend tests:
```bash
python -m unittest test_backend.py -v
```

Start the Flask API server:
```bash
python app.py
```
The backend runs on `http://127.0.0.1:5000`.

### 2. Frontend (React + Vite)

Open a new terminal:
```bash
cd akinator-game/frontend
npm install
npm run dev
```
The frontend runs on `http://localhost:5173` and proxies `/api/*` requests to `http://127.0.0.1:5000`.

## API Endpoints

- `GET /api/health` – Backend health check and dataset count
- `GET /api/questions` – Predefined questions list
- `GET /api/personality/categories` – Public categories, counts, and alphabetical personality names
- `POST /api/game/start` – Start a new game session and return `game_id`
- `POST /api/game/restart` – Start a fresh game session
- `POST /api/game/ask` – Ask a question (`game_id`, `question`) -> returns `YES`, `NO`, or `UNKNOWN`
- `POST /api/game/guess` – Submit a guess (`game_id`, `guess`) -> returns match status or reveals after 3 failed attempts
- `POST /api/game/reveal` – Reveal the secret personality for `game_id`
