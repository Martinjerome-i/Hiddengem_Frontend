/**
 * Accessible Cart, COD Checkout, Geolocation, and Secure Order Lookup Drawer.
 * Lookup tokens are kept strictly in memory for the current session only.
 */

import { createOrder, lookupOrder } from 'emg-topas/api';
import { cart } from 'emg-topas/cart';

function formatInr(val) {
	const num = Number(val);
	if (Number.isNaN(num)) return `₹${val}`;
	return `₹${num.toFixed(2)}`;
}

export function initCheckoutDrawer() {
	if (document.getElementById('hgc-drawer-root')) return;

	const state = {
		isOpen: false,
		view: 'cart', // 'cart' | 'checkout' | 'confirmation' | 'track'
		coords: null, // { latitude, longitude }
		geoStatus: 'idle', // 'idle' | 'detecting' | 'ready' | 'error'
		geoMessage: '',
		submitting: false,
		idempotencyKey: null,
		lastOrder: null,
		lastLookupToken: null, // In-memory only — never stored in localStorage or URLs
	};

	const root = document.createElement('div');
	root.id = 'hgc-drawer-root';
	root.innerHTML = `
		<button type="button" class="hgc-cart-fab" data-hgc-open aria-label="Open order cart" aria-expanded="false">
			<span class="hgc-cart-fab__label">Order</span>
			<span class="hgc-cart-fab__count" data-hgc-count>0</span>
		</button>
		<div class="hgc-backdrop" data-hgc-backdrop hidden></div>
		<aside class="hgc-drawer" data-hgc-drawer role="dialog" aria-modal="true" aria-hidden="true" aria-labelledby="hgc-drawer-title" hidden tabindex="-1">
			<header class="hgc-drawer__head">
				<h2 id="hgc-drawer-title" class="hgc-drawer__title" data-hgc-title>Your Order</h2>
				<div class="hgc-drawer__tabs">
					<button type="button" class="hgc-tab-btn" data-hgc-tab="cart">Cart</button>
					<button type="button" class="hgc-tab-btn" data-hgc-tab="track">Track</button>
					<button type="button" class="hgc-close-btn" data-hgc-close aria-label="Close drawer">✕</button>
				</div>
			</header>
			<div class="hgc-drawer__body" data-hgc-body></div>
		</aside>
	`;
	document.body.appendChild(root);

	const fab = root.querySelector('[data-hgc-open]');
	const countEl = root.querySelector('[data-hgc-count]');
	const backdrop = root.querySelector('[data-hgc-backdrop]');
	const drawer = root.querySelector('[data-hgc-drawer]');
	const titleEl = root.querySelector('[data-hgc-title]');
	const bodyEl = root.querySelector('[data-hgc-body]');
	const closeBtn = root.querySelector('[data-hgc-close]');
	let lastFocused = null;

	const openDrawer = (view = 'cart') => {
		lastFocused = document.activeElement;
		state.isOpen = true;
		state.view = view;
		backdrop.hidden = false;
		drawer.hidden = false;
		drawer.setAttribute('aria-hidden', 'false');
		fab.setAttribute('aria-expanded', 'true');
		document.body.style.overflow = 'hidden';
		render();
		drawer.focus();
	};

	const closeDrawer = () => {
		state.isOpen = false;
		backdrop.hidden = true;
		drawer.hidden = true;
		drawer.setAttribute('aria-hidden', 'true');
		fab.setAttribute('aria-expanded', 'false');
		document.body.style.overflow = '';
		if (lastFocused && typeof lastFocused.focus === 'function') {
			lastFocused.focus();
		}
	};

	fab.addEventListener('click', () => (state.isOpen ? closeDrawer() : openDrawer('cart')));
	closeBtn.addEventListener('click', closeDrawer);
	backdrop.addEventListener('click', closeDrawer);
	root.querySelectorAll('[data-hgc-tab]').forEach((btn) => {
		btn.addEventListener('click', () => {
			state.view = btn.dataset.hgcTab;
			render();
		});
	});

	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape' && state.isOpen) closeDrawer();
	});

	cart.subscribe((items) => {
		const count = items.reduce((s, i) => s + i.quantity, 0);
		countEl.textContent = String(count);
		fab.classList.toggle('has-items', count > 0);
		// Reset idempotency key when cart contents change
		state.idempotencyKey = null;
		if (state.isOpen && state.view === 'cart') render();
	});

	const detectLocation = () => {
		if (!('geolocation' in navigator)) {
			state.geoStatus = 'error';
			state.geoMessage = 'Geolocation is not supported by your browser.';
			render();
			return;
		}
		state.geoStatus = 'detecting';
		state.geoMessage = 'Detecting your GPS location…';
		render();

		navigator.geolocation.getCurrentPosition(
			(pos) => {
				state.coords = {
					latitude: pos.coords.latitude.toFixed(6),
					longitude: pos.coords.longitude.toFixed(6),
				};
				state.geoStatus = 'ready';
				state.geoMessage = `Location detected (${state.coords.latitude}, ${state.coords.longitude}).`;
				render();
			},
			(err) => {
				state.coords = null;
				state.geoStatus = 'error';
				if (err.code === err.PERMISSION_DENIED) {
					state.geoMessage = 'Location permission was denied. Please enable location access and retry.';
				} else if (err.code === err.TIMEOUT) {
					state.geoMessage = 'Location detection timed out. Please retry.';
				} else {
					state.geoMessage = 'GPS location is currently unavailable. Please retry.';
				}
				render();
			},
			{ enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
		);
	};

	const renderCartView = () => {
		titleEl.textContent = 'Your Cart';
		const items = cart.getItems();
		if (items.length === 0) {
			bodyEl.innerHTML = `
				<div class="hgc-empty">
					<p>Your cart is empty.</p>
					<p class="hgc-muted">Add items from the menu to place a Cash on Delivery order.</p>
				</div>
			`;
			return;
		}

		const rows = items
			.map(
				(item) => `
			<div class="hgc-cart-row" data-pid="${item.productId}">
				${item.imageUrl ? `<img class="hgc-cart-row__img" src="${item.imageUrl}" alt="" width="48" height="48">` : ''}
				<div class="hgc-cart-row__info">
					<div class="hgc-cart-row__name">${escapeHtml(item.name)}</div>
					<div class="hgc-cart-row__price">${formatInr(item.price)} each</div>
				</div>
				<div class="hgc-stepper">
					<button type="button" class="hgc-stepper__btn" data-dec="${item.productId}" aria-label="Decrease ${escapeHtml(item.name)}">−</button>
					<span class="hgc-stepper__qty">${item.quantity}</span>
					<button type="button" class="hgc-stepper__btn" data-inc="${item.productId}" aria-label="Increase ${escapeHtml(item.name)}">+</button>
				</div>
				<button type="button" class="hgc-remove-btn" data-rem="${item.productId}" aria-label="Remove ${escapeHtml(item.name)}">✕</button>
			</div>`,
			)
			.join('');

		const est = cart.getSubtotalEstimate();
		bodyEl.innerHTML = `
			<div class="hgc-cart-list">${rows}</div>
			<div class="hgc-summary">
				<div class="hgc-summary__row"><span>Estimated Subtotal</span><strong>${formatInr(est)}</strong></div>
				<p class="hgc-muted">Estimated subtotal only. Final total and delivery fee are confirmed by the server.</p>
				<button type="button" class="hgc-primary-btn" data-go-checkout>Proceed to COD Checkout</button>
			</div>
		`;

		bodyEl.querySelectorAll('[data-dec]').forEach((b) =>
			b.addEventListener('click', () => cart.updateQuantity(Number(b.dataset.dec), -1)),
		);
		bodyEl.querySelectorAll('[data-inc]').forEach((b) =>
			b.addEventListener('click', () => cart.updateQuantity(Number(b.dataset.inc), 1)),
		);
		bodyEl.querySelectorAll('[data-rem]').forEach((b) =>
			b.addEventListener('click', () => cart.removeItem(Number(b.dataset.rem))),
		);
		bodyEl.querySelector('[data-go-checkout]')?.addEventListener('click', () => {
			state.view = 'checkout';
			render();
		});
	};

	const renderCheckoutView = () => {
		titleEl.textContent = 'Cash on Delivery Checkout';
		const items = cart.getItems();
		if (items.length === 0) {
			state.view = 'cart';
			renderCartView();
			return;
		}

		bodyEl.innerHTML = `
			<form class="hgc-form" data-hgc-checkout-form novalidate>
				<div class="hgc-field">
					<label for="hgc-name">Full Name *</label>
					<input id="hgc-name" name="customer_name" type="text" required minlength="2" maxlength="120" autocomplete="name" />
				</div>
				<div class="hgc-field">
					<label for="hgc-phone">Mobile Number *</label>
					<input id="hgc-phone" name="customer_phone" type="tel" required minlength="10" maxlength="20" placeholder="+919876543210" autocomplete="tel" />
				</div>
				<div class="hgc-field">
					<label for="hgc-address">Delivery Address *</label>
					<textarea id="hgc-address" name="delivery_address" rows="3" required minlength="5" maxlength="500"></textarea>
				</div>
				<div class="hgc-field">
					<label for="hgc-notes">Order Notes (Optional)</label>
					<input id="hgc-notes" name="customer_notes" type="text" maxlength="500" placeholder="Landmark or preparation preference" />
				</div>
				<div class="hgc-geo-box">
					<p class="hgc-geo-box__why"><strong>Delivery Location Required:</strong> We use your GPS coordinates to verify your address is within our delivery radius.</p>
					<button type="button" class="hgc-secondary-btn" data-hgc-geo ${state.geoStatus === 'detecting' ? 'disabled' : ''}>
						${state.coords ? 'Re-detect My Location' : 'Detect My Location'}
					</button>
					${state.geoMessage ? `<p class="hgc-geo-msg hgc-geo-msg--${state.geoStatus}" role="status">${escapeHtml(state.geoMessage)}</p>` : ''}
				</div>
				<div class="hgc-alert" data-hgc-error role="alert" hidden></div>
				<div class="hgc-form__actions">
					<button type="button" class="hgc-secondary-btn" data-back-cart>Back to Cart</button>
					<button type="submit" class="hgc-primary-btn" data-submit-order ${state.submitting ? 'disabled' : ''}>
						${state.submitting ? 'Placing Order…' : 'Place COD Order'}
					</button>
				</div>
			</form>
		`;

		bodyEl.querySelector('[data-hgc-geo]')?.addEventListener('click', detectLocation);
		bodyEl.querySelector('[data-back-cart]')?.addEventListener('click', () => {
			state.view = 'cart';
			render();
		});

		const form = bodyEl.querySelector('[data-hgc-checkout-form]');
		const errBox = bodyEl.querySelector('[data-hgc-error]');
		const submitBtn = bodyEl.querySelector('[data-submit-order]');

		form.addEventListener('submit', async (e) => {
			e.preventDefault();
			if (state.submitting) return;
			errBox.hidden = true;

			if (!form.reportValidity()) return;
			if (!state.coords) {
				errBox.textContent = 'Please detect your GPS location before placing the order.';
				errBox.hidden = false;
				return;
			}

			if (!state.idempotencyKey) {
				state.idempotencyKey =
					typeof crypto !== 'undefined' && crypto.randomUUID
						? crypto.randomUUID()
						: `hgc-${Date.now()}-${Math.random().toString(36).slice(2)}`;
			}

			const fd = new FormData(form);
			const payload = {
				customer_name: String(fd.get('customer_name') || '').trim(),
				customer_phone: String(fd.get('customer_phone') || '').trim(),
				delivery_address: String(fd.get('delivery_address') || '').trim(),
				customer_notes: String(fd.get('customer_notes') || '').trim() || null,
				latitude: state.coords.latitude,
				longitude: state.coords.longitude,
				items: cart.getItems().map((i) => ({
					product_id: i.productId,
					quantity: i.quantity,
				})),
			};

			state.submitting = true;
			submitBtn.disabled = true;
			submitBtn.textContent = 'Placing Order…';

			try {
				const order = await createOrder(payload, state.idempotencyKey);
				state.lastOrder = order;
				if (order.lookup_token) {
					state.lastLookupToken = order.lookup_token;
				}
				state.idempotencyKey = null;
				cart.clear();
				state.view = 'confirmation';
				render();
			} catch (err) {
				errBox.textContent = err.message || 'Could not place order. Please review your details.';
				errBox.hidden = false;
			} finally {
				state.submitting = false;
				if (submitBtn.isConnected) {
					submitBtn.disabled = false;
					submitBtn.textContent = 'Place COD Order';
				}
			}
		});
	};

	const renderConfirmationView = () => {
		titleEl.textContent = 'Order Confirmed';
		const o = state.lastOrder;
		if (!o) {
			state.view = 'cart';
			renderCartView();
			return;
		}
		const itemsHtml = (o.items || [])
			.map(
				(i) =>
					`<li><span>${escapeHtml(i.product_name_snapshot)} × ${i.quantity}</span><span>${formatInr(i.line_total)}</span></li>`,
			)
			.join('');

		bodyEl.innerHTML = `
			<div class="hgc-confirm">
				<p class="hgc-confirm__badge">Cash on Delivery</p>
				<h3>Order ${escapeHtml(o.order_number)}</h3>
				<p class="hgc-muted">Status: <strong>${escapeHtml(o.status)}</strong></p>
				<ul class="hgc-confirm__items">${itemsHtml}</ul>
				<div class="hgc-summary">
					<div class="hgc-summary__row"><span>Subtotal</span><span>${formatInr(o.subtotal)}</span></div>
					<div class="hgc-summary__row"><span>Delivery Fee (${escapeHtml(o.delivery_distance_km)} km)</span><span>${formatInr(o.delivery_fee)}</span></div>
					<div class="hgc-summary__row hgc-summary__total"><span>Total (COD)</span><strong>${formatInr(o.total_amount)}</strong></div>
				</div>
				${
					state.lastLookupToken
						? `<div class="hgc-token-box">
							<p><strong>Save your Order Lookup Token:</strong></p>
							<code class="hgc-token-code">${escapeHtml(state.lastLookupToken)}</code>
							<p class="hgc-muted">Shown once for security. Use this token in the Track tab to check live status.</p>
							<button type="button" class="hgc-primary-btn" data-track-now>Check Live Order Status</button>
						</div>`
						: ''
				}
			</div>
		`;

		bodyEl.querySelector('[data-track-now]')?.addEventListener('click', () => {
			state.view = 'track';
			render();
		});
	};

	const renderTrackView = () => {
		titleEl.textContent = 'Track Order';
		const defaultNum = state.lastOrder?.order_number || '';
		const defaultTok = state.lastLookupToken || '';

		bodyEl.innerHTML = `
			<form class="hgc-form" data-hgc-track-form>
				<div class="hgc-field">
					<label for="hgc-track-num">Order Number</label>
					<input id="hgc-track-num" name="order_number" type="text" required value="${escapeHtml(defaultNum)}" placeholder="HGC-20261222-000001" />
				</div>
				<div class="hgc-field">
					<label for="hgc-track-tok">Lookup Token</label>
					<input id="hgc-track-tok" name="lookup_token" type="password" required value="${escapeHtml(defaultTok)}" placeholder="Paste your one-time lookup token" />
				</div>
				<div class="hgc-alert" data-track-err role="alert" hidden></div>
				<button type="submit" class="hgc-primary-btn">Check Status</button>
			</form>
			<div class="hgc-track-result" data-track-result hidden></div>
		`;

		const form = bodyEl.querySelector('[data-hgc-track-form]');
		const errBox = bodyEl.querySelector('[data-track-err]');
		const resBox = bodyEl.querySelector('[data-track-result]');

		form.addEventListener('submit', async (e) => {
			e.preventDefault();
			errBox.hidden = true;
			resBox.hidden = true;
			const fd = new FormData(form);
			const num = String(fd.get('order_number') || '').trim();
			const tok = String(fd.get('lookup_token') || '').trim();
			try {
				const order = await lookupOrder(num, tok);
				resBox.innerHTML = `
					<div class="hgc-confirm">
						<h4>${escapeHtml(order.order_number)}</h4>
						<p>Status: <strong>${escapeHtml(order.status)}</strong></p>
						<p>Payment: ${escapeHtml(order.payment_method.toUpperCase())} (${escapeHtml(order.payment_status)})</p>
						<p>Total: <strong>${formatInr(order.total_amount)}</strong></p>
						<p class="hgc-muted">Customer: ${escapeHtml(order.customer_name)} (${escapeHtml(order.customer_phone_masked)})</p>
					</div>
				`;
				resBox.hidden = false;
			} catch (err) {
				errBox.textContent = err.message || 'Order not found or invalid token.';
				errBox.hidden = false;
			}
		});
	};

	const render = () => {
		root.querySelectorAll('[data-hgc-tab]').forEach((b) => {
			b.classList.toggle('is-active', b.dataset.hgcTab === state.view);
		});
		if (state.view === 'cart') renderCartView();
		else if (state.view === 'checkout') renderCheckoutView();
		else if (state.view === 'confirmation') renderConfirmationView();
		else if (state.view === 'track') renderTrackView();
	};
}

function escapeHtml(str) {
	return String(str)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
}
