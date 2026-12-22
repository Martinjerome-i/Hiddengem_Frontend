/**
 * Persistent localStorage shopping cart.
 * Stores only non-sensitive product references and quantities.
 * Never stores lookup tokens or personal customer data.
 */

const STORAGE_KEY = 'hgc_cart_v1';
const MAX_QTY = 50;

class CartStore {
	constructor() {
		this.items = this._load();
		this.listeners = new Set();
	}

	_load() {
		try {
			const raw = localStorage.getItem(STORAGE_KEY);
			if (!raw) return [];
			const parsed = JSON.parse(raw);
			if (!Array.isArray(parsed)) return [];
			return parsed.filter(
				(i) =>
					i &&
					typeof i.productId === 'number' &&
					typeof i.name === 'string' &&
					typeof i.quantity === 'number' &&
					i.quantity >= 1 &&
					i.quantity <= MAX_QTY,
			);
		} catch {
			return [];
		}
	}

	_save() {
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items));
		} catch {
			// Ignore storage quota errors
		}
		this._notify();
	}

	_notify() {
		const snapshot = this.getItems();
		this.listeners.forEach((cb) => {
			try {
				cb(snapshot);
			} catch {
				// Ignore subscriber errors
			}
		});
	}

	subscribe(cb) {
		this.listeners.add(cb);
		cb(this.getItems());
		return () => this.listeners.delete(cb);
	}

	getItems() {
		return this.items.map((item) => ({ ...item }));
	}

	getQuantity(productId) {
		return this.items.find((i) => i.productId === productId)?.quantity || 0;
	}

	getTotalCount() {
		return this.items.reduce((sum, i) => sum + i.quantity, 0);
	}

	getSubtotalEstimate() {
		return this.items.reduce((sum, i) => sum + Number(i.price || 0) * i.quantity, 0);
	}

	addItem(product) {
		if (!product || !product.is_available) return false;
		const existing = this.items.find((i) => i.productId === product.id);
		if (existing) {
			if (existing.quantity >= MAX_QTY) return false;
			existing.quantity += 1;
			existing.price = String(product.price);
			existing.name = product.name;
		} else {
			this.items.push({
				productId: product.id,
				slug: product.slug,
				name: product.name,
				price: String(product.price),
				imageUrl: product.image_url || product.categoryImageUrl || '',
				quantity: 1,
			});
		}
		this._save();
		return true;
	}

	updateQuantity(productId, delta) {
		const idx = this.items.findIndex((i) => i.productId === productId);
		if (idx === -1) return;
		const next = this.items[idx].quantity + delta;
		if (next <= 0) {
			this.items.splice(idx, 1);
		} else if (next <= MAX_QTY) {
			this.items[idx].quantity = next;
		}
		this._save();
	}

	removeItem(productId) {
		this.items = this.items.filter((i) => i.productId !== productId);
		this._save();
	}

	clear() {
		this.items = [];
		this._save();
	}
}

export const cart = new CartStore();
