# Setup Guide

## Prerequisites

- Docker and Docker Compose (recommended path)
- OR for manual setup: Python 3.12, Node.js 20, PostgreSQL 16

You'll also need:
- An OpenAI API key (`OPENAI_API_KEY`) and/or a Gemini API key (`GEMINI_API_KEY`)

## Option A: Docker (recommended)

1. Clone/unzip the project and `cd medical-report-assistant`

2. Copy environment files:
   ```bash
   cp .env.example .env
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env.local
   ```

3. Edit `backend/.env`:
   - Set `JWT_SECRET_KEY` to a long random string: `openssl rand -hex 32`
   - Set `LLM_PROVIDER` to `openai` or `gemini`
   - Fill in `OPENAI_API_KEY` and/or `GEMINI_API_KEY`
   - Set a strong `POSTGRES_PASSWORD` (must match the root `.env`)

4. Build and start everything:
   ```bash
   docker compose up --build
   ```
   This starts PostgreSQL, runs Alembic migrations automatically, starts the
   FastAPI backend on port 8000, and the Next.js frontend on port 3000.

5. Open the app:
   - Frontend: http://localhost:3000
   - API docs: http://localhost:8000/docs

6. Register a user through the UI, then promote it to admin if needed:
   ```bash
   docker compose exec backend python scripts/make_admin.py you@example.com
   ```

## Option B: Manual (without Docker)

### Backend

```bash
cd backend
python3.12 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

cp .env.example .env
# edit .env: set DATABASE_URL to your local Postgres instance, add API keys

alembic upgrade head
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Make sure a local PostgreSQL database matching `DATABASE_URL` exists before
running migrations:
```sql
CREATE DATABASE medassist_db;
CREATE USER medassist WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE medassist_db TO medassist;
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Visit http://localhost:3000.

## Common Issues

- **"No extractable text found in PDF"** — the PDF is likely a scanned image
  without embedded text. OCR support would need to be added to
  `backend/rag/pdf_loader.py`.
- **401 errors right after login** — check that `JWT_SECRET_KEY` is the same
  across backend restarts (changing it invalidates all existing tokens).
- **ChromaDB permission errors in Docker** — make sure the `chroma_data`
  volume is writable; `docker compose down -v` and rebuild if it gets into a
  bad state during development.
