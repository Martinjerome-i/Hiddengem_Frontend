import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const ADMIN_API_URL = pathToFileURL(path.join(ROOT_DIR, 'admin', 'admin-api.js')).href;
const ADMIN_APP_SRC = fs
  .readFileSync(path.join(ROOT_DIR, 'admin', 'admin-app.js'), 'utf8')
  .replace("'/admin/admin-api.js'", `'${ADMIN_API_URL}'`);

function createJsonResponse(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get: (name) => (name.toLowerCase() === 'content-type' ? 'application/json' : ''),
    },
    async json() {
      return body;
    },
  };
}

function setupMockDom(fetchImpl) {
  const listeners = new Map();
  let focusedId = null;

  const makeEl = (id) => ({
    id,
    value: '',
    textContent: '',
    hidden: false,
    dataset: {},
    classList: {
      _set: new Set(),
      add(c) { this._set.add(c); },
      remove(c) { this._set.delete(c); },
      contains(c) { return this._set.has(c); },
    },
    addEventListener(evt, fn) {
      listeners.set(`${id}:${evt}`, fn);
    },
    focus() {
      focusedId = id;
    },
    querySelectorAll() {
      return [];
    },
  });

  const elements = new Map();
  const getOrCreate = (id) => {
    if (!elements.has(id)) elements.set(id, makeEl(id));
    return elements.get(id);
  };

  const rootEl = {
    _html: '',
    get innerHTML() {
      return this._html;
    },
    set innerHTML(val) {
      this._html = String(val);
    },
    querySelectorAll() {
      return [];
    },
  };
  elements.set('admin-root', rootEl);

  globalThis.window = {
    location: { hostname: 'gem.luvvite.shop' },
  };
  globalThis.document = {
    getElementById(id) {
      return getOrCreate(id);
    },
  };
  globalThis.FormData = class {
    constructor(form) {
      this._map = form._formValues || new Map();
    }
    get(k) {
      return this._map.get(k) ?? '';
    }
  };
  globalThis.fetch = fetchImpl;

  return {
    rootEl,
    elements,
    listeners,
    getFocusedId: () => focusedId,
  };
}

async function bootAppWithFetch(fetchImpl, tag) {
  const dom = setupMockDom(fetchImpl);
  const modUrl = `data:text/javascript;base64,${Buffer.from(
    `${ADMIN_APP_SRC}\n//# sourceURL=admin-app-${tag}.mjs`,
  ).toString('base64')}`;
  await import(modUrl);
  // Allow init() microtasks to settle
  await new Promise((r) => setTimeout(r, 25));
  return dom;
}

test('Admin boot without session (/auth/me 401) renders login screen and Super Admin entry', async () => {
  const dom = await bootAppWithFetch(async (url) => {
    if (url.endsWith('/admin/auth/me')) {
      return createJsonResponse(401, { detail: 'Authentication required.' });
    }
    return createJsonResponse(404, {});
  }, 'unauth');

  assert.match(dom.rootEl.innerHTML, /id="login-form"/);
  assert.match(dom.rootEl.innerHTML, /id="super-admin-entry"/);
  assert.match(dom.rootEl.innerHTML, /owner@hiddengemcafe\.com/);
  assert.doesNotMatch(dom.rootEl.innerHTML, /alert--err/);

  // Clicking Super Admin entry prefills email and temporary test password directly and focuses password
  const clickFn = dom.listeners.get('super-admin-entry:click');
  assert.equal(typeof clickFn, 'function');
  clickFn();
  assert.equal(dom.elements.get('login-email').value, 'owner@hiddengemcafe.com');
  assert.equal(dom.elements.get('login-password').value, 'Owner123');
  assert.equal(dom.getFocusedId(), 'login-password');
});

test('Super Admin click autofills credentials and submits via real login API', async () => {
  let loginBody = null;
  const dom = await bootAppWithFetch(async (url, opts) => {
    if (url.endsWith('/admin/auth/me')) {
      return createJsonResponse(401, { detail: 'Authentication required.' });
    }
    if (url.endsWith('/admin/auth/login')) {
      loginBody = JSON.parse(opts.body);
      return createJsonResponse(200, {
        access_token: 'jwt',
        expires_in: 3600,
        user: { id: 1, name: 'Owner', email: 'owner@hiddengemcafe.com', role: 'super_admin', is_active: true },
      });
    }
    if (url.includes('manifest.json')) {
      return createJsonResponse(200, { images: [] });
    }
    if (url.endsWith('/admin/dashboard')) {
      return createJsonResponse(200, {
        total_orders: 0, today_orders: 0, pending_orders: 0, confirmed_orders: 0,
        preparing_orders: 0, ready_orders: 0, out_for_delivery_orders: 0,
        delivered_orders: 0, cancelled_orders: 0, website_orders: 0,
        whatsapp_orders: 0, collected_sales_inr: '0.00',
        total_products: 46, active_products: 46, total_categories: 11, active_categories: 11,
      });
    }
    if (url.includes('/admin/orders?')) {
      return createJsonResponse(200, { items: [], total: 0 });
    }
    return createJsonResponse(404, {});
  }, 'direct-autofill');

  dom.listeners.get('super-admin-entry:click')();
  assert.equal(dom.elements.get('login-email').value, 'owner@hiddengemcafe.com');
  assert.equal(dom.elements.get('login-password').value, 'Owner123');
  assert.equal(dom.getFocusedId(), 'login-password');

  await dom.listeners.get('login-form:submit')({
    preventDefault() {},
    target: {
      _formValues: new Map([
        ['email', dom.elements.get('login-email').value],
        ['password', dom.elements.get('login-password').value],
      ]),
    },
  });
  await new Promise((r) => setTimeout(r, 25));
  assert.equal(loginBody.email, 'owner@hiddengemcafe.com');
  assert.equal(loginBody.password, 'Owner123');
  assert.match(dom.elements.get('admin-main').innerHTML, /Total Orders/);
});

test('Admin boot with valid super_admin /auth/me restores Dashboard', async () => {
  const dom = await bootAppWithFetch(async (url) => {
    if (url.endsWith('/admin/auth/me')) {
      return createJsonResponse(200, {
        id: 1,
        name: 'Owner',
        email: 'owner@hiddengemcafe.com',
        role: 'super_admin',
        is_active: true,
      });
    }
    if (url.includes('manifest.json')) {
      return createJsonResponse(200, { images: [] });
    }
    if (url.endsWith('/admin/dashboard')) {
      return createJsonResponse(200, {
        total_orders: 3,
        today_orders: 1,
        pending_orders: 1,
        confirmed_orders: 0,
        preparing_orders: 0,
        ready_orders: 0,
        out_for_delivery_orders: 0,
        delivered_orders: 2,
        cancelled_orders: 0,
        website_orders: 2,
        whatsapp_orders: 1,
        collected_sales_inr: '250.00',
        total_products: 46,
        active_products: 46,
        total_categories: 11,
        active_categories: 11,
      });
    }
    if (url.includes('/admin/orders?')) {
      return createJsonResponse(200, { items: [], total: 0 });
    }
    return createJsonResponse(404, {});
  }, 'valid-me');

  const mainHtml = dom.elements.get('admin-main').innerHTML;
  assert.match(dom.rootEl.innerHTML, /Admin Users/);
  assert.match(dom.rootEl.innerHTML, /Audit Logs/);
  assert.match(mainHtml, /Total Orders/);
  assert.match(mainHtml, /46/);
});

test('Admin boot with malformed or null /auth/me falls back to login screen', async () => {
  const domNull = await bootAppWithFetch(async (url) => {
    if (url.endsWith('/admin/auth/me')) {
      return createJsonResponse(200, null);
    }
    return createJsonResponse(404, {});
  }, 'null-me');
  assert.match(domNull.rootEl.innerHTML, /id="login-form"/);

  const domMalformed = await bootAppWithFetch(async (url) => {
    if (url.endsWith('/admin/auth/me')) {
      return createJsonResponse(200, { email: 'bad@example.com' });
    }
    return createJsonResponse(404, {});
  }, 'malformed-me');
  assert.match(domMalformed.rootEl.innerHTML, /id="login-form"/);
});

test('Admin boot with network failure falls back to login screen without blank screen', async () => {
  const dom = await bootAppWithFetch(async () => {
    throw new TypeError('Failed to fetch');
  }, 'network-err');

  assert.match(dom.rootEl.innerHTML, /id="login-form"/);
});

test('Successful login renders Dashboard and subsequent 401 expires session cleanly', async () => {
  let dashboardShould401 = false;
  const dom = await bootAppWithFetch(async (url) => {
    if (url.endsWith('/admin/auth/me')) {
      return createJsonResponse(401, { detail: 'Authentication required.' });
    }
    if (url.endsWith('/admin/auth/login')) {
      return createJsonResponse(200, {
        access_token: 'test-jwt-token',
        expires_in: 3600,
        user: {
          id: 1,
          name: 'Owner',
          email: 'owner@hiddengemcafe.com',
          role: 'super_admin',
          is_active: true,
        },
      });
    }
    if (url.includes('manifest.json')) {
      return createJsonResponse(200, { images: [] });
    }
    if (url.endsWith('/admin/dashboard')) {
      if (dashboardShould401) {
        return createJsonResponse(401, { detail: 'Session expired' });
      }
      return createJsonResponse(200, {
        total_orders: 1,
        today_orders: 1,
        pending_orders: 1,
        confirmed_orders: 0,
        preparing_orders: 0,
        ready_orders: 0,
        out_for_delivery_orders: 0,
        delivered_orders: 0,
        cancelled_orders: 0,
        website_orders: 1,
        whatsapp_orders: 0,
        collected_sales_inr: '0.00',
        total_products: 46,
        active_products: 46,
        total_categories: 11,
        active_categories: 11,
      });
    }
    if (url.includes('/admin/orders?')) {
      return createJsonResponse(200, { items: [], total: 0 });
    }
    return createJsonResponse(404, {});
  }, 'login-expire');

  const submitFn = dom.listeners.get('login-form:submit');
  assert.equal(typeof submitFn, 'function');
  await submitFn({
    preventDefault() {},
    target: {
      _formValues: new Map([
        ['email', 'owner@hiddengemcafe.com'],
        ['password', 'TestSecret123!'],
      ]),
    },
  });
  await new Promise((r) => setTimeout(r, 25));

  assert.match(dom.elements.get('admin-main').innerHTML, /Total Orders/);

  // Simulate expired session on refresh click
  dashboardShould401 = true;
  const refreshFn = dom.listeners.get('dash-refresh:click');
  assert.equal(typeof refreshFn, 'function');
  await refreshFn();
  await new Promise((r) => setTimeout(r, 25));

  assert.match(dom.rootEl.innerHTML, /id="login-form"/);
  assert.match(dom.rootEl.innerHTML, /Your session expired or was revoked/);
});

test('One-time Super Admin setup flow submits secret without autofilled password and returns to login', async () => {
  let setupPayload = null;
  const dom = await bootAppWithFetch(async (url, opts) => {
    if (url.endsWith('/admin/auth/me')) {
      return createJsonResponse(401, { detail: 'Authentication required.' });
    }
    if (url.endsWith('/admin/auth/setup-status')) {
      return createJsonResponse(200, { enabled: true, completed: false });
    }
    if (url.endsWith('/admin/auth/setup-super-admin')) {
      setupPayload = JSON.parse(opts.body);
      return createJsonResponse(200, {
        status: 'completed',
        user: {
          id: 1,
          name: 'Owner',
          email: 'owner@hiddengemcafe.com',
          role: 'super_admin',
          is_active: true,
        },
      });
    }
    return createJsonResponse(404, {});
  }, 'setup-flow');

  const openSetupFn = dom.listeners.get('open-setup-btn:click');
  assert.equal(typeof openSetupFn, 'function');
  openSetupFn();
  await new Promise((r) => setTimeout(r, 25));

  assert.match(dom.rootEl.innerHTML, /id="setup-form"/);
  assert.match(dom.rootEl.innerHTML, /value="owner@hiddengemcafe\.com"/);
  assert.doesNotMatch(dom.rootEl.innerHTML, /Owner123/);

  const setupSubmitFn = dom.listeners.get('setup-form:submit');
  assert.equal(typeof setupSubmitFn, 'function');
  await setupSubmitFn({
    preventDefault() {},
    target: {
      _formValues: new Map([
        ['email', 'owner@hiddengemcafe.com'],
        ['name', 'Owner'],
        ['password', 'TempPass123!'],
        ['setup_secret', 'my-one-time-setup-secret'],
      ]),
    },
  });
  await new Promise((r) => setTimeout(r, 25));

  assert.equal(setupPayload.email, 'owner@hiddengemcafe.com');
  assert.equal(setupPayload.setup_secret, 'my-one-time-setup-secret');
  assert.match(dom.rootEl.innerHTML, /id="login-form"/);
  assert.match(dom.rootEl.innerHTML, /Super Admin account initialized/);
});

test('One-time Super Admin setup shows completed notice when already completed', async () => {
  const dom = await bootAppWithFetch(async (url) => {
    if (url.endsWith('/admin/auth/me')) {
      return createJsonResponse(401, { detail: 'Authentication required.' });
    }
    if (url.endsWith('/admin/auth/setup-status')) {
      return createJsonResponse(200, { enabled: false, completed: true });
    }
    return createJsonResponse(404, {});
  }, 'setup-completed');

  dom.listeners.get('open-setup-btn:click')();
  await new Promise((r) => setTimeout(r, 25));

  assert.doesNotMatch(dom.rootEl.innerHTML, /id="setup-form"/);
  assert.match(dom.rootEl.innerHTML, /already been completed/);
});

test('Setup form preserves actual 400, 403, 429, network, 404, and 410 errors without re-fetching setup-status', async () => {
  let statusCalls = 0;
  let nextMode = '403';

  const dom = await bootAppWithFetch(async (url) => {
    if (url.endsWith('/admin/auth/me')) {
      return createJsonResponse(401, { detail: 'Authentication required.' });
    }
    if (url.endsWith('/admin/auth/setup-status')) {
      statusCalls += 1;
      return createJsonResponse(200, { enabled: true, completed: false });
    }
    if (url.endsWith('/admin/auth/setup-super-admin')) {
      if (nextMode === 'network') {
        throw new TypeError('Network failure');
      }
      if (nextMode === '400') {
        return createJsonResponse(400, { detail: 'Setup is restricted to the designated Super Admin account.' });
      }
      if (nextMode === '403') {
        return createJsonResponse(403, { detail: 'Invalid setup authorization secret.' });
      }
      if (nextMode === '429') {
        return createJsonResponse(429, { detail: 'Too many requests.' });
      }
      if (nextMode === '404') {
        return createJsonResponse(404, { detail: 'Super Admin setup is not enabled.' });
      }
      if (nextMode === '410') {
        return createJsonResponse(410, { detail: 'One-time Super Admin setup has already been completed.' });
      }
    }
    return createJsonResponse(404, {});
  }, 'setup-errors');

  dom.listeners.get('open-setup-btn:click')();
  await new Promise((r) => setTimeout(r, 25));
  assert.equal(statusCalls, 1);

  const submitSetup = () =>
    dom.listeners.get('setup-form:submit')({
      preventDefault() {},
      target: {
        _formValues: new Map([
          ['email', 'owner@hiddengemcafe.com'],
          ['name', 'Owner'],
          ['password', 'TempPass123!'],
          ['setup_secret', 'wrong-secret-value'],
        ]),
      },
    });

  for (const [mode, expectedRegex] of [
    ['403', /Invalid setup authorization secret/],
    ['400', /designated Super Admin account/],
    ['429', /Too many setup attempts/],
    ['network', /Unable to reach the server/],
  ]) {
    nextMode = mode;
    await submitSetup();
    assert.equal(statusCalls, 1, `setup-status must not be re-fetched on ${mode}`);
    assert.match(dom.rootEl.innerHTML, /id="setup-form"/);
    assert.match(dom.rootEl.innerHTML, expectedRegex);
    assert.doesNotMatch(dom.rootEl.innerHTML, /wrong-secret-value/);
    assert.doesNotMatch(dom.rootEl.innerHTML, /TempPass123!/);
  }

  nextMode = '404';
  await submitSetup();
  assert.equal(statusCalls, 1);
  assert.match(dom.rootEl.innerHTML, /currently disabled on the server/);

  // Re-open setup form and verify 410
  dom.listeners.get('back-to-login:click')();
  dom.listeners.get('open-setup-btn:click')();
  await new Promise((r) => setTimeout(r, 25));
  nextMode = '410';
  await submitSetup();
  assert.match(dom.rootEl.innerHTML, /already been completed/);
});
