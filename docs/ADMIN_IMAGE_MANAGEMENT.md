# Free Git-Based Product Image Management — Hidden Gem Cafe

**Storage Strategy:** Zero paid external storage (no S3, R2, Cloudinary, or Render Persistent Disk).

---

## 1. How It Works

1. All approved product/category images live in Git under:
   - `site/wp-content/themes/emg-topas/assets/img/menu/` (and mirrored in `wp-content/themes/emg-topas/assets/img/menu/`).
2. `manifest.json` indexes all 22 approved `.png` and `.webp` menu assets.
3. The Admin Panel displays thumbnail previews and filenames from `manifest.json` and stores only the relative path (e.g., `/wp-content/themes/emg-topas/assets/img/menu/menu-snacks.png`) in PostgreSQL `image_url`.
4. `ExternalUrlStorageProvider.validate_url()` enforces that `image_url` starts with `/wp-content/themes/emg-topas/assets/img/`, has an allowed image extension (`.jpg`, `.jpeg`, `.png`, `.webp`), and contains no `..`, backslashes, or unapproved remote URLs.

---

## 2. Adding New Product Images (Limitation)

- Direct browser file upload is intentionally **not** implemented.
- **Workflow:** Add optimized `.webp`/`.png`/`.jpg` assets to `site/wp-content/themes/emg-topas/assets/img/menu/` (and mirror to `wp-content/...`), register them in `manifest.json`, commit and push to GitHub, and deploy the static frontend before selecting them in `/admin/`.
