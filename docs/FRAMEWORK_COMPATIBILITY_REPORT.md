# Framework Compatibility Report — FastAPI Integration

**Phase:** 1 — Audit & Architecture Decision  
**Decision Rule:** Preserve the existing working application whenever technically feasible.

---

## 1. Compatibility Question

Can **FastAPI (Python)** integrate with the existing Hidden Gem Cafe frontend and a shared Admin Panel without replacing or migrating the current frontend framework?

**Answer: Yes — 100% compatible.**  
The existing frontend is a zero-build **Vanilla HTML5 + CSS3 + ES Modules** application. Native browser `fetch()` calls to a FastAPI REST API require no framework migration, no bundler changes, and no visual redesign.

---

## 2. Options Evaluation

### Option A — Preserve Existing Framework (Recommended)
- Keep `index.html`, `main.css`, `app.js`, `sections.js`, GSAP `3.15.0`, Lenis `1.3.26`, and Three.js `0.186.1` completely intact.
- Deploy FastAPI as a separate backend service (Render) backed by PostgreSQL.
- Add small, isolated ES module(s) (e.g., `menu-api.js`, `cart.js`, `checkout.js`) loaded via `#wp-importmap` to:
  - Hydrate the `.menu-broadsheet` and `.menu-sidebar` from `GET /api/menu` while preserving exact DOM classes (`.menu-panel`, `.menu-item`, `.cat-head`) and re-binding `IntersectionObserver` / `ScrollTrigger`.
  - Provide non-intrusive cart & Cash-on-Delivery (COD) checkout drawer UI with Haversine 3 km delivery radius validation.
- Build the shared Admin Panel as an isolated static SPA (e.g., `/admin/index.html` + dedicated JS/CSS) consuming FastAPI admin endpoints.

### Option B — Minimal Refactoring
- Same architecture as Option A, with minimal structural cleanup:
  - Unify or automate sync between root (`index.html`, `wp-content/`) and `site/` so there is a single source of truth for static deployments and `run_server.py`.
  - Add an API base URL configuration key in `#emg-topas-data` (or a small `config.js`) for local vs. production FastAPI URLs.

### Option C — Framework Migration (e.g., Next.js) — NOT Recommended
- **Technical necessity:** None. There is no SSR, routing, or state-management requirement that cannot be solved cleanly with Vanilla ES Modules + FastAPI REST APIs.
- **Affected functionality & risks:**
  - Rewriting `app.js`, `sections.js`, GSAP `SplitText`/`ScrollTrigger`, `Lenis`, and 6 custom Three.js WebGL2 modules (`gl/*.js`) into React/Next.js components risks SSR/hydration mismatches, WebGL context loss, broken ScrollTrigger pin calculations, and CSS cascade regressions.
  - Adds unnecessary Node.js build complexity, dependencies, and maintenance overhead without visual or functional benefit.

---

## 3. Comparison Table

| Criterion | Option A: Preserve Existing | Option B: Minimal Refactoring | Option C: Migrate to Next.js |
| :--- | :--- | :--- | :--- |
| **Preserves Approved Menu & Design** | Yes (100%) | Yes (100%) | High risk of regressions |
| **Preserves GSAP + Three.js + Lenis** | Yes (native) | Yes (native) | Requires complex React wrappers |
| **FastAPI REST Integration** | Native `fetch()` | Native `fetch()` | `fetch()` / proxy |
| **Admin Panel Support** | Isolated `/admin/` page | Isolated `/admin/` page | Coupled into Next.js app |
| **Build Complexity** | Zero-build (unchanged) | Zero-build (unchanged) | High (Node, React, Next.js) |
| **Implementation Risk** | Very Low | Very Low | High |
| **Time to Production** | Fastest | Fast | Slowest |

---

## 4. Final Recommendation

**Adopt Option A (with Option B's minimal config & single-source-of-truth hygiene).**  
Preserve the existing Vanilla HTML/CSS/ES-Module frontend unchanged in visual design, animations, and routing. Connect it to a standalone **FastAPI + PostgreSQL** backend via HTTPS REST APIs, and add an isolated `/admin/` interface for shared management. **Next.js migration is not necessary and is explicitly rejected.**
