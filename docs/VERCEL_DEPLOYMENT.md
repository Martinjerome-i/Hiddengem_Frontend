# Vercel Frontend Deployment Guide — Hidden Gem Cafe

**Config File:** `vercel.json` (repository root)

---

## 1. Configuration Details

- Serves root `index.html`, `/admin/` (`admin/index.html`), and `/wp-content/*` directly as static assets (zero build step).
- Sets security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`).
- Marks `/admin/*` with `X-Robots-Tag: noindex, nofollow`.
- Sets `Cache-Control: public, max-age=31536000, immutable` on `/wp-content/themes/emg-topas/assets/*`.

---

## 2. User Dashboard Steps

1. Import `Martinjerome-i/Hiddengem_Frontend` in Vercel.
2. Leave **Framework Preset** as `Other`, **Build Command** empty, and **Output Directory** as `.` (repository root).
3. Customer (`wp-content/themes/emg-topas/assets/js/modules/api.js` and `site/` mirror) and admin (`admin/admin-api.js` and `site/` mirror) clients default to `https://gemapi.luvvite.shop/api/v1` in production and `http://127.0.0.1:8000/api/v1` on `localhost`/`127.0.0.1` (overridable via `#emg-topas-data` `apiBaseUrl` in `index.html`).
4. Ensure the backend `CORS_ALLOWED_ORIGINS` includes the deployed Vercel frontend origin(s) and `TRUSTED_HOSTS` includes `gemapi.luvvite.shop`.
5. **Licensing Note:** Vercel Hobby is for non-commercial use; upgrade to Vercel Pro or deploy the same static root on Cloudflare Pages Free for commercial operations.
