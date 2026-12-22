# Free-Tier Production Deployment Architecture — Hidden Gem Cafe

---

## 1. Architecture Overview

```mermaid
flowchart LR
    USER["Customer & Admin Browsers"] -- "HTTPS" --> VERCEL["Vercel Static Hosting\n(/, /admin/, /wp-content/*)"]
    USER -- "HTTPS REST + CORS" --> RENDER["Render Free Web Service\n(FastAPI + Uvicorn)"]
    WA["WhatsApp Customer"] <--> XOFT["XoftAPI Gateway\n(xoftapi.lajix.com)"]
    XOFT -- "HTTPS Webhook + X-Webhook-Secret" --> RENDER
    RENDER -- "SQLAlchemy + SSL" --> NEON[("Neon Free PostgreSQL\n1 GB Persistent Storage")]
    UP["UptimeRobot Free\n(5-min HTTP /api/v1/health)"] --> RENDER
    UP --> VERCEL
```

---

## 2. Verified Free-Tier Limits & Caveats

| Component | Service | Verified Limits & Important Caveats |
| :--- | :--- | :--- |
| **Frontend & Images** | **Vercel** (`vercel.json`) | 100 GB bandwidth/mo, 1M CDN requests/mo. **Terms Note:** Vercel Hobby is restricted to non-commercial/personal projects; commercial revenue-generating sites require Vercel Pro or an alternative commercial-friendly static host (e.g., Cloudflare Pages Free). |
| **Backend API** | **Render Free Web Service** (`render.yaml`) | 750 free instance hours/mo, 512 MB RAM, shared CPU. **Spins down after 15 minutes of inactivity** (causing cold-start latency on first request). Ephemeral local disk (zero persistent file uploads). |
| **Database** | **Neon Free Tier** *(Recommended over Render Free Postgres)* | **1 GB persistent PostgreSQL storage**, 100 CU-hours/mo, scales down on idle (short cold start), SSL required. *(Render Free PostgreSQL expires and deletes data after **30 days**, so it is NOT recommended for production).* |
| **Monitoring** | **UptimeRobot Free** | Up to 50 monitors, **fixed 5-minute check interval**, 90-day log retention, commercial use permitted. |
| **WhatsApp** | **XoftAPI** | Self-hosted/managed gateway (`xoftapi.lajix.com`). Incoming webhook payload schema must be verified on XoftAPI dashboard before live activation. |
