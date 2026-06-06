# AI Career & Mental Health Assistant

A full-stack AI-powered platform for college students combining mental health assessment, resume analysis, elective recommendation, and AI counseling.

---

## Architecture

```
React (port 3000)
    ↕ REST API
Node.js / Express (port 5000)
    ↕ HTTP
Python Flask ML (port 5001)
    ↕
MongoDB (port 27017)
```

---

## Tech Stack

| Layer       | Technology                               |
|-------------|------------------------------------------|
| Frontend    | React 18, React Router 6                 |
| Backend     | Node.js, Express, Mongoose               |
| ML Service  | Python Flask, scikit-learn, OpenAI API   |
| Database    | MongoDB                                  |
| Auth        | JWT (JSON Web Tokens)                    |
| DevOps      | Docker, Docker Compose                   |

---

## Features

1. **Mental Health Assessment** — PHQ-9 depression screening & PSS stress survey with ML-powered risk prediction (Random Forest)
2. **Resume Analyzer** — Upload PDF/Word resume → auto-extract skills, experience, education → get top 5 matched career paths
3. **Elective Recommender** — Input interests + CGPA → TF-IDF + collaborative filtering → personalised ranked elective suggestions
4. **AI Counselor Chatbot** — Persistent chat sessions with GPT-3.5 counseling persona; falls back to keyword-based responses without an OpenAI key

---

## Quick Start (Docker)

### 1. Clone & configure

```bash
git clone <repo-url>
cd ai-career-mental-health
cp .env.example .env
# Edit .env — add your OPENAI_API_KEY and a strong JWT_SECRET
```

### 2. Start all services

```bash
docker-compose up --build
```

Services start in order: MongoDB → Flask → Node → React.
Open **http://localhost:3000** in your browser.

### 3. Seed electives database (first run only)

```bash
docker-compose exec server node seed.js
```

---

## Local Development (No Docker)

### Prerequisites
- Node.js 18+
- Python 3.10+
- MongoDB running locally

### Backend (Node.js)

```bash
cd server
npm install
cp ../.env.example .env   # edit MONGO_URI, FLASK_URL, JWT_SECRET
npm run dev               # starts on port 5000
```

### ML Microservice (Flask)

```bash
cd ml-service
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py                   # starts on port 5001
```

### Frontend (React)

```bash
cd client
npm install
REACT_APP_API_URL=http://localhost:5000 npm start   # opens on port 3000
```

---

## Project Structure

```
ai-career-mental-health/
├── client/                        # React frontend
│   └── src/
│       ├── api/                   # Axios + service wrappers
│       ├── components/layout/     # Sidebar layout
│       ├── context/               # Auth context (global state)
│       └── pages/                 # One file per feature page
│           ├── DashboardPage.js
│           ├── DepressionPage.js
│           ├── ResumePage.js
│           ├── ElectivesPage.js
│           ├── ChatbotPage.js
│           ├── LoginPage.js
│           └── RegisterPage.js
│
├── server/                        # Node.js + Express
│   ├── config/db.js               # MongoDB connection
│   ├── middleware/                 # auth, errorHandler, upload (multer)
│   ├── models/                    # Mongoose schemas
│   │   ├── User.js
│   │   ├── Assessment.js
│   │   ├── Resume.js
│   │   ├── ChatSession.js
│   │   └── Elective.js
│   ├── routes/                    # REST endpoints
│   │   ├── auth.routes.js         # POST /api/auth/register|login, GET /me
│   │   ├── mental.routes.js       # GET questions, POST assess, GET history
│   │   ├── resume.routes.js       # POST upload, GET /, GET /:id
│   │   ├── electives.routes.js    # POST recommend, GET /, GET history
│   │   └── chat.routes.js         # CRUD sessions + POST message
│   ├── services/flaskProxy.js     # Internal Node→Flask HTTP calls
│   ├── seed.js                    # Populate electives collection
│   └── app.js                     # Express entry point
│
└── ml-service/                    # Python Flask ML microservice
    ├── app.py                     # Flask entry point + blueprint registration
    ├── routes/                    # One blueprint per feature
    ├── services/
    │   ├── depression_service.py  # RandomForest PHQ/PSS predictor (auto-trains)
    │   ├── resume_service.py      # PDF/DOCX text extraction + skill & career matching
    │   ├── electives_service.py   # TF-IDF cosine similarity ranker
    │   └── chatbot_service.py     # OpenAI GPT-3.5 counselor with keyword fallback
    └── models/                    # Auto-saved .pkl files after first run
```

---

## API Reference

### Auth
| Method | Endpoint              | Body / Params             | Auth |
|--------|-----------------------|---------------------------|------|
| POST   | /api/auth/register    | name, email, password      | –    |
| POST   | /api/auth/login       | email, password            | –    |
| GET    | /api/auth/me          | –                         | JWT  |

### Mental Health
| Method | Endpoint                    | Body / Params             | Auth |
|--------|-----------------------------|---------------------------|------|
| GET    | /api/mental/questions/:type | type = depression\|stress  | JWT  |
| POST   | /api/mental/assess          | type, responses[]          | JWT  |
| GET    | /api/mental/history         | –                         | JWT  |

### Resume
| Method | Endpoint            | Body / Params        | Auth |
|--------|---------------------|----------------------|------|
| POST   | /api/resume/upload  | multipart: resume    | JWT  |
| GET    | /api/resume         | –                    | JWT  |
| GET    | /api/resume/:id     | –                    | JWT  |

### Electives
| Method | Endpoint                  | Body / Params                        | Auth |
|--------|---------------------------|--------------------------------------|------|
| POST   | /api/electives/recommend  | interests[], cgpa, completedCourses[] | JWT  |
| GET    | /api/electives            | dept?, search?                       | JWT  |
| GET    | /api/electives/history    | –                                    | JWT  |

### Chat
| Method | Endpoint              | Body / Params            | Auth |
|--------|-----------------------|--------------------------|------|
| POST   | /api/chat/session     | title?                   | JWT  |
| GET    | /api/chat/sessions    | –                        | JWT  |
| GET    | /api/chat/session/:id | –                        | JWT  |
| POST   | /api/chat/message     | sessionId, message       | JWT  |
| DELETE | /api/chat/session/:id | –                        | JWT  |

---

## Team Division of Work

| Member | Module               | Files to own                                                 |
|--------|----------------------|--------------------------------------------------------------|
| 1      | React UI — Mental + Electives | `DepressionPage.js`, `ElectivesPage.js`         |
| 2      | React UI — Resume + Chat      | `ResumePage.js`, `ChatbotPage.js`               |
| 3      | Node — Auth + Mental Health   | `auth.routes.js`, `mental.routes.js`, `User.js`, `Assessment.js` |
| 4      | Node — Resume + Chat + Proxy  | `resume.routes.js`, `chat.routes.js`, `flaskProxy.js`        |
| 5      | Flask — Depression + Electives| `depression_service.py`, `electives_service.py` |
| 6      | Flask — Resume NLP + Chatbot  | `resume_service.py`, `chatbot_service.py`       |

---

## Environment Variables

| Variable         | Where used  | Description                     |
|------------------|-------------|---------------------------------|
| `JWT_SECRET`     | server/     | Secret for signing JWT tokens   |
| `MONGO_URI`      | server/     | MongoDB connection string       |
| `FLASK_URL`      | server/     | Base URL of Flask ML service    |
| `OPENAI_API_KEY` | ml-service/ | OpenAI key for GPT-3.5 chatbot  |

The chatbot works without an OpenAI key — it uses intelligent keyword-based fallback responses.

---

## ML Models

### Depression Predictor (RandomForest)
- **Input**: Array of 9 PHQ-9 responses (0–3 each)
- **Output**: `score`, `riskLevel` (low/moderate/high), `probabilities`, `recommendation`
- **Training**: Auto-trains on synthetic PHQ-9 data on first run; saves `.pkl` to `ml-service/models/`
- **Upgrade path**: Replace synthetic data with a real dataset (DASS-21, PHQ-9 public datasets) and retrain

### Resume Parser (Rule-based NLP)
- **Input**: Base64-encoded PDF or DOCX file
- **Process**: Extract text → match against 50+ skill keywords across 6 categories → score against 8 career profiles
- **Output**: `skills[]`, `experience[]`, `education[]`, `suggestedCareers[]` with match scores

### Elective Recommender (TF-IDF + Rating Blend)
- **Input**: `interests[]`, `cgpa`, `completedCourses[]`, available electives
- **Process**: TF-IDF cosine similarity (70%) + normalised rating (25%) + CGPA bonus (5%)
- **Output**: Top 6 ranked electives with match scores and human-readable reasons

### Chatbot (GPT-3.5 + Keyword Fallback)
- **Online**: GPT-3.5-turbo with a mental health counselor system prompt, 8-turn context window
- **Offline**: Keyword-matching fallback covering depression, stress, career, and elective queries

---

## Crisis Resources (built into chatbot)

- **iCall** (India): 9152987821
- **Vandrevala Foundation**: 1860-2662-345
- **iCall online**: icallhelpline.org

---

## License

MIT
