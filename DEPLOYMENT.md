# Deployment Guide

This guide covers deploying the AI Medical Report Assistant to a production
environment. The architecture is container-based, so it works on any host
that can run Docker: a single VPS, AWS EC2, GCP Compute Engine, DigitalOcean,
Azure VM, etc.

## 1. Production Checklist

Before deploying:

- [ ] Generate a strong, unique `JWT_SECRET_KEY` (`openssl rand -hex 32`) — never reuse the dev value
- [ ] Set `APP_ENV=production` and `DEBUG=false` in `backend/.env`
- [ ] Use a managed PostgreSQL instance (RDS, Cloud SQL, etc.) or a hardened self-hosted one, not the dev container defaults
- [ ] Set `POSTGRES_PASSWORD` to a strong, unique value
- [ ] Set `FRONTEND_ORIGIN` to your real frontend domain (e.g. `https://app.yourdomain.com`) — CORS will reject anything else
- [ ] Put a reverse proxy (Nginx, Caddy, or a managed load balancer) in front of both services with TLS termination
- [ ] Plan persistent storage for `chroma_data` and `storage/reports` volumes (or migrate `STORAGE_BACKEND` to `s3`)
- [ ] Set up automated PostgreSQL backups
- [ ] Rotate/secure your `OPENAI_API_KEY` / `GEMINI_API_KEY` via your host's secrets manager rather than committing them to `.env` in the repo

## 2. Single-Server Deployment (Docker Compose)

This is the simplest path for a small-to-medium deployment.

1. Provision a VM (e.g. Ubuntu 22.04, 2 vCPU / 4GB RAM minimum) and install Docker + Docker Compose.

2. Clone the repository onto the server and set production env values as in the checklist above.

3. Put a reverse proxy in front of it. Example Nginx config:

   ```nginx
   server {
       listen 80;
       server_name app.yourdomain.com;

       location /api/ {
           proxy_pass http://localhost:8000/;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
       }

       location / {
           proxy_pass http://localhost:3000;
           proxy_set_header Host $host;
       }
   }
   ```

   Then add TLS with Certbot:
   ```bash
   sudo certbot --nginx -d app.yourdomain.com
   ```

4. Update `NEXT_PUBLIC_API_URL` (frontend build arg) to `https://app.yourdomain.com/api/v1` and rebuild.

5. Start the stack:
   ```bash
   docker compose -f docker-compose.yml up -d --build
   ```

6. Confirm migrations ran cleanly:
   ```bash
   docker compose logs backend | grep -i alembic
   ```

## 3. Scaling Beyond a Single Server

- **Backend**: run multiple FastAPI/Uvicorn replicas behind a load balancer. The app is stateless aside from the DB/vector store, so horizontal scaling is straightforward. Switch Uvicorn to run with Gunicorn workers (`gunicorn -k uvicorn.workers.UvicornWorker main:app -w 4`) for better multi-core utilization per instance.
- **Database**: move to a managed PostgreSQL service with read replicas if read load grows.
- **ChromaDB**: for multi-instance backend deployments, run ChromaDB as its own server (HTTP client mode) rather than embedded `PersistentClient`, so all backend replicas share one vector index.
- **File storage**: switch `STORAGE_BACKEND=s3` (implement an `S3Storage` class matching `BaseStorage` in `services/storage.py`) so uploaded PDFs aren't tied to a single server's disk.
- **Frontend**: deploy as a standalone Next.js build behind a CDN (Vercel, or any platform supporting the Next.js standalone output already configured in `next.config.js`).

## 4. Environment Variables Reference

All production secrets live in `backend/.env` (never commit this file). See
`backend/.env.example` for the full list with comments. Key ones to double-check
for production:

| Variable | Production guidance |
|---|---|
| `JWT_SECRET_KEY` | Unique, 32+ random chars, rotate periodically |
| `DATABASE_URL` | Points to managed Postgres, uses SSL if supported |
| `FRONTEND_ORIGIN` | Exact production frontend URL, no wildcards |
| `LLM_PROVIDER` | `openai` or `gemini` |
| `STORAGE_BACKEND` | `s3` recommended at scale |
| `RATE_LIMIT_AUTH` / `RATE_LIMIT_CHAT` | Tune based on expected traffic |

## 5. Zero-Downtime Migrations

The Docker Compose backend command runs `alembic upgrade head` on every
container start. For zero-downtime deploys with multiple replicas, run
migrations as a separate one-off step before rolling out new backend
containers, rather than letting every replica race to migrate:

```bash
docker compose run --rm backend alembic upgrade head
docker compose up -d --no-deps --build backend
```

## 6. Monitoring

- Backend logs are structured via `loguru`; ship them to your logging stack of choice (e.g. CloudWatch, Loki, Datadog agent) by redirecting container stdout.
- `GET /health` is a basic liveness endpoint suitable for load balancer health checks.
- Track `activity_logs` table growth and API error rates as your two primary operational signals.
