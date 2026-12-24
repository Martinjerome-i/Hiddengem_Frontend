"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { createOrder, lookupOrder, type OrderResponse } from "@/lib/api";
import { cart, type CartItem } from "@/lib/cart";

type DrawerView = "cart" | "checkout" | "confirmation" | "track";
type GeoStatus = "idle" | "detecting" | "ready" | "error";

interface Coords {
  latitude: string;
  longitude: string;
}

function formatInr(val: string | number): string {
  const num = Number(val);
  if (Number.isNaN(num)) return `₹${val}`;
  return `₹${num.toFixed(2)}`;
}

export function CheckoutDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState<DrawerView>("cart");
  const [items, setItems] = useState<CartItem[]>([]);
  const [coords, setCoords] = useState<Coords | null>(null);
  const [geoStatus, setGeoStatus] = useState<GeoStatus>("idle");
  const [geoMessage, setGeoMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [lastOrder, setLastOrder] = useState<OrderResponse | null>(null);
  // In-memory only — never stored in localStorage or URLs
  const [lastLookupToken, setLastLookupToken] = useState<string | null>(null);

  const [trackError, setTrackError] = useState("");
  const [trackResult, setTrackResult] = useState<OrderResponse | null>(null);

  const idempotencyKeyRef = useRef<string | null>(null);
  const drawerRef = useRef<HTMLElement | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const unsubscribe = cart.subscribe((nextItems) => {
      setItems(nextItems);
      idempotencyKeyRef.current = null;
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = "hidden";
    drawerRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  const openDrawer = (nextView: DrawerView = "cart") => {
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    setView(nextView);
    setIsOpen(true);
  };

  const closeDrawer = () => {
    setIsOpen(false);
    const prev = lastFocusedRef.current;
    if (prev && typeof prev.focus === "function") {
      prev.focus();
    }
  };

  const detectLocation = () => {
    if (!("geolocation" in navigator)) {
      setGeoStatus("error");
      setGeoMessage("Geolocation is not supported by your browser.");
      return;
    }
    setGeoStatus("detecting");
    setGeoMessage("Detecting your GPS location…");

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextCoords = {
          latitude: pos.coords.latitude.toFixed(6),
          longitude: pos.coords.longitude.toFixed(6),
        };
        setCoords(nextCoords);
        setGeoStatus("ready");
        setGeoMessage(
          `Location detected (${nextCoords.latitude}, ${nextCoords.longitude}).`,
        );
      },
      (err) => {
        setCoords(null);
        setGeoStatus("error");
        if (err.code === err.PERMISSION_DENIED) {
          setGeoMessage(
            "Location permission was denied. Please enable location access and retry.",
          );
        } else if (err.code === err.TIMEOUT) {
          setGeoMessage("Location detection timed out. Please retry.");
        } else {
          setGeoMessage(
            "GPS location is currently unavailable. Please retry.",
          );
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  };

  const handleCheckoutSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;
    setCheckoutError("");

    const form = e.currentTarget;
    if (!form.reportValidity()) return;
    if (!coords) {
      setCheckoutError(
        "Please detect your GPS location before placing the order.",
      );
      return;
    }

    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `hgc-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    }

    const fd = new FormData(form);
    const payload = {
      customer_name: String(fd.get("customer_name") || "").trim(),
      customer_phone: String(fd.get("customer_phone") || "").trim(),
      delivery_address: String(fd.get("delivery_address") || "").trim(),
      customer_notes: String(fd.get("customer_notes") || "").trim() || null,
      latitude: coords.latitude,
      longitude: coords.longitude,
      items: cart.getItems().map((i) => ({
        product_id: i.productId,
        quantity: i.quantity,
      })),
    };

    setSubmitting(true);
    try {
      const order = await createOrder(payload, idempotencyKeyRef.current);
      setLastOrder(order);
      if (order.lookup_token) {
        setLastLookupToken(order.lookup_token);
      }
      idempotencyKeyRef.current = null;
      cart.clear();
      setView("confirmation");
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Could not place order. Please review your details.";
      setCheckoutError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrackSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTrackError("");
    setTrackResult(null);
    const fd = new FormData(e.currentTarget);
    const num = String(fd.get("order_number") || "").trim();
    const tok = String(fd.get("lookup_token") || "").trim();
    try {
      const order = await lookupOrder(num, tok);
      setTrackResult(order);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Order not found or invalid token.";
      setTrackError(msg);
    }
  };

  const totalCount = items.reduce((s, i) => s + i.quantity, 0);
  const subtotalEst = items.reduce(
    (s, i) => s + Number(i.price || 0) * i.quantity,
    0,
  );

  const titleText =
    view === "cart"
      ? "Your Cart"
      : view === "checkout"
        ? "Cash on Delivery Checkout"
        : view === "confirmation"
          ? "Order Confirmed"
          : "Track Order";

  return (
    <div id="hgc-drawer-root">
      <button
        aria-expanded={isOpen}
        aria-label="Open order cart"
        className={`hgc-cart-fab${totalCount > 0 ? " has-items" : ""}`}
        data-hgc-open=""
        onClick={() => (isOpen ? closeDrawer() : openDrawer("cart"))}
        type="button"
      >
        <span className="hgc-cart-fab__label">Order</span>
        <span className="hgc-cart-fab__count" data-hgc-count="">
          {totalCount}
        </span>
      </button>

      <div
        className="hgc-backdrop"
        data-hgc-backdrop=""
        hidden={!isOpen}
        onClick={closeDrawer}
      />

      <aside
        aria-hidden={!isOpen}
        aria-labelledby="hgc-drawer-title"
        aria-modal="true"
        className="hgc-drawer"
        data-hgc-drawer=""
        hidden={!isOpen}
        ref={drawerRef}
        role="dialog"
        tabIndex={-1}
      >
        <header className="hgc-drawer__head">
          <h2 className="hgc-drawer__title" data-hgc-title="" id="hgc-drawer-title">
            {titleText}
          </h2>
          <div className="hgc-drawer__tabs">
            <button
              className={`hgc-tab-btn${view === "cart" ? " is-active" : ""}`}
              data-hgc-tab="cart"
              onClick={() => setView("cart")}
              type="button"
            >
              Cart
            </button>
            <button
              className={`hgc-tab-btn${view === "track" ? " is-active" : ""}`}
              data-hgc-tab="track"
              onClick={() => setView("track")}
              type="button"
            >
              Track
            </button>
            <button
              aria-label="Close drawer"
              className="hgc-close-btn"
              data-hgc-close=""
              onClick={closeDrawer}
              type="button"
            >
              ✕
            </button>
          </div>
        </header>

        <div className="hgc-drawer__body" data-hgc-body="">
          {view === "cart" ? (
            items.length === 0 ? (
              <div className="hgc-empty">
                <p>Your cart is empty.</p>
                <p className="hgc-muted">
                  Add items from the menu to place a Cash on Delivery order.
                </p>
              </div>
            ) : (
              <>
                <div className="hgc-cart-list">
                  {items.map((item) => (
                    <div
                      key={item.productId}
                      className="hgc-cart-row"
                      data-pid={item.productId}
                    >
                      {item.imageUrl ? (
                        <img
                          alt=""
                          className="hgc-cart-row__img"
                          height={48}
                          src={item.imageUrl}
                          width={48}
                        />
                      ) : null}
                      <div className="hgc-cart-row__info">
                        <div className="hgc-cart-row__name">{item.name}</div>
                        <div className="hgc-cart-row__price">
                          {formatInr(item.price)} each
                        </div>
                      </div>
                      <div className="hgc-stepper">
                        <button
                          aria-label={`Decrease ${item.name}`}
                          className="hgc-stepper__btn"
                          onClick={() => cart.updateQuantity(item.productId, -1)}
                          type="button"
                        >
                          −
                        </button>
                        <span className="hgc-stepper__qty">{item.quantity}</span>
                        <button
                          aria-label={`Increase ${item.name}`}
                          className="hgc-stepper__btn"
                          onClick={() => cart.updateQuantity(item.productId, 1)}
                          type="button"
                        >
                          +
                        </button>
                      </div>
                      <button
                        aria-label={`Remove ${item.name}`}
                        className="hgc-remove-btn"
                        onClick={() => cart.removeItem(item.productId)}
                        type="button"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
                <div className="hgc-summary">
                  <div className="hgc-summary__row">
                    <span>Estimated Subtotal</span>
                    <strong>{formatInr(subtotalEst)}</strong>
                  </div>
                  <p className="hgc-muted">
                    Estimated subtotal only. Final total and delivery fee are
                    confirmed by the server.
                  </p>
                  <button
                    className="hgc-primary-btn"
                    data-go-checkout=""
                    onClick={() => setView("checkout")}
                    type="button"
                  >
                    Proceed to COD Checkout
                  </button>
                </div>
              </>
            )
          ) : null}

          {view === "checkout" ? (
            items.length === 0 ? (
              <div className="hgc-empty">
                <p>Your cart is empty.</p>
                <p className="hgc-muted">
                  Add items from the menu to place a Cash on Delivery order.
                </p>
              </div>
            ) : (
              <form
                className="hgc-form"
                data-hgc-checkout-form=""
                noValidate
                onSubmit={handleCheckoutSubmit}
              >
                <div className="hgc-field">
                  <label htmlFor="hgc-name">Full Name *</label>
                  <input
                    autoComplete="name"
                    id="hgc-name"
                    maxLength={120}
                    minLength={2}
                    name="customer_name"
                    required
                    type="text"
                  />
                </div>
                <div className="hgc-field">
                  <label htmlFor="hgc-phone">Mobile Number *</label>
                  <input
                    autoComplete="tel"
                    id="hgc-phone"
                    maxLength={20}
                    minLength={10}
                    name="customer_phone"
                    placeholder="+919876543210"
                    required
                    type="tel"
                  />
                </div>
                <div className="hgc-field">
                  <label htmlFor="hgc-address">Delivery Address *</label>
                  <textarea
                    id="hgc-address"
                    maxLength={500}
                    minLength={5}
                    name="delivery_address"
                    required
                    rows={3}
                  />
                </div>
                <div className="hgc-field">
                  <label htmlFor="hgc-notes">Order Notes (Optional)</label>
                  <input
                    id="hgc-notes"
                    maxLength={500}
                    name="customer_notes"
                    placeholder="Landmark or preparation preference"
                    type="text"
                  />
                </div>
                <div className="hgc-geo-box">
                  <p className="hgc-geo-box__why">
                    <strong>Delivery Location Required:</strong> We use your GPS
                    coordinates to verify your address is within our delivery
                    radius.
                  </p>
                  <button
                    className="hgc-secondary-btn"
                    data-hgc-geo=""
                    disabled={geoStatus === "detecting"}
                    onClick={detectLocation}
                    type="button"
                  >
                    {coords ? "Re-detect My Location" : "Detect My Location"}
                  </button>
                  {geoMessage ? (
                    <p
                      className={`hgc-geo-msg hgc-geo-msg--${geoStatus}`}
                      role="status"
                    >
                      {geoMessage}
                    </p>
                  ) : null}
                </div>
                <div
                  className="hgc-alert"
                  data-hgc-error=""
                  hidden={!checkoutError}
                  role="alert"
                >
                  {checkoutError}
                </div>
                <div className="hgc-form__actions">
                  <button
                    className="hgc-secondary-btn"
                    data-back-cart=""
                    onClick={() => setView("cart")}
                    type="button"
                  >
                    Back to Cart
                  </button>
                  <button
                    className="hgc-primary-btn"
                    data-submit-order=""
                    disabled={submitting}
                    type="submit"
                  >
                    {submitting ? "Placing Order…" : "Place COD Order"}
                  </button>
                </div>
              </form>
            )
          ) : null}

          {view === "confirmation" && lastOrder ? (
            <div className="hgc-confirm">
              <p className="hgc-confirm__badge">Cash on Delivery</p>
              <h3>Order {lastOrder.order_number}</h3>
              <p className="hgc-muted">
                Status: <strong>{lastOrder.status}</strong>
              </p>
              <ul className="hgc-confirm__items">
                {(lastOrder.items || []).map((item, idx) => (
                  <li key={idx}>
                    <span>
                      {item.product_name_snapshot} × {item.quantity}
                    </span>
                    <span>{formatInr(item.line_total)}</span>
                  </li>
                ))}
              </ul>
              <div className="hgc-summary">
                <div className="hgc-summary__row">
                  <span>Subtotal</span>
                  <span>{formatInr(lastOrder.subtotal)}</span>
                </div>
                <div className="hgc-summary__row">
                  <span>
                    Delivery Fee ({String(lastOrder.delivery_distance_km)} km)
                  </span>
                  <span>{formatInr(lastOrder.delivery_fee)}</span>
                </div>
                <div className="hgc-summary__row hgc-summary__total">
                  <span>Total (COD)</span>
                  <strong>{formatInr(lastOrder.total_amount)}</strong>
                </div>
              </div>
              {lastLookupToken ? (
                <div className="hgc-token-box">
                  <p>
                    <strong>Save your Order Lookup Token:</strong>
                  </p>
                  <code className="hgc-token-code">{lastLookupToken}</code>
                  <p className="hgc-muted">
                    Shown once for security. Use this token in the Track tab to
                    check live status.
                  </p>
                  <button
                    className="hgc-primary-btn"
                    data-track-now=""
                    onClick={() => setView("track")}
                    type="button"
                  >
                    Check Live Order Status
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}

          {view === "track" ? (
            <>
              <form
                className="hgc-form"
                data-hgc-track-form=""
                onSubmit={handleTrackSubmit}
              >
                <div className="hgc-field">
                  <label htmlFor="hgc-track-num">Order Number</label>
                  <input
                    defaultValue={lastOrder?.order_number || ""}
                    id="hgc-track-num"
                    name="order_number"
                    placeholder="HGC-20261222-000001"
                    required
                    type="text"
                  />
                </div>
                <div className="hgc-field">
                  <label htmlFor="hgc-track-tok">Lookup Token</label>
                  <input
                    defaultValue={lastLookupToken || ""}
                    id="hgc-track-tok"
                    name="lookup_token"
                    placeholder="Paste your one-time lookup token"
                    required
                    type="password"
                  />
                </div>
                <div
                  className="hgc-alert"
                  data-track-err=""
                  hidden={!trackError}
                  role="alert"
                >
                  {trackError}
                </div>
                <button className="hgc-primary-btn" type="submit">
                  Check Status
                </button>
              </form>
              {trackResult ? (
                <div className="hgc-track-result" data-track-result="">
                  <div className="hgc-confirm">
                    <h4>{trackResult.order_number}</h4>
                    <p>
                      Status: <strong>{trackResult.status}</strong>
                    </p>
                    <p>
                      Payment: {trackResult.payment_method.toUpperCase()} (
                      {trackResult.payment_status})
                    </p>
                    <p>
                      Total: <strong>{formatInr(trackResult.total_amount)}</strong>
                    </p>
                    <p className="hgc-muted">
                      Customer: {trackResult.customer_name} (
                      {trackResult.customer_phone_masked})
                    </p>
                  </div>
                </div>
              ) : null}
            </>
          ) : null}
        </div>
      </aside>
    </div>
  );
}
