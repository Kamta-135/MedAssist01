# Testing Guide

## Backend Tests

Tests use `pytest` with an isolated SQLite database (no Postgres/Docker
required) and FastAPI's `TestClient`. LLM/voice calls are not exercised by
the included tests since they require real API keys — see "Testing AI
features" below for how to extend coverage there.

### Running tests

```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
pytest -v
```

With coverage:
```bash
pytest --cov=. --cov-report=term-missing
```

### What's covered

- `tests/test_jwt.py` — token creation/verification, password hashing (unit, no DB)
- `tests/test_auth.py` — register, login, duplicate email rejection, wrong password rejection, `/me`, refresh flow (integration, via TestClient)
- `tests/test_text_chunker.py` — chunking behavior on empty/short/long text

### Suggested additional tests to write as the app grows

- **Report routes**: upload a real small PDF fixture, assert metadata is saved and ownership checks work (a user can't fetch another user's report)
- **Chat routes**: mock `services.llm.factory.get_llm_provider` to return a fake provider with deterministic `embed_texts`/`chat_completion`, so chat logic can be tested without real API calls or cost
- **Admin routes**: assert a non-admin user gets a 403 on `/admin/*` endpoints
- **Rate limiting**: hit `/auth/login` more than `RATE_LIMIT_AUTH` times and assert a 429

### Testing AI features

For RAG/chat/summary/voice, the cleanest approach is dependency injection at
the test boundary:

```python
from services.llm.base import BaseLLMProvider

class FakeLLMProvider(BaseLLMProvider):
    def embed_texts(self, texts): return [[0.1] * 8 for _ in texts]
    def embed_query(self, text): return [0.1] * 8
    def chat_completion(self, system_prompt, user_prompt, temperature=0.3):
        return "This is a fake deterministic answer for testing."
```

Then override `get_llm_provider` in the test's dependency overrides (or via
`unittest.mock.patch`) so chat/summary endpoints can be tested end-to-end
without hitting OpenAI/Gemini.

## Frontend Tests

The frontend doesn't ship with a test suite by default to keep initial setup
light, but the structure supports adding one cleanly:

- **Unit tests**: add Vitest or Jest + React Testing Library for components in `components/` and `hooks/`
- **Service layer tests**: `services/*.ts` are pure functions wrapping `apiRequest` — mock `fetch` and assert the right URL/method/body is sent
- **E2E tests**: Playwright or Cypress for the full register → login → upload → chat flow against a running Docker Compose stack

Example setup if you add Vitest:
```bash
cd frontend
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom
```

## Manual QA Checklist

Before any release, manually verify:

- [ ] Register, login, logout, and refresh-token flow (let an access token expire and confirm auto-refresh kicks in)
- [ ] Upload a real PDF report, confirm it shows up in the dashboard
- [ ] Ask a question referencing actual values in the report, confirm the answer and source citation are correct
- [ ] Generate a summary and confirm abnormal values match the report
- [ ] Record a voice question and confirm transcription + spoken response work
- [ ] Delete a report and confirm its vectors are also removed (re-asking the same question afterward should return "no relevant information")
- [ ] Log in as a non-admin and confirm `/admin` is blocked; promote via `make_admin.py` and confirm access opens up
