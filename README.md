# AI Medical Report Assistant

A full-stack application for uploading medical reports (PDF) and chatting with
them using Retrieval-Augmented Generation (RAG), with voice interaction,
persistent memory, and an admin panel.

> **This application provides informational assistance only and is not a
> substitute for professional medical advice, diagnosis, or treatment.**

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15, React, TypeScript, Tailwind CSS, Zustand, React Query |
| Backend | Python 3.12, FastAPI, SQLAlchemy, Alembic, Pydantic |
| Database | PostgreSQL |
| Vector Store | ChromaDB |
| AI | LangChain, OpenAI GPT and/or Gemini (switchable) |
| Voice | OpenAI Whisper (STT), OpenAI TTS |
| Auth | JWT (access + refresh tokens), bcrypt |
| Deployment | Docker, Docker Compose |

## Features

1. **Authentication** — register, login, logout, refresh tokens, change password, protected routes
2. **Dashboard** — upload/search/delete PDF reports
3. **RAG Chat** — ask questions about your reports, get grounded answers with cited source excerpts
4. **Conversation Memory** — chat history persisted per user/report; user-level memory carried into future prompts
5. **Voice Assistant** — record a question, get it transcribed, get the answer read back aloud
6. **Report Summarization** — key findings, important values, abnormal values, plain-language explanation
7. **Admin Panel** — user list, system stats, activity logs (role-gated)

## Project Structure

```
medical-report-assistant/
├── backend/
│   ├── api/v1/          # route handlers
│   ├── auth/            # JWT, password hashing, FastAPI dependencies
│   ├── database/        # SQLAlchemy session/engine
│   ├── models/          # ORM models
│   ├── schemas/         # Pydantic request/response schemas
│   ├── services/        # storage + LLM provider abstraction
│   ├── rag/             # PDF loading, chunking, chat, summarization
│   ├── embeddings/      # ChromaDB wrapper
│   ├── memory/          # persistent user memory
│   ├── voice/           # STT/TTS services
│   ├── admin/           # admin queries
│   ├── alembic/         # DB migrations
│   └── main.py          # FastAPI entrypoint
└── frontend/
    ├── app/              # Next.js pages (login, register, dashboard, chat, admin)
    ├── components/       # shared UI components
    ├── services/         # API call wrappers per domain
    ├── store/            # Zustand auth store
    ├── lib/              # API client with auto token refresh
    └── types/            # shared TypeScript types
```

## Quick Start (Docker)

See [SETUP.md](./SETUP.md) for full instructions. Short version:

```bash
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
# edit backend/.env: add your OPENAI_API_KEY / GEMINI_API_KEY and a real JWT_SECRET_KEY

docker compose up --build
```

- Backend Swagger docs: http://localhost:8000/docs
- Frontend: http://localhost:3000

To make a user an admin:
```bash
docker compose exec backend python scripts/make_admin.py you@example.com
```

## Switching LLM Providers

Set `LLM_PROVIDER=openai` or `LLM_PROVIDER=gemini` in `backend/.env`. Both
providers implement the same interface (`services/llm/base.py`), so chat,
embeddings, and summarization all work unchanged regardless of which is active.

## Database Schema

```
Users          id, name, email, password_hash, role, created_at
Reports        id, user_id, file_name, file_path, chroma_namespace, upload_date
Chats          id, user_id, report_id, question, answer, source_chunks, timestamp
Memories       id, user_id, memory_text, memory_type, created_at
ActivityLogs   id, user_id, action, timestamp
```

## API Endpoints

```
POST   /api/v1/auth/register
POST   /api/v1/auth/login
POST   /api/v1/auth/refresh
POST   /api/v1/auth/logout
GET    /api/v1/auth/me
POST   /api/v1/auth/change-password

POST   /api/v1/reports/upload
GET    /api/v1/reports
GET    /api/v1/reports/{id}
GET    /api/v1/reports/{id}/download
DELETE /api/v1/reports/{id}

POST   /api/v1/chat
GET    /api/v1/chat/history

POST   /api/v1/summary

POST   /api/v1/voice/transcribe
POST   /api/v1/voice/speak

GET    /api/v1/admin/users
GET    /api/v1/admin/reports
GET    /api/v1/admin/stats
GET    /api/v1/admin/logs
```

Full interactive docs are auto-generated at `/docs` (Swagger) and `/redoc`.

## Further Reading

- [SETUP.md](./SETUP.md) — local installation guide
- [DEPLOYMENT.md](./DEPLOYMENT.md) — production deployment guide
- [TESTING.md](./TESTING.md) — testing guide
