# Render Deployment Guide — Hidden Gem Cafe Backend

**Note:** Do not deploy or provision paid resources during Phase 2. This guide prepares the repository for future deployment.

---

## 1. Render Web Service Configuration

- **Root Directory:** `backend`
- **Runtime:** Python 3.11+ (e.g., `PYTHON_VERSION=3.13.1`)
- **Build Command:**
  ```bash
  pip install -r requirements.txt
  ```
- **Start Command:**
  ```bash
  uvicorn app.main:app --host 0.0.0.0 --port $PORT
  ```
- **Health Check Path:**
  ```text
  /api/v1/health
  ```

---

## 2. Managed PostgreSQL & Migrations

1. Create a Render PostgreSQL instance (or managed PostgreSQL provider with persistent storage).
2. Convert Render's `postgres://` or `postgresql://` URL to `postgresql+psycopg://...` for `DATABASE_URL` (psycopg v3).
3. Run migrations during release/deploy:
   ```bash
   alembic upgrade head
   ```

---

## 3. Required Render Environment Variables

- `APP_NAME=Hidden Gem Cafe API`
- `APP_ENV=production`
- `DEBUG=false`
- `API_V1_PREFIX=/api/v1`
- `LOG_LEVEL=INFO`
- `SECRET_KEY=<generate with: openssl rand -hex 32>`
- `DATABASE_URL=<postgresql+psycopg://user:password@host:5432/dbname>`
- `CORS_ALLOWED_ORIGINS=https://hiddengemcafe.com,https://www.hiddengemcafe.com`
- `TRUSTED_HOSTS=<your-service>.onrender.com`

---

## 4. Monitoring

- Configure **UptimeRobot** to poll `https://<your-service>.onrender.com/api/v1/health` (and optionally `/api/v1/health/ready`) every 5 minutes.
