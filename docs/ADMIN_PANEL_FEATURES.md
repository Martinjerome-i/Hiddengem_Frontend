# Admin Panel Features — Hidden Gem Cafe

---

## 1. Dashboard (`GET /api/v1/admin/dashboard`)
- Displays real PostgreSQL counts: Total Orders, Today's Orders (`Asia/Kolkata`), Website Orders, WhatsApp Orders, and per-status counts (`pending`, `confirmed`, `preparing`, `ready`, `delivered`, `cancelled`).
- **Collected Sales (Paid Only):** Sums `total_amount` strictly where `payment_status == 'paid'` (excludes uncollected COD orders).

## 2. Order Management (`/admin/orders`)
- Search by order number, customer name, or phone; filter by `status`, `source` (`website` | `whatsapp`), `payment_status`, `date_from`, and `sort` (`newest` | `oldest`) with pagination.
- Detail modal shows full customer contact, delivery address & coordinates, historical item snapshots, status history, and valid next status transitions (with `expected_status` concurrency guard and mandatory cancellation reason).

## 3. Catalog Management (Categories, Subcategories, Products)
- Full create, edit, display order, active/inactive toggle, and soft-delete (`DELETE`).
- Products separate `is_available` (in stock) from `is_active` (menu visibility) and enforce non-negative INR prices.

## 4. Settings & Admin Users
- **Settings:** Business profile (`GET/PATCH /api/v1/admin/settings/business`) and Delivery settings (`GET/PATCH /api/v1/admin/settings/delivery`).
- **Admin Users (`GET/POST/PATCH /api/v1/admin/users`):** `super_admin` can create users and toggle active status (with self-deactivation guard); `admin` has read-only user list; `manager` has no access (`403`).
