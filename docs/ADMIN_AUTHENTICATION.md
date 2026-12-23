# Admin Authentication — Hidden Gem Cafe

---

## 1. Security Model

- **Password Hashing:** `hashlib.scrypt` with a 16-byte random salt (`n=16384, r=8, p=1`) and constant-time `hmac.compare_digest` verification. Plaintext passwords are never stored or returned.
- **Tokens:** Signed HS256 JWTs (`exp`, `iat`, `sub`, `role`, `jti`) using `SECRET_KEY`.
- **Cookie & Bearer Support:** `POST /api/v1/admin/auth/login` returns the Bearer JWT and sets an `HttpOnly`, `SameSite=Lax` (`Secure` in production) cookie `hg_admin_token`. `get_current_admin` accepts either `Authorization: Bearer <token>` or the `hg_admin_token` cookie.
- **Logout / Revocation:** `POST /api/v1/admin/auth/logout` revokes the token's `jti` in PostgreSQL (`RevokedToken`) and clears `hg_admin_token`.
- **Inactive Accounts:** Users with `is_active = false` are rejected at login (`403`) and on authenticated requests (`401`).
- **No Public Registration:** Admin accounts cannot be self-registered publicly.
- **Super Admin Login Entry:** `/admin/` checks `GET /api/v1/admin/auth/me` on load to resume an existing valid session, and displays a bottom Super Admin entry card (`owner@hiddengemcafe.com`, `super_admin` badge) that prefills the email and focuses the password input without storing or hardcoding any password.

---

## 2. Endpoints

- `POST /api/v1/admin/auth/login` -> `{ access_token, token_type, expires_in, user }`
- `POST /api/v1/admin/auth/logout` -> `{ status: "logged_out" }`
- `GET /api/v1/admin/auth/me` -> Current `AdminUserResponse` (excludes `password_hash`)

---

## 3. Bootstrap Super-Admin CLI

Create the initial `super_admin` securely via CLI (never hardcoded in source):

```powershell
cd backend
.\.venv\Scripts\python.exe -m app.cli create-super-admin --name "Owner" --email "owner@hiddengemcafe.com" --password "<STRONG_PASSWORD>"
```

Or pass `ADMIN_BOOTSTRAP_PASSWORD` via environment variable.
