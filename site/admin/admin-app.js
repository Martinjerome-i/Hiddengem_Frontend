import { adminFetch, setAuthToken, setOnUnauthorized } from '/admin/admin-api.js';

const root = document.getElementById('admin-root');
const FALLBACK_IMG = '/wp-content/themes/emg-topas/assets/img/menu/menu-snacks.png';

const TRANSITIONS = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['preparing', 'cancelled'],
  preparing: ['ready', 'cancelled'],
  ready: ['out_for_delivery', 'delivered', 'cancelled'],
  out_for_delivery: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
};

const state = {
  user: null,
  page: 'dashboard',
  mobileNavOpen: false,
  authError: '',
  authInfo: '',
  superAdminSelected: false,
  setupMode: false,
  manifestImages: [],
};

const SUPER_ADMIN_EMAIL = 'owner@hiddengemcafe.com';
const TEMP_TEST_SUPER_ADMIN_PASSWORD = 'Owner123';

const CAFE_LOGO_SVG = `<svg aria-hidden="true" viewBox="0 0 1447.57 860.4" xmlns="http://www.w3.org/2000/svg"><ellipse cx="723.78" cy="430.2" rx="723.78" ry="430.2" fill="#b21236"/><text fill="#efefe3" style="font-family:system-ui,sans-serif;font-weight:700;font-size:60px;letter-spacing:0.2em;text-anchor:middle" x="723.78" y="170">HIDDEN GEM CAFE</text><text fill="#efefe3" style="font-family:system-ui,sans-serif;font-weight:800;font-size:190px;letter-spacing:0.04em;text-anchor:middle;dominant-baseline:central" x="723.78" y="455">HIDDEN GEMS</text><rect x="590" y="670" width="268" height="96" rx="12" fill="#feb914"/><text fill="#880d29" style="font-family:system-ui,sans-serif;font-weight:800;font-size:44px;letter-spacing:0.16em;text-anchor:middle" x="724" y="734">POLLACHI</text></svg>`;

const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const canWrite = () => state.user && (state.user.role === 'super_admin' || state.user.role === 'admin');
const isSuperAdmin = () => state.user && state.user.role === 'super_admin';

async function loadImageManifest() {
  if (state.manifestImages.length) return state.manifestImages;
  try {
    const res = await fetch('/wp-content/themes/emg-topas/assets/img/menu/manifest.json');
    if (res.ok) {
      const data = await res.json();
      state.manifestImages = data.images || [];
    }
  } catch {
    state.manifestImages = [];
  }
  return state.manifestImages;
}

setOnUnauthorized(() => {
  state.user = null;
  state.authError = 'Your session expired or was revoked. Please sign in again.';
  render();
});

function renderLogin() {
  root.innerHTML = `
    <div class="login-shell">
      <form class="login-card" id="login-form">
        <div class="login-brand">
          <div class="login-brand__logo">${CAFE_LOGO_SVG}</div>
          <div>
            <h1>Hidden Gem Cafe</h1>
            <p style="margin:0">Admin Panel — Sign in to continue</p>
          </div>
        </div>
        ${state.authError ? `<div class="alert alert--err" role="alert">${esc(state.authError)}</div>` : ''}
        ${state.authInfo ? `<div class="alert alert--ok" role="status">${esc(state.authInfo)}</div>` : ''}
        <div class="field">
          <label for="login-email">Email</label>
          <input class="input" id="login-email" name="email" type="email" required autocomplete="username" value="${state.superAdminSelected ? esc(SUPER_ADMIN_EMAIL) : ''}" />
        </div>
        <div class="field">
          <label for="login-password">Password</label>
          <input class="input" id="login-password" name="password" type="password" required autocomplete="current-password" />
        </div>
        <button class="btn" type="submit" id="login-submit-btn" style="width:100%">${state.superAdminSelected ? 'Sign In as Super Admin' : 'Sign In'}</button>

        <div class="super-admin-divider">
          <button type="button" class="super-admin-entry ${state.superAdminSelected ? 'is-selected' : ''}" id="super-admin-entry">
            <span class="super-admin-entry__left">
              <span class="super-admin-entry__logo">${CAFE_LOGO_SVG}</span>
              <span>
                <span class="super-admin-entry__title">Super Admin</span><br/>
                <span class="super-admin-entry__meta">${esc(SUPER_ADMIN_EMAIL)}</span>
              </span>
            </span>
            <span class="super-admin-entry__badge">super_admin</span>
          </button>
          <div style="margin-top:10px;text-align:center">
            <button type="button" class="btn btn--sm btn--ghost" id="open-setup-btn">One-Time Super Admin Setup</button>
          </div>
        </div>
      </form>
    </div>
  `;

  document.getElementById('open-setup-btn')?.addEventListener('click', () => {
    state.authError = '';
    state.authInfo = '';
    state.setupMode = true;
    renderSetup();
  });

  document.getElementById('super-admin-entry').addEventListener('click', () => {
    state.superAdminSelected = true;
    const emailInput = document.getElementById('login-email');
    const pwdInput = document.getElementById('login-password');
    const submitBtn = document.getElementById('login-submit-btn');
    const entryBtn = document.getElementById('super-admin-entry');
    if (emailInput) emailInput.value = SUPER_ADMIN_EMAIL;
    if (pwdInput) pwdInput.value = TEMP_TEST_SUPER_ADMIN_PASSWORD;
    if (submitBtn) submitBtn.textContent = 'Sign In as Super Admin';
    if (entryBtn) entryBtn.classList.add('is-selected');
    if (pwdInput) pwdInput.focus();
  });

  document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    state.authError = '';
    const fd = new FormData(e.target);
    try {
      const data = await adminFetch('/admin/auth/login', {
        method: 'POST',
        body: { email: String(fd.get('email')).trim(), password: String(fd.get('password')) },
      });
      setAuthToken(data.access_token);
      state.user = data.user;
      state.page = 'dashboard';
      await loadImageManifest();
      render();
    } catch (err) {
      state.authError = err.message;
      renderLogin();
    }
  });
}

function renderSetupUnavailable(message) {
  root.innerHTML = `
    <div class="login-shell">
      <div class="login-card">
        <div class="login-brand">
          <div class="login-brand__logo">${CAFE_LOGO_SVG}</div>
          <div>
            <h1>Hidden Gem Cafe</h1>
            <p style="margin:0">One-Time Super Admin Setup</p>
          </div>
        </div>
        <div class="alert alert--err" role="alert">${esc(message)}</div>
        <button type="button" class="btn" id="back-to-login" style="width:100%">Back to Sign In</button>
      </div>
    </div>
  `;
  document.getElementById('back-to-login')?.addEventListener('click', () => {
    state.setupMode = false;
    state.authError = '';
    renderLogin();
  });
}

function formatSetupError(err) {
  const status = err && typeof err.status === 'number' ? err.status : 0;
  if (status === 0) {
    return 'Unable to reach the server. Please check your connection and try again.';
  }
  if (status === 429) {
    return 'Too many setup attempts. Please wait a minute and try again.';
  }
  if (status === 403) {
    return err.message || 'Invalid setup authorization secret.';
  }
  if (status === 400) {
    return err.message || 'Invalid setup request.';
  }
  return err.message || 'Unable to complete Super Admin setup.';
}

function renderSetupForm() {
  root.innerHTML = `
    <div class="login-shell">
      <form class="login-card" id="setup-form">
        <div class="login-brand">
          <div class="login-brand__logo">${CAFE_LOGO_SVG}</div>
          <div>
            <h1>Hidden Gem Cafe</h1>
            <p style="margin:0">One-Time Super Admin Setup</p>
          </div>
        </div>
        ${state.authError ? `<div class="alert alert--err" role="alert">${esc(state.authError)}</div>` : ''}
        <div class="field">
          <label for="setup-email">Super Admin Email</label>
          <input class="input" id="setup-email" name="email" type="email" readonly value="${esc(SUPER_ADMIN_EMAIL)}" />
        </div>
        <div class="field">
          <label for="setup-name">Display Name</label>
          <input class="input" id="setup-name" name="name" type="text" required minlength="2" value="Owner" />
        </div>
        <div class="field">
          <label for="setup-password">Temporary / New Password (min 8 chars)</label>
          <input class="input" id="setup-password" name="password" type="password" required minlength="8" autocomplete="new-password" />
        </div>
        <div class="field">
          <label for="setup-secret">Setup Authorization Secret</label>
          <input class="input" id="setup-secret" name="setup_secret" type="password" required autocomplete="off" />
        </div>
        <button class="btn" type="submit" id="setup-submit-btn" style="width:100%">Initialize Super Admin</button>
        <div style="margin-top:12px;text-align:center">
          <button type="button" class="btn btn--sm btn--ghost" id="back-to-login">Back to Sign In</button>
        </div>
      </form>
    </div>
  `;

  document.getElementById('back-to-login')?.addEventListener('click', () => {
    state.setupMode = false;
    state.authError = '';
    renderLogin();
  });

  document.getElementById('setup-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    state.authError = '';
    const fd = new FormData(e.target);
    try {
      await adminFetch('/admin/auth/setup-super-admin', {
        method: 'POST',
        suppressUnauthorized: true,
        body: {
          email: String(fd.get('email')).trim(),
          name: String(fd.get('name')).trim(),
          password: String(fd.get('password')),
          setup_secret: String(fd.get('setup_secret')),
        },
      });
      state.setupMode = false;
      state.superAdminSelected = true;
      state.authInfo = 'Super Admin account initialized. Sign in with your password.';
      if (typeof window !== 'undefined' && window.location && window.location.hash === '#setup') {
        window.location.hash = '';
      }
      renderLogin();
    } catch (err) {
      const status = err && typeof err.status === 'number' ? err.status : 0;
      if (status === 410) {
        renderSetupUnavailable('One-time Super Admin setup has already been completed.');
        return;
      }
      if (status === 404) {
        renderSetupUnavailable('Super Admin setup is currently disabled on the server.');
        return;
      }
      state.authError = formatSetupError(err);
      renderSetupForm();
    }
  });
}

async function renderSetup() {
  root.innerHTML = `
    <div class="login-shell">
      <div class="login-card">
        <div class="login-brand">
          <div class="login-brand__logo">${CAFE_LOGO_SVG}</div>
          <div>
            <h1>Hidden Gem Cafe</h1>
            <p style="margin:0">One-Time Super Admin Setup</p>
          </div>
        </div>
        <p style="margin:0">Checking setup availability…</p>
      </div>
    </div>
  `;

  try {
    const statusData = await adminFetch('/admin/auth/setup-status', { suppressUnauthorized: true });
    if (statusData.completed) {
      renderSetupUnavailable('One-time Super Admin setup has already been completed.');
      return;
    }
    if (!statusData.enabled) {
      renderSetupUnavailable('Super Admin setup is currently disabled on the server.');
      return;
    }
  } catch (err) {
    renderSetupUnavailable(formatSetupError(err));
    return;
  }

  renderSetupForm();
}

function renderShell(contentHtml) {
  if (!state.user || typeof state.user.role !== 'string') {
    state.user = null;
    renderLogin();
    return;
  }

  const navItems = [
    ['dashboard', 'Dashboard'],
    ['orders', 'Orders'],
    ['products', 'Products'],
    ['categories', 'Categories'],
    ['subcategories', 'Subcategories'],
    ['customers', 'Customers'],
    ['delivery', 'Delivery Settings'],
    ['business', 'Business Settings'],
  ];
  if (state.user.role === 'super_admin' || state.user.role === 'admin') {
    navItems.push(['users', 'Admin Users']);
    navItems.push(['audit', 'Audit Logs']);
  }

  root.innerHTML = `
    <div class="topbar-mobile">
      <strong>Hidden Gem Admin</strong>
      <button type="button" class="btn btn--sm btn--ghost" style="color:#fff;border-color:#fff" id="mob-toggle">Menu</button>
    </div>
    <div class="admin-shell">
      <aside class="sidebar ${state.mobileNavOpen ? 'is-open' : ''}">
        <div class="sidebar__brand">Hidden Gem Admin</div>
        ${navItems
          .map(
            ([id, label]) =>
              `<button type="button" class="nav-btn ${state.page === id ? 'is-active' : ''}" data-nav="${id}">${label}</button>`,
          )
          .join('')}
        <div class="sidebar__foot">
          <div><strong>${esc(state.user.name)}</strong> (${esc(state.user.role)})</div>
          <button type="button" class="btn btn--sm" id="logout-btn">Sign Out</button>
        </div>
      </aside>
      <main class="main-area" id="admin-main">${contentHtml}</main>
    </div>
    <div id="modal-root"></div>
  `;

  document.getElementById('mob-toggle')?.addEventListener('click', () => {
    state.mobileNavOpen = !state.mobileNavOpen;
    render();
  });

  root.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.page = btn.dataset.nav;
      state.mobileNavOpen = false;
      render();
    });
  });

  document.getElementById('logout-btn').addEventListener('click', async () => {
    try {
      await adminFetch('/admin/auth/logout', { method: 'POST' });
    } catch {
      // Ignore network errors on logout
    }
    setAuthToken(null);
    state.user = null;
    render();
  });
}

async function renderDashboard() {
  renderShell('<div class="page-head"><h1>Dashboard</h1></div><p>Loading metrics…</p>');
  const main = document.getElementById('admin-main');
  try {
    const [d, recent] = await Promise.all([
      adminFetch('/admin/dashboard'),
      adminFetch('/admin/orders?page=1&page_size=5&sort=newest'),
    ]);
    const recentRows = recent.items || [];
    main.innerHTML = `
      <div class="page-head">
        <h1>Dashboard Overview</h1>
        <button type="button" class="btn btn--sm btn--ghost" id="dash-refresh">Refresh Data</button>
      </div>
      <div class="stats-grid">
        <div class="stat-card"><div class="stat-card__label">Total Orders</div><div class="stat-card__val">${d.total_orders}</div></div>
        <div class="stat-card"><div class="stat-card__label">Today's Orders (IST)</div><div class="stat-card__val">${d.today_orders}</div></div>
        <div class="stat-card"><div class="stat-card__label">Website Orders</div><div class="stat-card__val">${d.website_orders}</div></div>
        <div class="stat-card"><div class="stat-card__label">WhatsApp Orders</div><div class="stat-card__val">${d.whatsapp_orders}</div></div>
        <div class="stat-card">
          <div class="stat-card__label">Collected Sales (Paid Only)</div>
          <div class="stat-card__val">₹${esc(d.collected_sales_inr)}</div>
          <div class="stat-card__note">Excludes uncollected COD orders</div>
        </div>
      </div>
      <div class="stats-grid">
        <div class="stat-card"><div class="stat-card__label">Pending Orders</div><div class="stat-card__val">${d.pending_orders}</div></div>
        <div class="stat-card"><div class="stat-card__label">Confirmed / Preparing</div><div class="stat-card__val">${d.confirmed_orders + d.preparing_orders}</div></div>
        <div class="stat-card"><div class="stat-card__label">Completed (Delivered)</div><div class="stat-card__val">${d.delivered_orders}</div></div>
        <div class="stat-card"><div class="stat-card__label">Cancelled Orders</div><div class="stat-card__val">${d.cancelled_orders}</div></div>
        <div class="stat-card"><div class="stat-card__label">Products (Active / Total)</div><div class="stat-card__val">${d.active_products ?? 0} / ${d.total_products ?? 0}</div></div>
        <div class="stat-card"><div class="stat-card__label">Categories (Active / Total)</div><div class="stat-card__val">${d.active_categories ?? 0} / ${d.total_categories ?? 0}</div></div>
      </div>
      <div class="card">
        <div class="page-head" style="margin-bottom:12px">
          <h2 style="margin:0;font-size:18px">Recent Orders</h2>
          <button type="button" class="btn btn--sm btn--ghost" id="dash-view-orders">View All Orders</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Order #</th><th>Customer</th><th>Source</th><th>Total</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              ${
                recentRows.length === 0
                  ? '<tr><td colspan="6">No orders recorded yet.</td></tr>'
                  : recentRows
                      .map(
                        (o) => `<tr>
                    <td><strong>${esc(o.order_number)}</strong><br><small>${new Date(o.created_at).toLocaleString()}</small></td>
                    <td>${esc(o.customer_name)}<br><small>${esc(o.customer_phone_masked)}</small></td>
                    <td><span class="badge badge--warn">${esc(o.source)}</span></td>
                    <td>₹${esc(o.total_amount)}</td>
                    <td><span class="badge badge--ok">${esc(o.status)}</span></td>
                    <td><button type="button" class="btn btn--sm" data-recent-order="${esc(o.order_number)}">Details</button></td>
                  </tr>`,
                      )
                      .join('')
              }
            </tbody>
          </table>
        </div>
      </div>
    `;
    document.getElementById('dash-refresh')?.addEventListener('click', () => renderDashboard());
    document.getElementById('dash-view-orders')?.addEventListener('click', () => {
      state.page = 'orders';
      render();
    });
    main.querySelectorAll('[data-recent-order]').forEach((btn) =>
      btn.addEventListener('click', () => openOrderModal(btn.dataset.recentOrder, renderDashboard)),
    );
  } catch (err) {
    main.innerHTML = `<div class="alert alert--err">${esc(err.message)}</div><button type="button" class="btn btn--sm" id="dash-retry">Retry</button>`;
    document.getElementById('dash-retry')?.addEventListener('click', () => renderDashboard());
  }
}

async function renderOrders() {
  renderShell('<div class="page-head"><h1>Orders</h1></div><p>Loading orders…</p>');
  const main = document.getElementById('admin-main');
  const filters = { page: 1, search: '', status: '', source: '', payment_status: '', date_from: '', sort: 'newest' };

  async function load() {
    const qs = new URLSearchParams({ page: String(filters.page), page_size: '15', sort: filters.sort });
    if (filters.search) qs.set('search', filters.search);
    if (filters.status) qs.set('status', filters.status);
    if (filters.source) qs.set('source', filters.source);
    if (filters.payment_status) qs.set('payment_status', filters.payment_status);
    if (filters.date_from) qs.set('date_from', filters.date_from);

    try {
      const data = await adminFetch(`/admin/orders?${qs.toString()}`);
      main.innerHTML = `
        <div class="page-head"><h1>Orders (${data.total})</h1></div>
        <div class="card">
          <div class="toolbar">
            <input class="input" id="f-search" placeholder="Order #, name, phone" value="${esc(filters.search)}" />
            <select id="f-status">
              <option value="">All Statuses</option>
              ${['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled']
                .map((s) => `<option value="${s}" ${filters.status === s ? 'selected' : ''}>${s}</option>`)
                .join('')}
            </select>
            <select id="f-source">
              <option value="">All Sources</option>
              <option value="website" ${filters.source === 'website' ? 'selected' : ''}>website</option>
              <option value="whatsapp" ${filters.source === 'whatsapp' ? 'selected' : ''}>whatsapp</option>
            </select>
            <select id="f-pay">
              <option value="">All Payment Status</option>
              ${['pending', 'paid', 'failed', 'refunded']
                .map((p) => `<option value="${p}" ${filters.payment_status === p ? 'selected' : ''}>${p}</option>`)
                .join('')}
            </select>
            <input class="input" id="f-date" type="date" value="${esc(filters.date_from)}" />
            <select id="f-sort">
              <option value="newest" ${filters.sort === 'newest' ? 'selected' : ''}>Newest</option>
              <option value="oldest" ${filters.sort === 'oldest' ? 'selected' : ''}>Oldest</option>
            </select>
            <button class="btn" id="f-apply">Filter</button>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Order #</th><th>Customer</th><th>Source</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th>Action</th></tr>
              </thead>
              <tbody>
                ${
                  data.items.length === 0
                    ? '<tr><td colspan="8">No orders match the current filters.</td></tr>'
                    : data.items
                        .map(
                          (o) => `<tr>
                    <td><strong>${esc(o.order_number)}</strong><br><small>${new Date(o.created_at).toLocaleString()}</small></td>
                    <td>${esc(o.customer_name)}<br><small>${esc(o.customer_phone_masked)}</small></td>
                    <td><span class="badge badge--warn">${esc(o.source)}</span></td>
                    <td>${esc(o.items_summary)}</td>
                    <td>₹${esc(o.total_amount)}</td>
                    <td>${esc(o.payment_method.toUpperCase())} (${esc(o.payment_status)})</td>
                    <td><span class="badge badge--ok">${esc(o.status)}</span></td>
                    <td><button class="btn btn--sm" data-view-order="${esc(o.order_number)}">Details</button></td>
                  </tr>`,
                        )
                        .join('')
                }
              </tbody>
            </table>
          </div>
          <div class="toolbar" style="margin-top:12px">
            <button class="btn btn--sm btn--ghost" id="pg-prev" ${filters.page <= 1 ? 'disabled' : ''}>Prev</button>
            <span>Page ${data.page} of ${Math.max(1, data.total_pages)}</span>
            <button class="btn btn--sm btn--ghost" id="pg-next" ${filters.page >= data.total_pages ? 'disabled' : ''}>Next</button>
          </div>
        </div>
      `;

      document.getElementById('f-apply').addEventListener('click', () => {
        filters.search = document.getElementById('f-search').value.trim();
        filters.status = document.getElementById('f-status').value;
        filters.source = document.getElementById('f-source').value;
        filters.payment_status = document.getElementById('f-pay').value;
        filters.date_from = document.getElementById('f-date').value;
        filters.sort = document.getElementById('f-sort').value;
        filters.page = 1;
        load();
      });
      document.getElementById('pg-prev').addEventListener('click', () => { filters.page--; load(); });
      document.getElementById('pg-next').addEventListener('click', () => { filters.page++; load(); });
      main.querySelectorAll('[data-view-order]').forEach((b) =>
        b.addEventListener('click', () => openOrderModal(b.dataset.viewOrder, load)),
      );
    } catch (err) {
      main.innerHTML = `<div class="alert alert--err">${esc(err.message)}</div>`;
    }
  }
  load();
}

async function openOrderModal(orderNumber, onUpdated) {
  const modalRoot = document.getElementById('modal-root');
  modalRoot.innerHTML = '<div class="modal-backdrop"><div class="modal">Loading order…</div></div>';
  try {
    const o = await adminFetch(`/admin/orders/${encodeURIComponent(orderNumber)}`);
    const nextOptions = TRANSITIONS[o.status] || [];

    modalRoot.innerHTML = `
      <div class="modal-backdrop" id="ord-backdrop">
        <div class="modal" role="dialog" aria-modal="true">
          <div class="modal__head">
            <h2>Order ${esc(o.order_number)}</h2>
            <button type="button" class="btn btn--sm btn--ghost" id="ord-close">Close</button>
          </div>
          <p><strong>Customer:</strong> ${esc(o.customer.name)} (${esc(o.customer.phone)})</p>
          <p><strong>Address:</strong> ${esc(o.delivery_address)} (${esc(o.latitude)}, ${esc(o.longitude)} — ${esc(o.delivery_distance_km)} km)</p>
          <p><strong>Source:</strong> ${esc(o.source)} | <strong>Payment:</strong> ${esc(o.payment_method.toUpperCase())} (${esc(o.payment_status)})</p>
          <h3>Items</h3>
          <ul>
            ${o.items.map((i) => `<li>${esc(i.product_name_snapshot)} × ${i.quantity} @ ₹${esc(i.unit_price_snapshot)} = <strong>₹${esc(i.line_total)}</strong></li>`).join('')}
          </ul>
          <p><strong>Subtotal:</strong> ₹${esc(o.subtotal)} | <strong>Delivery Fee:</strong> ₹${esc(o.delivery_fee)} | <strong>Total:</strong> ₹${esc(o.total_amount)}</p>
          ${
            canWrite() && nextOptions.length
              ? `<div class="card">
                  <h3>Update Status (Current: ${esc(o.status)})</h3>
                  <div id="ord-err" class="alert alert--err" hidden></div>
                  <div class="field"><label>Next Status</label>
                    <select id="ord-next">${nextOptions.map((s) => `<option value="${s}">${s}</option>`).join('')}</select>
                  </div>
                  <div class="field"><label>Reason (required for cancellation)</label>
                    <input class="input" id="ord-reason" placeholder="Optional note or cancellation reason" />
                  </div>
                  <button type="button" class="btn" id="ord-save">Update Status</button>
                </div>`
              : ''
          }
          <h3>Status History</h3>
          <ul>
            ${
              o.status_history.length === 0
                ? '<li>No status transitions recorded yet.</li>'
                : o.status_history
                    .map(
                      (h) =>
                        `<li>${esc(h.previous_status || 'init')} → <strong>${esc(h.new_status)}</strong> (${new Date(h.created_at).toLocaleString()})${h.reason ? ` — <em>${esc(h.reason)}</em>` : ''}</li>`,
                    )
                    .join('')
            }
          </ul>
        </div>
      </div>
    `;

    document.getElementById('ord-close').addEventListener('click', () => (modalRoot.innerHTML = ''));
    document.getElementById('ord-save')?.addEventListener('click', async () => {
      const nextStatus = document.getElementById('ord-next').value;
      const reason = document.getElementById('ord-reason').value.trim() || null;
      const errEl = document.getElementById('ord-err');
      errEl.hidden = true;
      try {
        await adminFetch(`/admin/orders/${encodeURIComponent(o.order_number)}/status`, {
          method: 'PATCH',
          body: { status: nextStatus, expected_status: o.status, reason },
        });
        modalRoot.innerHTML = '';
        onUpdated();
      } catch (err) {
        errEl.textContent = err.message;
        errEl.hidden = false;
      }
    });
  } catch (err) {
    modalRoot.innerHTML = `<div class="modal-backdrop"><div class="modal"><div class="alert alert--err">${esc(err.message)}</div><button class="btn" onclick="this.closest('.modal-backdrop').remove()">Close</button></div></div>`;
  }
}

async function renderCategories() {
  renderShell('<div class="page-head"><h1>Categories</h1></div><p>Loading…</p>');
  const main = document.getElementById('admin-main');
  async function load() {
    const cats = await adminFetch('/admin/categories');
    main.innerHTML = `
      <div class="page-head">
        <h1>Categories (${cats.length})</h1>
        ${canWrite() ? '<button class="btn" id="add-cat">+ New Category</button>' : ''}
      </div>
      <div class="card table-wrap">
        <table>
          <thead><tr><th>Image</th><th>Name</th><th>Slug</th><th>Order</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${cats
              .map(
                (c) => `<tr>
              <td><img class="thumb" src="${esc(c.image_url || FALLBACK_IMG)}" onerror="this.src='${FALLBACK_IMG}'" alt="" /></td>
              <td><strong>${esc(c.name)}</strong></td>
              <td>${esc(c.slug)}</td>
              <td>${c.display_order}</td>
              <td><span class="badge ${c.is_active ? 'badge--ok' : 'badge--err'}">${c.is_active ? 'Active' : 'Inactive'}</span></td>
              <td>
                ${
                  canWrite()
                    ? `<button class="btn btn--sm btn--ghost" data-edit-cat="${c.id}">Edit</button>
                       <button class="btn btn--sm btn--danger" data-del-cat="${c.id}">Deactivate</button>`
                    : 'Read-only'
                }
              </td>
            </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;
    document.getElementById('add-cat')?.addEventListener('click', () => openCategoryModal(null, load));
    main.querySelectorAll('[data-edit-cat]').forEach((b) => {
      const cat = cats.find((x) => x.id === Number(b.dataset.editCat));
      b.addEventListener('click', () => openCategoryModal(cat, load));
    });
    main.querySelectorAll('[data-del-cat]').forEach((b) =>
      b.addEventListener('click', async () => {
        if (!confirm('Deactivate this category?')) return;
        await adminFetch(`/admin/categories/${b.dataset.delCat}`, { method: 'DELETE' });
        load();
      }),
    );
  }
  load();
}

function buildImagePickerHtml(selectedPath) {
  const imgs = state.manifestImages;
  return `
    <div class="field">
      <label>Repository Image (Free Git-hosted Asset)</label>
      <input class="input" id="m-img-url" name="image_url" value="${esc(selectedPath || '')}" readonly placeholder="Select an image below" />
      <small style="color:var(--muted)">New images must be added to Git assets and deployed before selection.</small>
      <div class="img-picker">
        ${imgs
          .map(
            (img) => `
          <button type="button" class="img-option ${selectedPath === img.path ? 'is-selected' : ''}" data-pick-img="${esc(img.path)}">
            <img src="${esc(img.path)}" alt="${esc(img.label)}" onerror="this.src='${FALLBACK_IMG}'" />
            <div>${esc(img.filename)}</div>
          </button>`,
          )
          .join('')}
      </div>
    </div>
  `;
}

function bindImagePicker(container) {
  container.querySelectorAll('[data-pick-img]').forEach((btn) => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('[data-pick-img]').forEach((b) => b.classList.remove('is-selected'));
      btn.classList.add('is-selected');
      container.querySelector('#m-img-url').value = btn.dataset.pickImg;
    });
  });
}

function openCategoryModal(cat, onDone) {
  const modalRoot = document.getElementById('modal-root');
  modalRoot.innerHTML = `
    <div class="modal-backdrop">
      <form class="modal" id="cat-form">
        <div class="modal__head"><h2>${cat ? 'Edit Category' : 'New Category'}</h2><button type="button" class="btn btn--sm btn--ghost" id="m-close">Close</button></div>
        <div id="m-err" class="alert alert--err" hidden></div>
        <div class="field"><label>Name</label><input class="input" name="name" required value="${esc(cat?.name || '')}" /></div>
        <div class="field"><label>Slug</label><input class="input" name="slug" required pattern="^[a-z0-9-]+$" value="${esc(cat?.slug || '')}" /></div>
        <div class="field"><label>Display Order</label><input class="input" name="display_order" type="number" min="0" value="${cat?.display_order ?? 0}" /></div>
        <div class="field"><label><input type="checkbox" name="is_active" ${cat?.is_active !== false ? 'checked' : ''} /> Active</label></div>
        ${buildImagePickerHtml(cat?.image_url)}
        <button class="btn" type="submit">Save Category</button>
      </form>
    </div>
  `;
  bindImagePicker(modalRoot);
  document.getElementById('m-close').addEventListener('click', () => (modalRoot.innerHTML = ''));
  document.getElementById('cat-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const body = {
      name: String(fd.get('name')).trim(),
      slug: String(fd.get('slug')).trim(),
      display_order: Number(fd.get('display_order')),
      is_active: fd.get('is_active') === 'on',
      image_url: String(fd.get('image_url')).trim() || null,
    };
    try {
      await adminFetch(cat ? `/admin/categories/${cat.id}` : '/admin/categories', {
        method: cat ? 'PATCH' : 'POST',
        body,
      });
      modalRoot.innerHTML = '';
      onDone();
    } catch (err) {
      const errEl = document.getElementById('m-err');
      errEl.textContent = err.message;
      errEl.hidden = false;
    }
  });
}

async function renderSubcategories() {
  renderShell('<div class="page-head"><h1>Subcategories</h1></div><p>Loading…</p>');
  const main = document.getElementById('admin-main');
  async function load() {
    const [subs, cats] = await Promise.all([adminFetch('/admin/subcategories'), adminFetch('/admin/categories')]);
    const catMap = new Map(cats.map((c) => [c.id, c.name]));
    main.innerHTML = `
      <div class="page-head">
        <h1>Subcategories (${subs.length})</h1>
        ${canWrite() ? '<button class="btn" id="add-sub">+ New Subcategory</button>' : ''}
      </div>
      <div class="card table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Category</th><th>Slug</th><th>Order</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${
              subs.length === 0
                ? '<tr><td colspan="6">No subcategories created yet.</td></tr>'
                : subs
                    .map(
                      (s) => `<tr>
                <td><strong>${esc(s.name)}</strong></td>
                <td>${esc(catMap.get(s.category_id) || s.category_id)}</td>
                <td>${esc(s.slug)}</td>
                <td>${s.display_order}</td>
                <td><span class="badge ${s.is_active ? 'badge--ok' : 'badge--err'}">${s.is_active ? 'Active' : 'Inactive'}</span></td>
                <td>${canWrite() ? `<button class="btn btn--sm btn--ghost" data-edit-sub="${s.id}">Edit</button> <button class="btn btn--sm btn--danger" data-del-sub="${s.id}">Deactivate</button>` : 'Read-only'}</td>
              </tr>`,
                    )
                    .join('')
            }
          </tbody>
        </table>
      </div>
    `;
    document.getElementById('add-sub')?.addEventListener('click', () => openSubcategoryModal(null, cats, load));
    main.querySelectorAll('[data-edit-sub]').forEach((b) => {
      const sub = subs.find((x) => x.id === Number(b.dataset.editSub));
      b.addEventListener('click', () => openSubcategoryModal(sub, cats, load));
    });
    main.querySelectorAll('[data-del-sub]').forEach((b) =>
      b.addEventListener('click', async () => {
        if (!confirm('Deactivate this subcategory?')) return;
        await adminFetch(`/admin/subcategories/${b.dataset.delSub}`, { method: 'DELETE' });
        load();
      }),
    );
  }
  load();
}

function openSubcategoryModal(sub, cats, onDone) {
  const modalRoot = document.getElementById('modal-root');
  modalRoot.innerHTML = `
    <div class="modal-backdrop">
      <form class="modal" id="sub-form">
        <div class="modal__head"><h2>${sub ? 'Edit Subcategory' : 'New Subcategory'}</h2><button type="button" class="btn btn--sm btn--ghost" id="m-close">Close</button></div>
        <div id="m-err" class="alert alert--err" hidden></div>
        <div class="field"><label>Category</label>
          <select name="category_id" required>
            ${cats.map((c) => `<option value="${c.id}" ${sub?.category_id === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
          </select>
        </div>
        <div class="field"><label>Name</label><input class="input" name="name" required value="${esc(sub?.name || '')}" /></div>
        <div class="field"><label>Slug</label><input class="input" name="slug" required pattern="^[a-z0-9-]+$" value="${esc(sub?.slug || '')}" /></div>
        <div class="field"><label>Display Order</label><input class="input" name="display_order" type="number" min="0" value="${sub?.display_order ?? 0}" /></div>
        <div class="field"><label><input type="checkbox" name="is_active" ${sub?.is_active !== false ? 'checked' : ''} /> Active</label></div>
        <button class="btn" type="submit">Save Subcategory</button>
      </form>
    </div>
  `;
  document.getElementById('m-close').addEventListener('click', () => (modalRoot.innerHTML = ''));
  document.getElementById('sub-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const body = {
      category_id: Number(fd.get('category_id')),
      name: String(fd.get('name')).trim(),
      slug: String(fd.get('slug')).trim(),
      display_order: Number(fd.get('display_order')),
      is_active: fd.get('is_active') === 'on',
    };
    try {
      await adminFetch(sub ? `/admin/subcategories/${sub.id}` : '/admin/subcategories', {
        method: sub ? 'PATCH' : 'POST',
        body,
      });
      modalRoot.innerHTML = '';
      onDone();
    } catch (err) {
      const errEl = document.getElementById('m-err');
      errEl.textContent = err.message;
      errEl.hidden = false;
    }
  });
}

async function renderProducts() {
  renderShell('<div class="page-head"><h1>Products</h1></div><p>Loading…</p>');
  const main = document.getElementById('admin-main');
  let filterCat = '';
  let filterSearch = '';

  async function load() {
    const [prods, cats, subs] = await Promise.all([
      adminFetch('/admin/products'),
      adminFetch('/admin/categories'),
      adminFetch('/admin/subcategories'),
    ]);
    const catMap = new Map(cats.map((c) => [c.id, c.name]));
    const filtered = prods.filter((p) => {
      if (filterCat && String(p.category_id) !== filterCat) return false;
      if (filterSearch && !p.name.toLowerCase().includes(filterSearch.toLowerCase())) return false;
      return true;
    });

    main.innerHTML = `
      <div class="page-head">
        <h1>Products (${filtered.length})</h1>
        ${canWrite() ? '<button class="btn" id="add-prod">+ New Product</button>' : ''}
      </div>
      <div class="card">
        <div class="toolbar">
          <input class="input" id="p-search" placeholder="Search product name…" value="${esc(filterSearch)}" />
          <select id="p-cat">
            <option value="">All Categories</option>
            ${cats.map((c) => `<option value="${c.id}" ${filterCat === String(c.id) ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
          </select>
          <button class="btn" id="p-filter">Apply</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Image</th><th>Name</th><th>Category</th><th>Price (INR)</th><th>Availability</th><th>Active</th><th>Actions</th></tr></thead>
            <tbody>
              ${filtered
                .map(
                  (p) => `<tr>
                <td><img class="thumb" src="${esc(p.image_url || FALLBACK_IMG)}" onerror="this.src='${FALLBACK_IMG}'" alt="" /></td>
                <td><strong>${esc(p.name)}</strong><br><small>${esc(p.slug)}</small></td>
                <td>${esc(catMap.get(p.category_id) || p.category_id)}</td>
                <td>₹${esc(p.price)}</td>
                <td><span class="badge ${p.is_available ? 'badge--ok' : 'badge--warn'}">${p.is_available ? 'Available' : 'Unavailable'}</span></td>
                <td><span class="badge ${p.is_active ? 'badge--ok' : 'badge--err'}">${p.is_active ? 'Active' : 'Inactive'}</span></td>
                <td>
                  ${
                    canWrite()
                      ? `<button class="btn btn--sm btn--ghost" data-edit-prod="${p.id}">Edit</button>
                         <button class="btn btn--sm btn--danger" data-del-prod="${p.id}">Deactivate</button>`
                      : 'Read-only'
                  }
                </td>
              </tr>`,
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
    document.getElementById('p-filter').addEventListener('click', () => {
      filterSearch = document.getElementById('p-search').value.trim();
      filterCat = document.getElementById('p-cat').value;
      load();
    });
    document.getElementById('add-prod')?.addEventListener('click', () => openProductModal(null, cats, subs, load));
    main.querySelectorAll('[data-edit-prod]').forEach((b) => {
      const p = prods.find((x) => x.id === Number(b.dataset.editProd));
      b.addEventListener('click', () => openProductModal(p, cats, subs, load));
    });
    main.querySelectorAll('[data-del-prod]').forEach((b) =>
      b.addEventListener('click', async () => {
        if (!confirm('Deactivate this product?')) return;
        await adminFetch(`/admin/products/${b.dataset.delProd}`, { method: 'DELETE' });
        load();
      }),
    );
  }
  load();
}

function openProductModal(prod, cats, subs, onDone) {
  const modalRoot = document.getElementById('modal-root');
  modalRoot.innerHTML = `
    <div class="modal-backdrop">
      <form class="modal" id="prod-form">
        <div class="modal__head"><h2>${prod ? 'Edit Product' : 'New Product'}</h2><button type="button" class="btn btn--sm btn--ghost" id="m-close">Close</button></div>
        <div id="m-err" class="alert alert--err" hidden></div>
        <div class="field"><label>Category</label>
          <select name="category_id" required>
            ${cats.map((c) => `<option value="${c.id}" ${prod?.category_id === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
          </select>
        </div>
        <div class="field"><label>Subcategory (Optional)</label>
          <select name="subcategory_id">
            <option value="">None</option>
            ${subs.map((s) => `<option value="${s.id}" ${prod?.subcategory_id === s.id ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}
          </select>
        </div>
        <div class="field"><label>Name</label><input class="input" name="name" required value="${esc(prod?.name || '')}" /></div>
        <div class="field"><label>Slug</label><input class="input" name="slug" required pattern="^[a-z0-9-]+$" value="${esc(prod?.slug || '')}" /></div>
        <div class="field"><label>Description</label><textarea name="description" rows="2">${esc(prod?.description || '')}</textarea></div>
        <div class="field"><label>Price (INR)</label><input class="input" name="price" type="number" step="0.01" min="0" required value="${esc(prod?.price ?? '0.00')}" /></div>
        <div class="field"><label>Display Order</label><input class="input" name="display_order" type="number" min="0" value="${prod?.display_order ?? 0}" /></div>
        <div class="field">
          <label><input type="checkbox" name="is_available" ${prod?.is_available !== false ? 'checked' : ''} /> Available in stock</label>
          <label><input type="checkbox" name="is_active" ${prod?.is_active !== false ? 'checked' : ''} /> Active (visible on menu)</label>
        </div>
        ${buildImagePickerHtml(prod?.image_url)}
        <button class="btn" type="submit">Save Product</button>
      </form>
    </div>
  `;
  bindImagePicker(modalRoot);
  document.getElementById('m-close').addEventListener('click', () => (modalRoot.innerHTML = ''));
  document.getElementById('prod-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const subVal = fd.get('subcategory_id');
    const body = {
      category_id: Number(fd.get('category_id')),
      subcategory_id: subVal ? Number(subVal) : null,
      name: String(fd.get('name')).trim(),
      slug: String(fd.get('slug')).trim(),
      description: String(fd.get('description')).trim() || null,
      price: String(fd.get('price')),
      display_order: Number(fd.get('display_order')),
      is_available: fd.get('is_available') === 'on',
      is_active: fd.get('is_active') === 'on',
      image_url: String(fd.get('image_url')).trim() || null,
    };
    try {
      await adminFetch(prod ? `/admin/products/${prod.id}` : '/admin/products', {
        method: prod ? 'PATCH' : 'POST',
        body,
      });
      modalRoot.innerHTML = '';
      onDone();
    } catch (err) {
      const errEl = document.getElementById('m-err');
      errEl.textContent = err.message;
      errEl.hidden = false;
    }
  });
}

async function renderSettings() {
  renderShell('<div class="page-head"><h1>Settings</h1></div><p>Loading…</p>');
  const main = document.getElementById('admin-main');
  try {
    const [b, d] = await Promise.all([
      adminFetch('/admin/settings/business'),
      adminFetch('/admin/settings/delivery'),
    ]);
    main.innerHTML = `
      <div class="page-head"><h1>Business & Delivery Settings</h1></div>
      <div id="set-msg"></div>
      <form class="card" id="biz-form">
        <h2>Business Profile</h2>
        <div class="field"><label>Shop Name</label><input class="input" name="shop_name" required value="${esc(b.shop_name)}" /></div>
        <div class="field"><label>Contact Number</label><input class="input" name="contact_number" value="${esc(b.contact_number || '')}" /></div>
        <div class="field"><label>WhatsApp Number</label><input class="input" name="whatsapp_number" value="${esc(b.whatsapp_number || '')}" /></div>
        <div class="field"><label>Opening Time</label><input class="input" name="opening_time" value="${esc(b.opening_time)}" /></div>
        <div class="field"><label>Closing Time</label><input class="input" name="closing_time" value="${esc(b.closing_time)}" /></div>
        <div class="field"><label><input type="checkbox" name="is_active" ${b.is_active ? 'checked' : ''} /> Online Ordering Active</label></div>
        ${canWrite() ? '<button class="btn" type="submit">Save Business Settings</button>' : ''}
      </form>
      <form class="card" id="del-form">
        <h2>Delivery Radius & Fee</h2>
        <div class="field"><label>Shop Latitude</label><input class="input" name="shop_latitude" type="number" step="0.000001" required value="${esc(d.shop_latitude)}" /></div>
        <div class="field"><label>Shop Longitude</label><input class="input" name="shop_longitude" type="number" step="0.000001" required value="${esc(d.shop_longitude)}" /></div>
        <div class="field"><label>Max Delivery Radius (KM)</label><input class="input" name="max_delivery_radius_km" type="number" step="0.01" min="0.1" required value="${esc(d.max_delivery_radius_km)}" /></div>
        <div class="field"><label>Delivery Fee (INR)</label><input class="input" name="delivery_fee" type="number" step="0.01" min="0" required value="${esc(d.delivery_fee)}" /></div>
        <div class="field"><label><input type="checkbox" name="is_delivery_enabled" ${d.is_delivery_enabled ? 'checked' : ''} /> Delivery Enabled</label></div>
        ${canWrite() ? '<button class="btn" type="submit">Save Delivery Settings</button>' : ''}
      </form>
    `;

    const msgEl = document.getElementById('set-msg');
    document.getElementById('biz-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        await adminFetch('/admin/settings/business', {
          method: 'PATCH',
          body: {
            shop_name: String(fd.get('shop_name')).trim(),
            contact_number: String(fd.get('contact_number')).trim() || null,
            whatsapp_number: String(fd.get('whatsapp_number')).trim() || null,
            opening_time: String(fd.get('opening_time')).trim(),
            closing_time: String(fd.get('closing_time')).trim(),
            is_active: fd.get('is_active') === 'on',
          },
        });
        msgEl.innerHTML = '<div class="alert alert--ok">Business settings saved.</div>';
      } catch (err) {
        msgEl.innerHTML = `<div class="alert alert--err">${esc(err.message)}</div>`;
      }
    });

    document.getElementById('del-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        await adminFetch('/admin/settings/delivery', {
          method: 'PATCH',
          body: {
            shop_latitude: String(fd.get('shop_latitude')),
            shop_longitude: String(fd.get('shop_longitude')),
            max_delivery_radius_km: String(fd.get('max_delivery_radius_km')),
            delivery_fee: String(fd.get('delivery_fee')),
            is_delivery_enabled: fd.get('is_delivery_enabled') === 'on',
          },
        });
        msgEl.innerHTML = '<div class="alert alert--ok">Delivery settings saved.</div>';
      } catch (err) {
        msgEl.innerHTML = `<div class="alert alert--err">${esc(err.message)}</div>`;
      }
    });
  } catch (err) {
    main.innerHTML = `<div class="alert alert--err">${esc(err.message)}</div>`;
  }
}

async function renderUsers() {
  renderShell('<div class="page-head"><h1>Admin Users</h1></div><p>Loading…</p>');
  const main = document.getElementById('admin-main');
  async function load() {
    const users = await adminFetch('/admin/users');
    main.innerHTML = `
      <div class="page-head">
        <h1>Admin Users (${users.length})</h1>
        ${isSuperAdmin() ? '<button class="btn" id="add-user">+ Create Admin User</button>' : ''}
      </div>
      <div class="card table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${users
              .map(
                (u) => `<tr>
              <td><strong>${esc(u.name)}</strong></td>
              <td>${esc(u.email)}</td>
              <td>${esc(u.role)}</td>
              <td><span class="badge ${u.is_active ? 'badge--ok' : 'badge--err'}">${u.is_active ? 'Active' : 'Inactive'}</span></td>
              <td>
                ${
                  isSuperAdmin() && u.id !== state.user.id
                    ? `<button class="btn btn--sm btn--ghost" data-toggle-user="${u.id}" data-next="${!u.is_active}">${u.is_active ? 'Deactivate' : 'Activate'}</button>`
                    : '—'
                }
              </td>
            </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;
    document.getElementById('add-user')?.addEventListener('click', () => openUserModal(load));
    main.querySelectorAll('[data-toggle-user]').forEach((b) =>
      b.addEventListener('click', async () => {
        await adminFetch(`/admin/users/${b.dataset.toggleUser}`, {
          method: 'PATCH',
          body: { is_active: b.dataset.next === 'true' },
        });
        load();
      }),
    );
  }
  load();
}

function openUserModal(onDone) {
  const modalRoot = document.getElementById('modal-root');
  modalRoot.innerHTML = `
    <div class="modal-backdrop">
      <form class="modal" id="usr-form">
        <div class="modal__head"><h2>Create Admin User</h2><button type="button" class="btn btn--sm btn--ghost" id="m-close">Close</button></div>
        <div id="m-err" class="alert alert--err" hidden></div>
        <div class="field"><label>Name</label><input class="input" name="name" required minlength="2" /></div>
        <div class="field"><label>Email</label><input class="input" name="email" type="email" required /></div>
        <div class="field"><label>Password (min 8 chars)</label><input class="input" name="password" type="password" required minlength="8" /></div>
        <div class="field"><label>Role</label>
          <select name="role"><option value="admin">admin</option><option value="manager">manager</option><option value="super_admin">super_admin</option></select>
        </div>
        <button class="btn" type="submit">Create User</button>
      </form>
    </div>
  `;
  document.getElementById('m-close').addEventListener('click', () => (modalRoot.innerHTML = ''));
  document.getElementById('usr-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await adminFetch('/admin/users', {
        method: 'POST',
        body: {
          name: String(fd.get('name')).trim(),
          email: String(fd.get('email')).trim(),
          password: String(fd.get('password')),
          role: String(fd.get('role')),
        },
      });
      modalRoot.innerHTML = '';
      onDone();
    } catch (err) {
      const errEl = document.getElementById('m-err');
      errEl.textContent = err.message;
      errEl.hidden = false;
    }
  });
}

async function renderCustomers() {
  renderShell('<div class="page-head"><h1>Customers</h1></div><p>Loading customers…</p>');
  const main = document.getElementById('admin-main');
  const filters = { page: 1, search: '' };

  async function load() {
    const qs = new URLSearchParams({ page: String(filters.page), page_size: '20' });
    if (filters.search) qs.set('search', filters.search);
    try {
      const data = await adminFetch(`/admin/customers?${qs.toString()}`);
      main.innerHTML = `
        <div class="page-head"><h1>Customers (${data.total})</h1></div>
        <div class="card">
          <div class="toolbar">
            <input class="input" id="c-search" placeholder="Search name or phone" value="${esc(filters.search)}" />
            <button type="button" class="btn" id="c-apply">Search</button>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Phone</th><th>Orders</th><th>Total Value</th><th>Last Order</th></tr></thead>
              <tbody>
                ${
                  data.items.length === 0
                    ? '<tr><td colspan="5">No customers found.</td></tr>'
                    : data.items
                        .map(
                          (c) => `<tr>
                    <td><strong>${esc(c.name)}</strong></td>
                    <td>${esc(c.phone_masked)}</td>
                    <td>${c.orders_count}</td>
                    <td>₹${esc(c.total_spent_inr)}</td>
                    <td>${c.last_order_at ? new Date(c.last_order_at).toLocaleString() : '—'}</td>
                  </tr>`,
                        )
                        .join('')
                }
              </tbody>
            </table>
          </div>
        </div>
      `;
      document.getElementById('c-apply')?.addEventListener('click', () => {
        filters.search = document.getElementById('c-search').value.trim();
        filters.page = 1;
        load();
      });
    } catch (err) {
      main.innerHTML = `<div class="alert alert--err">${esc(err.message)}</div><button type="button" class="btn btn--sm" id="c-retry">Retry</button>`;
      document.getElementById('c-retry')?.addEventListener('click', load);
    }
  }
  load();
}

async function renderAuditLogs() {
  renderShell('<div class="page-head"><h1>Audit Logs</h1></div><p>Loading audit logs…</p>');
  const main = document.getElementById('admin-main');
  try {
    const data = await adminFetch('/admin/audit-logs?page=1&page_size=25');
    main.innerHTML = `
      <div class="page-head">
        <h1>Audit Logs (${data.total})</h1>
        <button type="button" class="btn btn--sm btn--ghost" id="audit-refresh">Refresh</button>
      </div>
      <div class="card table-wrap">
        <table>
          <thead><tr><th>Timestamp</th><th>Order #</th><th>Transition</th><th>Changed By</th><th>Reason</th></tr></thead>
          <tbody>
            ${
              data.items.length === 0
                ? '<tr><td colspan="5">No audit entries recorded yet.</td></tr>'
                : data.items
                    .map(
                      (a) => `<tr>
                  <td><small>${new Date(a.created_at).toLocaleString()}</small></td>
                  <td><strong>${esc(a.order_number)}</strong></td>
                  <td>${esc(a.previous_status || '—')} → <span class="badge badge--ok">${esc(a.new_status)}</span></td>
                  <td>${a.changed_by_name ? `${esc(a.changed_by_name)} (${esc(a.changed_by_role)})` : 'System'}</td>
                  <td>${esc(a.reason || '—')}</td>
                </tr>`,
                    )
                    .join('')
            }
          </tbody>
        </table>
      </div>
    `;
    document.getElementById('audit-refresh')?.addEventListener('click', () => renderAuditLogs());
  } catch (err) {
    main.innerHTML = `<div class="alert alert--err">${esc(err.message)}</div><button type="button" class="btn btn--sm" id="audit-retry">Retry</button>`;
    document.getElementById('audit-retry')?.addEventListener('click', () => renderAuditLogs());
  }
}

function render() {
  if (!state.user) {
    if (state.setupMode) {
      renderSetup();
      return;
    }
    renderLogin();
    return;
  }
  if (state.page === 'dashboard') renderDashboard();
  else if (state.page === 'orders') renderOrders();
  else if (state.page === 'categories') renderCategories();
  else if (state.page === 'subcategories') renderSubcategories();
  else if (state.page === 'products') renderProducts();
  else if (state.page === 'customers') renderCustomers();
  else if (state.page === 'delivery' || state.page === 'business' || state.page === 'settings') renderSettings();
  else if (state.page === 'users') renderUsers();
  else if (state.page === 'audit') renderAuditLogs();
  else renderDashboard();
}

function renderBootLoading() {
  root.innerHTML = `
    <div class="login-shell">
      <div class="login-card">
        <div class="login-brand">
          <div>
            <h1>Hidden Gem Cafe</h1>
            <p style="margin:0">Checking admin session…</p>
          </div>
        </div>
      </div>
    </div>
  `;
}

function isValidAdminUser(u) {
  return Boolean(
    u &&
      typeof u === 'object' &&
      typeof u.role === 'string' &&
      u.role.length > 0 &&
      u.is_active !== false,
  );
}

async function init() {
  if (typeof window !== 'undefined' && window.location && window.location.hash === '#setup') {
    state.setupMode = true;
  }
  renderBootLoading();
  try {
    const me = await adminFetch('/admin/auth/me', { suppressUnauthorized: true });
    if (isValidAdminUser(me)) {
      state.user = me;
      await loadImageManifest();
    } else {
      state.user = null;
    }
  } catch {
    state.user = null;
  }
  render();
}

init();
