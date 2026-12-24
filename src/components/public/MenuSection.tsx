"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { fetchMenu, type ApiCategory, type ApiProduct } from "@/lib/api";
import { cart, type CartItem } from "@/lib/cart";
import {
  FALLBACK_CATEGORIES,
  PANEL_LAYOUT,
  type PanelLayoutMeta,
} from "@/data/menu-fallback";

type MenuStatus = "idle" | "loading" | "ready" | "offline" | "empty";

interface DisplayCategory {
  id: string;
  num: string;
  name: string;
  col: "left" | "centre" | "right";
  theme: "light" | "dark";
  layout: "plain" | "split" | "hero" | "feature";
  img?: string;
  alt?: string;
  w?: number;
  h?: number;
  products: Array<{
    id?: number;
    slug?: string;
    name: string;
    priceText: string;
    rawPrice?: string | number;
    isAvailable: boolean;
    imageUrl?: string | null;
  }>;
}

function formatInr(priceStr: string | number): string {
  const num = Number(priceStr);
  if (Number.isNaN(num)) return `₹${priceStr}`;
  return Number.isInteger(num) ? `₹${num}` : `₹${num.toFixed(2)}`;
}

function buildFallbackDisplayCategories(): DisplayCategory[] {
  return FALLBACK_CATEGORIES.map((cat) => {
    const meta: PanelLayoutMeta = PANEL_LAYOUT[cat.slug] || {
      col: "left",
      theme: "light",
      layout: "plain",
    };
    return {
      id: cat.id,
      num: cat.num,
      name: cat.name,
      col: meta.col,
      theme: meta.theme,
      layout: meta.layout,
      img: meta.img,
      alt: meta.alt,
      w: meta.w,
      h: meta.h,
      products: cat.items.map((item) => ({
        name: item.name,
        priceText: item.price,
        isAvailable: true,
      })),
    };
  });
}

function buildLiveDisplayCategories(
  categories: ApiCategory[],
): DisplayCategory[] {
  return categories.map((cat, index) => {
    const num = String(index + 1).padStart(2, "0");
    const id = `cat-${num}`;
    const meta = PANEL_LAYOUT[cat.slug] || {
      col: (["left", "centre", "right"] as const)[index % 3],
      theme: (index % 2 === 0 ? "light" : "dark") as "light" | "dark",
      layout: (cat.image_url ? "split" : "plain") as "split" | "plain",
      img: cat.image_url || undefined,
      alt: cat.name,
    };
    const catImg = meta.img || cat.image_url || undefined;
    return {
      id,
      num,
      name: cat.name,
      col: meta.col,
      theme: meta.theme,
      layout: meta.layout,
      img: catImg,
      alt: meta.alt || cat.name,
      w: meta.w,
      h: meta.h,
      products: (cat.products || []).map((p: ApiProduct) => ({
        id: p.id,
        slug: p.slug,
        name: p.name,
        priceText: formatInr(p.price),
        rawPrice: p.price,
        isAvailable: Boolean(p.is_available),
        imageUrl: p.image_url,
      })),
    };
  });
}

export function MenuSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);

  const [status, setStatus] = useState<MenuStatus>("loading");
  const [liveCategories, setLiveCategories] = useState<ApiCategory[] | null>(
    null,
  );
  const [activeId, setActiveId] = useState<string>("cat-01");
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  useEffect(() => {
    const unsubscribe = cart.subscribe((items) => {
      setCartItems(items);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchMenu()
      .then((menuData) => {
        if (cancelled) return;
        const cats = menuData?.categories || [];
        if (cats.length === 0) {
          setStatus("empty");
          return;
        }
        setLiveCategories(cats);
        setActiveId("cat-01");
        setStatus("ready");
      })
      .catch(() => {
        if (cancelled) return;
        setStatus("offline");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const displayCategories = useMemo<DisplayCategory[]>(() => {
    if (liveCategories && liveCategories.length > 0) {
      return buildLiveDisplayCategories(liveCategories);
    }
    return buildFallbackDisplayCategories();
  }, [liveCategories]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === "undefined") return;
    const panels = Array.from(
      section.querySelectorAll<HTMLElement>(".menu-panel[id]"),
    );
    if (!panels.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top,
          );
        if (visible.length) {
          const nextId = visible[0].target.id;
          setActiveId(nextId);
          const nav = navRef.current;
          const activeLink = nav?.querySelector<HTMLElement>(
            `[data-menu-link="${nextId}"]`,
          );
          if (nav && activeLink && nav.scrollWidth > nav.clientWidth) {
            nav.scrollTo({
              left:
                activeLink.offsetLeft -
                nav.clientWidth / 2 +
                activeLink.offsetWidth / 2,
              behavior: "smooth",
            });
          }
        }
      },
      { rootMargin: "-22% 0px -62% 0px", threshold: 0 },
    );

    panels.forEach((p) => io.observe(p));
    return () => io.disconnect();
  }, [displayCategories]);

  const qtyByProductId = useMemo(() => {
    const map = new Map<number, number>();
    for (const item of cartItems) {
      map.set(item.productId, item.quantity);
    }
    return map;
  }, [cartItems]);

  const columns = useMemo(() => {
    const left: DisplayCategory[] = [];
    const centre: DisplayCategory[] = [];
    const right: DisplayCategory[] = [];
    for (const cat of displayCategories) {
      if (cat.col === "left") left.push(cat);
      else if (cat.col === "centre") centre.push(cat);
      else right.push(cat);
    }
    return { left, centre, right };
  }, [displayCategories]);

  const statusMessage =
    status === "loading"
      ? "Syncing live menu…"
      : status === "offline"
        ? "Live ordering is temporarily unavailable. Showing standard menu."
        : status === "empty"
          ? "Menu items are currently being updated."
          : "";

  const renderCategoryPanel = (cat: DisplayCategory) => {
    const panelClasses = [
      "menu-panel",
      `menu-panel--${cat.theme}`,
      cat.layout === "split" ? "menu-panel--split" : "",
      cat.layout === "feature" ? "menu-panel--feature" : "",
    ]
      .filter(Boolean)
      .join(" ");

    const head = (
      <header className="cat-head">
        <span className="cat-num">{cat.num}</span>
        <h3 className="cat-title">{cat.name}</h3>
      </header>
    );

    const list = (
      <ul className="menu-list">
        {cat.products.length === 0 ? (
          <li className="menu-item hgc-empty-cat">
            No items currently listed.
          </li>
        ) : (
          cat.products.map((prod, idx) => {
            const pid = prod.id;
            const qty = pid ? qtyByProductId.get(pid) || 0 : 0;
            return (
              <li
                key={pid ?? `${cat.id}-${idx}`}
                className={`menu-item${prod.isAvailable ? "" : " is-unavailable"}`}
                data-product-id={pid ? String(pid) : undefined}
              >
                <span className="menu-item__name">{prod.name}</span>
                <span className="menu-item__dots" />
                <span className="menu-item__price">{prod.priceText}</span>
                {pid !== undefined ? (
                  <span className="menu-item__action">
                    {!prod.isAvailable ? (
                      <span className="hgc-unavail-badge">Unavailable</span>
                    ) : qty > 0 ? (
                      <span className="hgc-stepper">
                        <button
                          aria-label={`Decrease ${prod.name} quantity`}
                          className="hgc-stepper__btn"
                          onClick={() => cart.updateQuantity(pid, -1)}
                          type="button"
                        >
                          −
                        </button>
                        <span aria-live="polite" className="hgc-stepper__qty">
                          {qty}
                        </span>
                        <button
                          aria-label={`Increase ${prod.name} quantity`}
                          className="hgc-stepper__btn"
                          onClick={() => cart.updateQuantity(pid, 1)}
                          type="button"
                        >
                          +
                        </button>
                      </span>
                    ) : (
                      <button
                        aria-label={`Add ${prod.name} to cart`}
                        className="hgc-add-btn"
                        onClick={() =>
                          cart.addItem({
                            id: pid,
                            slug: prod.slug || "",
                            name: prod.name,
                            price: prod.rawPrice ?? prod.priceText,
                            is_available: prod.isAvailable,
                            image_url: prod.imageUrl,
                            categoryImageUrl: cat.img || "",
                          })
                        }
                        type="button"
                      >
                        + Add
                      </button>
                    )}
                  </span>
                ) : null}
              </li>
            );
          })
        )}
      </ul>
    );

    const figure = (cls: string) =>
      cat.img ? (
        <figure className={cls}>
          <img
            alt={cat.alt || cat.name}
            decoding="async"
            height={cat.h}
            loading="lazy"
            src={cat.img}
            width={cat.w}
          />
        </figure>
      ) : null;

    if (cat.layout === "feature" && cat.img) {
      return (
        <article key={cat.id} className={panelClasses} id={cat.id}>
          <div className="menu-panel__top">
            <div className="menu-panel__content">
              {head}
              {list}
            </div>
            {figure("menu-panel__art menu-panel__art--tall")}
          </div>
        </article>
      );
    }

    if (cat.layout === "split" && cat.img) {
      return (
        <article key={cat.id} className={panelClasses} id={cat.id}>
          <div className="menu-panel__content">
            {head}
            {list}
          </div>
          {figure("menu-panel__art")}
        </article>
      );
    }

    if (cat.layout === "hero" && cat.img) {
      return (
        <article key={cat.id} className={panelClasses} id={cat.id}>
          {figure("menu-panel__hero")}
          {head}
          {list}
        </article>
      );
    }

    return (
      <article key={cat.id} className={panelClasses} id={cat.id}>
        {head}
        {list}
      </article>
    );
  };

  return (
    <section className="s-names" data-section="names" ref={sectionRef}>
      <div className="s-names__intro">
        <p className="s-names__k">Crafted Fresh Daily.</p>
        <h2 className="s-names__title" data-split-chars="">
          Our Full Menu,
          <br />
          Eleven Categories :
        </h2>
      </div>
      <div aria-live="polite" className="hgc-menu-status" data-state={status}>
        {statusMessage}
      </div>
      <div className="menu-shell">
        <nav
          aria-label="Menu Categories"
          className="menu-sidebar"
          data-menu-nav=""
          ref={navRef}
        >
          {displayCategories.map((cat) => {
            const isActive = activeId === cat.id;
            return (
              <a
                key={cat.id}
                aria-current={isActive ? "true" : undefined}
                className={isActive ? "is-active" : undefined}
                data-menu-link={cat.id}
                href={`#${cat.id}`}
              >
                <span>{cat.num}</span> {cat.name}
              </a>
            );
          })}
        </nav>
        <div className="menu-broadsheet">
          <div className="menu-col menu-col--left">
            {columns.left.map(renderCategoryPanel)}
          </div>
          <div className="menu-col menu-col--centre">
            {columns.centre.map(renderCategoryPanel)}
          </div>
          <div className="menu-col menu-col--right">
            {columns.right.map(renderCategoryPanel)}
          </div>
        </div>
      </div>
      <div className="menu-notes">
        <p>
          <strong>Parcel</strong> +₹5 extra on each.
        </p>
        <p>
          <strong>Preparation Time</strong> Every order will take 10 to 15
          minutes to serve.
        </p>
      </div>
      <p className="s-names__cta">
        <span data-cursor-text="Visit Us">Come taste the joy!</span>{" "}
        <span className="s-names__fr">
          Discover delicious food, refreshing drinks and delightful treats at
          Hidden Gem Cafe.
        </span>
      </p>
    </section>
  );
}
