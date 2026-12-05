# SocraticLab — AI-Powered Interactive Learning Companion

An AI-powered Interactive Learning Companion (**Teach, Don't Tell**) built with **React (Vite + Tailwind CSS)**, **Node.js + Express**, **MongoDB (Mongoose)**, and the **Google Gemini API** (`@google/genai`).

## Features & Pedagogical Rules

- **Official Practice Exercise:** *Binary Search — Find the Target* on `[3, 8, 12, 17, 23, 31, 38, 42, 56]` with target `31`, visualised with 0-based indices.
- **Max 3 learner turns per run** (early completion allowed when full understanding is demonstrated; Turn 3 reveals the worked solution if still incomplete).
- **Max 2 progressive hints per run** (`HINT_1` for first mid & comparison → `HINT_2` for narrowing the remaining range).
- **Max 1 neutral clarifying question per run** (`CLARIFY` — zero clues or partial answers; does not lower understanding level).
- **Show Solution:** Reveals the official worked solution, counts as the current turn, and ends the run.
- **3 Understanding Labels:** `Demonstrated Understanding`, `Developing`, `Getting Started` — enforced by backend state, never trusted blindly from AI output.
- **1 Personalised Next Step:** Grounded in the Concept Card (including the absent-target extension when mastery is demonstrated).
- **Prompt-Injection & API Security:** Learner input is isolated as untrusted data; API keys remain strictly server-side in `backend/.env`.

## Environment Variables (`backend/.env`)

```env
GEMINI_API_KEY=your_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
PORT=5001
USE_IN_MEMORY_DB=true
MONGODB_URI=mongodb://127.0.0.1:27017/learning_companion
CORS_ORIGIN=http://localhost:5173
```

## Setup & Running Locally

### 1. Backend
```bash
cd backend
cp .env.example .env
# Edit backend/.env and set GEMINI_API_KEY
npm install
npm run dev
```
The backend listens on `http://localhost:5001`.

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` (Vite proxies `/api/*` requests to `http://localhost:5001`).

## Testing & Production Build

```bash
# Backend automated test suite (14 tests)
cd backend
npm test

# Frontend production build
cd frontend
npm run build
```
