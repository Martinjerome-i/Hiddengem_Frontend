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

1. Import `Martinjerome-i/hiddengem` in Vercel.
2. Leave **Framework Preset** as `Other`, **Build Command** empty, and **Output Directory** as `.` (repository root).
3. Update `apiBaseUrl` in `index.html` (`#emg-topas-data`) / `admin/admin-api.js` (or configure custom domain `api.hiddengemcafe.com` pointing to Render) before going live.
4. **Licensing Note:** Vercel Hobby is for non-commercial use; upgrade to Vercel Pro or deploy the same static root on Cloudflare Pages Free for commercial operations.
