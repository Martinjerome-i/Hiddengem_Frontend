/**
 * Persistent localStorage shopping cart (`hgc_cart_v1`).
 * Stores only non-sensitive product references and quantities.
 * Never stores lookup tokens or personal customer data.
 */

const STORAGE_KEY = "hgc_cart_v1";
const MAX_QTY = 50;

export interface CartItem {
  productId: number;
  slug: string;
  name: string;
  price: string;
  imageUrl: string;
  quantity: number;
}

export interface CartProductInput {
  id: number;
  slug: string;
  name: string;
  price: string | number;
  is_available: boolean;
  image_url?: string | null;
  categoryImageUrl?: string;
}

type CartListener = (items: CartItem[]) => void;

class CartStore {
  private items: CartItem[] = [];
  private listeners = new Set<CartListener>();
  private hydrated = false;

  private ensureLoaded(): void {
    if (this.hydrated || typeof window === "undefined") return;
    this.hydrated = true;
    this.items = this._load();
  }

  private _load(): CartItem[] {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (i): i is CartItem =>
          Boolean(i) &&
          typeof i.productId === "number" &&
          typeof i.name === "string" &&
          typeof i.quantity === "number" &&
          i.quantity >= 1 &&
          i.quantity <= MAX_QTY,
      );
    } catch {
      return [];
    }
  }

  private _save(): void {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items));
      } catch {
        // Ignore storage quota errors
      }
    }
    this._notify();
  }

  private _notify(): void {
    const snapshot = this.getItems();
    this.listeners.forEach((cb) => {
      try {
        cb(snapshot);
      } catch {
        // Ignore subscriber errors
      }
    });
  }

  subscribe(cb: CartListener): () => void {
    this.ensureLoaded();
    this.listeners.add(cb);
    cb(this.getItems());
    return () => {
      this.listeners.delete(cb);
    };
  }

  getItems(): CartItem[] {
    this.ensureLoaded();
    return this.items.map((item) => ({ ...item }));
  }

  getQuantity(productId: number): number {
    this.ensureLoaded();
    return this.items.find((i) => i.productId === productId)?.quantity || 0;
  }

  getTotalCount(): number {
    this.ensureLoaded();
    return this.items.reduce((sum, i) => sum + i.quantity, 0);
  }

  getSubtotalEstimate(): number {
    this.ensureLoaded();
    return this.items.reduce(
      (sum, i) => sum + Number(i.price || 0) * i.quantity,
      0,
    );
  }

  addItem(product: CartProductInput): boolean {
    this.ensureLoaded();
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
        imageUrl: product.image_url || product.categoryImageUrl || "",
        quantity: 1,
      });
    }
    this._save();
    return true;
  }

  updateQuantity(productId: number, delta: number): void {
    this.ensureLoaded();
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

  removeItem(productId: number): void {
    this.ensureLoaded();
    this.items = this.items.filter((i) => i.productId !== productId);
    this._save();
  }

  clear(): void {
    this.ensureLoaded();
    this.items = [];
    this._save();
  }
}

export const cart = new CartStore();
