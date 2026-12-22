# Admin Panel Architecture — Hidden Gem Cafe

**Route:** `/admin/` (`site/admin/` mirrored to `admin/` at root)  
**Stack:** Zero-build Vanilla HTML5, CSS3, and native JavaScript ES Modules (`/admin/admin-api.js`, `/admin/admin-app.js`, `/admin/admin.css`).

---

## 1. Isolation & Design Rules

- Completely isolated from customer-facing `index.html`, `main.css`, GSAP, Lenis, and Three.js assets.
- Styled consistently with Hidden Gem Cafe's brand palette (`--rouge: #b21236`, `--creme: #efefe3`, `--jaune: #feb914`).
- Responsive sidebar + mobile navigation drawer for desktop, tablet, and mobile.

---

## 2. Authentication & Token Storage

- Uses `POST /api/v1/admin/auth/login`, `POST /api/v1/admin/auth/logout`, and `GET /api/v1/admin/auth/me`.
- **In-Memory Token Storage:** The Bearer JWT is held **strictly in memory** inside `admin-api.js` (never stored in `localStorage` or `sessionStorage`).
- **401 Expiry Handling:** Any `401` response clears the in-memory token and returns the user to the login screen.
- **Future HttpOnly Cookie Upgrade Path:** If cross-tab persistence without in-memory re-login is desired later, `admin_auth.py` `/login` can set an `HttpOnly; Secure; SameSite=Lax` cookie and `get_current_admin` can read it alongside `HTTPBearer`.
