/**
 * Hidden Gem Cafe — Client-side Animation, Smooth Scroll, Map, Preloader, and WebGL Orchestrator.
 * Preserves GSAP 3.15.0, ScrollTrigger, SplitText, CustomEase ('topas'), Lenis 1.3.26,
 * and Three.js 0.186.1 WebGL stage/scenes with full React Strict Mode & unmount cleanup.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

interface TopasData {
  themeUrl?: string;
  launch?: string;
  hours?: Record<string, [string, string]>;
  tz?: string;
  no3d?: boolean;
  logo?: string;
}

interface TopasState {
  reduced: boolean;
  hero: { p: number; mx: number; my: number; enter: number };
  build: { p: number };
  drinks: { p: number };
  rain: { active: boolean; reset: (() => void) | null };
}

declare global {
  interface Window {
    gsap?: any;
    ScrollTrigger?: any;
    SplitText?: any;
    CustomEase?: any;
    Lenis?: any;
    __topas?: TopasState;
    __lenis?: any;
  }
}

const VENDOR_SCRIPTS = [
  "/wp-content/themes/emg-topas/assets/vendor/gsap/gsap.min.js?ver=3.15.0",
  "/wp-content/themes/emg-topas/assets/vendor/gsap/ScrollTrigger.min.js?ver=3.15.0",
  "/wp-content/themes/emg-topas/assets/vendor/gsap/SplitText.min.js?ver=3.15.0",
  "/wp-content/themes/emg-topas/assets/vendor/gsap/CustomEase.min.js?ver=3.15.0",
  "/wp-content/themes/emg-topas/assets/vendor/lenis/lenis.min.js?ver=1.3.26",
];

function loadScriptOnce(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${src}"]`,
    );
    if (existing) {
      if (existing.dataset.loaded === "1") {
        resolve();
        return;
      }
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => reject(new Error(`Failed to load ${src}`)),
        { once: true },
      );
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.async = false;
    script.addEventListener(
      "load",
      () => {
        script.dataset.loaded = "1";
        resolve();
      },
      { once: true },
    );
    script.addEventListener(
      "error",
      () => reject(new Error(`Failed to load ${src}`)),
      { once: true },
    );
    document.head.appendChild(script);
  });
}

async function ensureVendorGlobals(): Promise<void> {
  if (
    window.gsap &&
    window.ScrollTrigger &&
    window.SplitText &&
    window.CustomEase &&
    window.Lenis
  ) {
    return;
  }
  for (const src of VENDOR_SCRIPTS) {
    await loadScriptOnce(src);
  }
}

function hasWebGL2(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGL2RenderingContext && c.getContext("webgl2"));
  } catch {
    return false;
  }
}

function cleanupGlDom(): void {
  document.querySelectorAll(".gl-front").forEach((el) => el.remove());
  document
    .querySelectorAll("[data-view] canvas")
    .forEach((el) => el.remove());
  document.documentElement.classList.remove("has-gl");
}

function initStatus(data: TopasData, cleanups: Array<() => void>): void {
  const DAYS_LONG = [
    "",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];
  const toMin = (s: string) => {
    const [a, b] = s.split(":").map(Number);
    return a * 60 + b;
  };
  const localNow = (tz: string) => {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: tz,
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(new Date());
    const get = (t: string) => parts.find((p) => p.type === t)?.value;
    const dayMap: Record<string, number> = {
      Mon: 1,
      Tue: 2,
      Wed: 3,
      Thu: 4,
      Fri: 5,
      Sat: 6,
      Sun: 7,
    };
    const day = dayMap[get("weekday") || "Mon"] || 1;
    return { day, min: Number(get("hour")) * 60 + Number(get("minute")) };
  };
  const compute = () => {
    const hours = data.hours || {};
    const tz = data.tz || "Asia/Kolkata";
    const { day, min } = localNow(tz);
    const launch = data.launch ? Date.parse(data.launch) : 0;
    const before = launch && Date.now() < launch;

    if (before) {
      const parts = new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
        timeZone: tz,
      }).formatToParts(new Date(launch));
      const get = (t: string) => parts.find((p) => p.type === t)?.value;
      const date = `${get("day")}.${get("month")}`;
      const time = `${get("hour")}:${get("minute")}`;
      const narrow = window.innerWidth < 520;
      return {
        open: false,
        today: day,
        text: narrow
          ? `Opening Soon! ${date}`
          : `Opening on ${date} at ${time}`,
        k: "Welcome!",
        sub: "",
      };
    }

    const today = hours[String(day)];
    if (today) {
      const [o, c] = today;
      if (min >= toMin(o) && min < toMin(c)) {
        return {
          open: true,
          today: day,
          text: `Open today until ${c}`,
          k: "Open!",
          sub: `Open until ${c} tonight`,
        };
      }
      if (min < toMin(o)) {
        return {
          open: false,
          today: day,
          text: `Opens today at ${o}`,
          k: "Today!",
          sub: `Opens at ${o} today`,
        };
      }
    }
    for (let i = 1; i <= 7; i++) {
      const d = ((day - 1 + i) % 7) + 1;
      if (hours[String(d)]) {
        const label = i === 1 ? "Tomorrow" : DAYS_LONG[d];
        return {
          open: false,
          today: day,
          text: `${label} at ${hours[String(d)][0]}`,
          k: "Welcome!",
          sub: `${label} from ${hours[String(d)][0]}`,
        };
      }
    }
    return {
      open: true,
      today: day,
      text: "Open Daily · 11:00 AM - 10:00 PM",
      k: "Welcome!",
      sub: "Open Daily",
    };
  };

  const statusText = document.querySelector("[data-status-text]");
  const counters = [...document.querySelectorAll<HTMLElement>("[data-countdown]")];
  const launch = data.launch ? Date.parse(data.launch) : 0;
  const pad = (n: number) => String(Math.max(0, n)).padStart(2, "0");
  const setText = (el: Element | null, v: string) => {
    if (el && el.textContent !== v) el.textContent = v;
  };

  const render = () => {
    const s = compute();
    setText(statusText, s.text);
    document.documentElement.classList.toggle("is-open", s.open);
    document.querySelectorAll<HTMLElement>("[data-hours-row]").forEach((row) => {
      const days = (row.dataset.days || "").split(",").map(Number);
      row.classList.toggle("is-today", days.includes(s.today));
    });

    const left = launch - Date.now();
    for (const cd of counters) {
      if (left > 0) {
        const sec = Math.floor(left / 1000);
        setText(cd.querySelector('[data-cd="d"]'), pad(Math.floor(sec / 86400)));
        setText(
          cd.querySelector('[data-cd="h"]'),
          pad(Math.floor((sec % 86400) / 3600)),
        );
        setText(
          cd.querySelector('[data-cd="m"]'),
          pad(Math.floor((sec % 3600) / 60)),
        );
        setText(cd.querySelector('[data-cd="s"]'), pad(sec % 60));
        continue;
      }
      if (!cd.classList.contains("is-live")) {
        cd.classList.add("is-live");
        const label = cd.querySelector("[data-cd-label]");
        if (label) label.textContent = cd.dataset.summary || "";
        const open = cd.querySelector<HTMLElement>(".countdown__open");
        if (open) open.hidden = false;
      }
      setText(cd.querySelector("[data-open-k]"), s.k || "Welcome!");
      setText(
        cd.querySelector("[data-open-text]"),
        s.sub || cd.dataset.summary || "",
      );
    }
  };

  render();
  const id = window.setInterval(render, 1000);
  cleanups.push(() => window.clearInterval(id));
}

function initCredit(signal: AbortSignal): void {
  const LINES: Record<string, Array<string | null>> = {
    emedias: [
      null,
      "Welcome to Hidden Gem Cafe in Pollachi! Love what you see?",
      null,
      "Slow-churned scoops, crispy bites, and pure cafe happiness.",
      null,
      "Still here? Our artisanal scoops and milkshakes are waiting for you!",
      "A little place. A lot of flavour. Visit us today in Pollachi!",
    ],
    piqo: [
      null,
      "Every recipe is crafted with care and passion.",
      null,
      "Made fresh to order with quality ingredients.",
      null,
      "Hidden Gem Cafe is your favourite neighbourhood escape.",
      "Good food. Great moments. Welcome to Hidden Gem!",
    ],
  };

  document.querySelectorAll<HTMLElement>("[data-credit]").forEach((link) => {
    const bubble = link.querySelector<HTMLElement>("[data-credit-bubble]");
    const lines = LINES[link.dataset.credit || ""] || [];
    if (!bubble || !lines.length) return;
    let count = 0;
    let timer = 0;
    link.addEventListener(
      "pointerenter",
      () => {
        const line = lines[count % lines.length];
        count++;
        if (!line) return;
        bubble.textContent = line;
        bubble.classList.add("is-on");
        window.clearTimeout(timer);
        timer = window.setTimeout(() => bubble.classList.remove("is-on"), 3800);
      },
      { signal },
    );
  });
}

function preloadAll(onProgress: (f: number) => void = () => {}): Promise<void> {
  const imgs: HTMLImageElement[] = [
    ...document.querySelectorAll<HTMLImageElement>("img"),
  ].filter(
    (i) => !i.closest("[data-intro]") && !i.classList.contains("gl-fallback"),
  );

  document.querySelectorAll("svg image[href]").forEach((el) => {
    const href = el.getAttribute("href");
    if (!href) return;
    const im = new Image();
    im.src = href;
    imgs.push(im);
  });

  const total = imgs.length || 1;
  let done = 0;
  const tick = () => onProgress(++done / total);
  if (!imgs.length) {
    onProgress(1);
    return Promise.resolve();
  }

  return Promise.all(
    imgs.map((img) => {
      img.loading = "eager";
      const loaded =
        img.complete && img.naturalWidth
          ? Promise.resolve()
          : new Promise<void>((r) => {
              img.addEventListener("load", () => r(), { once: true });
              img.addEventListener("error", () => r(), { once: true });
            });
      return loaded
        .then(() => (img.decode ? img.decode().catch(() => {}) : null))
        .then(tick);
    }),
  ).then(() => undefined);
}

function initCursor(signal: AbortSignal, cleanups: Array<() => void>): void {
  const { gsap } = window;
  const fine = window.matchMedia("(pointer: fine) and (hover: hover)").matches;
  if (!fine || !gsap) return;

  const cursor = document.querySelector<HTMLElement>("[data-cursor]");
  const label = document.querySelector<HTMLElement>("[data-cursor-label]");
  if (cursor) {
    document.documentElement.classList.add("has-cursor");
    cleanups.push(() => document.documentElement.classList.remove("has-cursor"));

    const x = gsap.quickTo(cursor, "x", { duration: 0.35, ease: "power3" });
    const y = gsap.quickTo(cursor, "y", { duration: 0.35, ease: "power3" });
    gsap.set(cursor, { x: window.innerWidth / 2, y: window.innerHeight / 2 });

    window.addEventListener(
      "pointermove",
      (e) => {
        cursor.classList.add("is-on");
        x(e.clientX);
        y(e.clientY);
      },
      { signal },
    );
    document.addEventListener(
      "pointerleave",
      () => cursor.classList.remove("is-on"),
      { signal },
    );
    window.addEventListener(
      "pointerdown",
      () => cursor.classList.add("is-down"),
      { signal },
    );
    window.addEventListener(
      "pointerup",
      () => cursor.classList.remove("is-down"),
      { signal },
    );
    document.addEventListener(
      "pointerover",
      (e) => {
        const target = e.target as HTMLElement | null;
        const t = target?.closest<HTMLElement>("a, button, [data-cursor-text]");
        cursor.classList.toggle("is-hover", !!t);
        if (label) {
          label.textContent = t ? t.dataset.cursorText || "Explore!" : "";
        }
      },
      { signal },
    );
  }

  document.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((el) => {
    const qx = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3" });
    const qy = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3" });
    el.addEventListener(
      "pointermove",
      (e) => {
        const r = el.getBoundingClientRect();
        qx((e.clientX - (r.left + r.width / 2)) * 0.28);
        qy((e.clientY - (r.top + r.height / 2)) * 0.32);
      },
      { signal },
    );
    el.addEventListener(
      "pointerleave",
      () => {
        gsap.to(el, {
          x: 0,
          y: 0,
          duration: 0.9,
          ease: "elastic.out(1, 0.4)",
        });
      },
      { signal },
    );
  });
}

function setupScroll(
  signal: AbortSignal,
  cleanups: Array<() => void>,
): any {
  const { gsap, ScrollTrigger, Lenis } = window;
  if (!Lenis) {
    return {
      stop() {},
      start() {},
      scrollTo: (t: string | number) => {
        if (typeof t === "string") {
          document.querySelector(t)?.scrollIntoView();
        }
      },
      on() {},
      destroy() {},
    };
  }
  const lenis = new Lenis({
    lerp: 0.09,
    wheelMultiplier: 0.95,
    touchMultiplier: 1.4,
  });
  lenis.on("scroll", ScrollTrigger.update);
  const tickerFn = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(tickerFn);
  gsap.ticker.lagSmoothing(0);
  window.__lenis = lenis;

  cleanups.push(() => {
    gsap.ticker.remove(tickerFn);
    lenis.destroy();
    if (window.__lenis === lenis) {
      delete window.__lenis;
    }
  });

  document.addEventListener(
    "click",
    (e) => {
      const targetEl = e.target as HTMLElement | null;
      const a = targetEl?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href");
      if (!id) return;
      const target = id.length > 1 ? document.querySelector(id) : null;
      if (!target && id !== "#top") return;
      e.preventDefault();
      lenis.scrollTo(target || 0, { duration: 1.6 });
    },
    { signal },
  );

  return lenis;
}

function getIntroLetters(svg: SVGSVGElement) {
  const paths = [...svg.querySelectorAll("path")].map((p) => ({
    p,
    b: p.getBBox(),
  }));
  const accent = paths.reduce((a, c) =>
    c.b.width * c.b.height < a.b.width * a.b.height ? c : a,
  );
  return {
    letters: paths
      .filter((x) => x !== accent)
      .sort((a, b) => a.b.x - b.b.x)
      .map((x) => x.p),
    accent: accent.p,
  };
}

async function loadIntro({
  glReady,
  images,
  onImages,
  isDestroyed,
}: {
  glReady: Promise<any>;
  images: Promise<void>;
  onImages: (cb: (f: number) => void) => void;
  isDestroyed: () => boolean;
}): Promise<any> {
  const { gsap } = window;
  const intro = document.querySelector<HTMLElement>("[data-intro]");
  const bar = document.querySelector<HTMLElement>("[data-intro-bar]");
  const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
  if (intro) intro.classList.add("is-run");

  const parts = { fonts: 0, gl: 0, img: 0 };
  const update = () => {
    const v = Math.max(
      0.04,
      parts.fonts * 0.1 + parts.gl * 0.5 + parts.img * 0.4,
    );
    if (bar) bar.style.transform = `scaleX(${v.toFixed(3)})`;
  };
  onImages((f) => {
    parts.img = f;
    update();
  });
  const fonts = (document.fonts?.ready || Promise.resolve()).then(() => {
    parts.fonts = 1;
    update();
  });
  let gl: any = null;
  const glDone = glReady.then((g) => {
    gl = g;
    parts.gl = 1;
    update();
  });

  await Promise.race([
    Promise.all([fonts, glDone, images, wait(2600)]),
    wait(30000),
  ]);
  if (isDestroyed()) return gl;

  parts.fonts = parts.gl = parts.img = 1;
  update();

  await new Promise((r) =>
    requestAnimationFrame(() => requestAnimationFrame(r)),
  );
  await wait(350);
  if (isDestroyed()) return gl;

  if (intro) {
    intro.classList.add("is-ready");
    const svg = intro.querySelector("svg");
    if (svg) {
      const L = getIntroLetters(svg);
      gsap.set(L.letters, {
        yPercent: -160,
        rotation: "random(-25, 25)",
        opacity: 1,
        transformOrigin: "50% 100%",
      });
      gsap.set(L.accent, { yPercent: -400, opacity: 0 });
      await new Promise<void>((r) => {
        gsap
          .timeline({ onComplete: r })
          .to(L.letters, {
            yPercent: 0,
            rotation: 0,
            duration: 0.9,
            stagger: 0.07,
            ease: "bounce.out",
          })
          .to(
            L.accent,
            { yPercent: 0, opacity: 1, duration: 0.7, ease: "back.out(3)" },
            "-=0.25",
          );
      });
    }
    if (isDestroyed()) return gl;
    intro.classList.add("is-done");
    await wait(800);
  }
  return gl;
}

function revealIntro(state: TopasState): Promise<void> {
  const { gsap } = window;
  const intro = document.querySelector<HTMLElement>("[data-intro]");
  const hero = document.querySelector<HTMLElement>(".s-hero");
  const heroLogo = hero?.querySelector<SVGSVGElement>("[data-hero-logo]");
  const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

  if (intro) {
    tl.to(
      ".intro__logo",
      { scale: 1.6, opacity: 0, duration: 0.7, ease: "power3.in" },
      0,
    )
      .set(intro, { backgroundColor: "transparent" }, 0.25)
      .to(".intro__done, .intro__word", { opacity: 0, duration: 0.3 }, 0)
      .to(
        ".intro__panels span",
        { yPercent: -101, duration: 1.1, stagger: 0.07, ease: "expo.inOut" },
        0.25,
      )
      .set(intro, { display: "none" });
  }
  if (heroLogo) {
    const H = getIntroLetters(heroLogo);
    tl.from(
      H.letters,
      {
        yPercent: 120,
        rotation: (k: number) => (k % 2 ? 12 : -12),
        duration: 1.3,
        stagger: 0.06,
        ease: "back.out(1.6)",
      },
      0.55,
    ).from(
      H.accent,
      { yPercent: -300, opacity: 0, duration: 0.9, ease: "bounce.out" },
      0.95,
    );
  }
  tl.to(state.hero, { enter: 1, duration: 1.8, ease: "power2.out" }, 0.7)
    .from(
      ".s-hero__kicker > *",
      { y: -30, opacity: 0, stagger: 0.08, duration: 0.9 },
      0.9,
    )
    .from(
      ".s-hero__foot > *",
      { y: 40, opacity: 0, stagger: 0.12, duration: 1 },
      1,
    )
    .from(
      ".s-hero__stamp",
      { scale: 0, rotation: -180, duration: 1.2, ease: "back.out(1.7)" },
      1.1,
    )
    .from(
      ".topbar > *",
      { y: -60, opacity: 0, stagger: 0.08, duration: 0.9 },
      1.1,
    )
    .from(".s-hero__scroll", { opacity: 0, y: 20, duration: 0.8 }, 1.4);
  return new Promise((r) => tl.call(r, null, 1.4));
}

function initSections(
  state: TopasState,
  signal: AbortSignal,
  cleanups: Array<() => void>,
): void {
  const { gsap, ScrollTrigger, SplitText } = window;
  const $ = (s: string, c: ParentNode = document) => c.querySelector<HTMLElement>(s);
  const $$ = (s: string, c: ParentNode = document) => [
    ...c.querySelectorAll<HTMLElement>(s),
  ];

  $$("[data-split-chars]").forEach((el) => {
    const split = SplitText.create(el, {
      type: "lines,chars",
      mask: "lines",
      linesClass: "split-line",
      charsClass: "split-char",
      autoSplit: true,
      onSplit: (self: any) =>
        gsap.from(self.chars, {
          yPercent: 115,
          rotation: "random(-14, 14)",
          duration: 1.1,
          ease: "back.out(1.4)",
          stagger: { each: 0.025, from: "start" },
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
          onComplete: () => {
            (self.masks || []).forEach(
              (m: HTMLElement) => (m.style.overflow = "visible"),
            );
            self.lines.forEach(
              (l: HTMLElement) => (l.style.overflow = "visible"),
            );
          },
        }),
    });
    cleanups.push(() => split?.revert?.());
  });

  $$("[data-split-lines]").forEach((el) => {
    const split = SplitText.create(el, {
      type: "lines",
      mask: "lines",
      linesClass: "split-line",
      autoSplit: true,
      onSplit: (self: any) =>
        gsap.from(self.lines, {
          yPercent: 105,
          duration: 1.1,
          stagger: 0.1,
          ease: "expo.out",
          delay: 1.1,
        }),
    });
    cleanups.push(() => split?.revert?.());
  });

  $$("[data-jelly]").forEach((el) => {
    el.addEventListener(
      "pointermove",
      (e) => {
        const target = e.target as HTMLElement | null;
        const ch = target?.closest(".split-char");
        if (!ch || gsap.isTweening(ch)) return;
        gsap.fromTo(
          ch,
          { y: 0, scaleY: 1 },
          {
            y: "-0.22em",
            scaleY: 1.12,
            duration: 0.22,
            yoyo: true,
            repeat: 1,
            ease: "power2.out",
            transformOrigin: "50% 100%",
            color: "#FEB914",
            clearProps: "color",
          },
        );
      },
      { signal },
    );
  });

  $$("[data-draw-reveal]").forEach((svg) => {
    const brush = svg.querySelector<SVGPathElement>("[data-brush]");
    if (!brush) return;
    const len = brush.getTotalLength();
    brush.style.strokeDasharray = `${len} ${len}`;
    brush.style.strokeDashoffset = String(len);
    gsap.to(brush, {
      strokeDashoffset: 0,
      duration: 1.9,
      ease: "power1.inOut",
      scrollTrigger: { trigger: svg, start: "top 80%", once: true },
    });
  });

  $$("[data-parallax]").forEach((el) => {
    const amt = parseFloat(el.dataset.parallax || "10") || 10;
    gsap.fromTo(
      el,
      { yPercent: -amt },
      {
        yPercent: amt,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      },
    );
  });

  $$("[data-sign]").forEach((el) => {
    if (el.parentElement?.classList.contains("wipe__in")) return;
    const wipe = document.createElement("span");
    wipe.className = "wipe";
    const inner = document.createElement("span");
    inner.className = "wipe__in";
    el.replaceWith(wipe);
    wipe.appendChild(inner);
    inner.appendChild(el);
    cleanups.push(() => {
      if (wipe.parentNode && inner.contains(el)) {
        wipe.replaceWith(el);
      }
    });
    gsap
      .timeline({
        scrollTrigger: { trigger: wipe, start: "top 85%", once: true },
      })
      .fromTo(
        wipe,
        { xPercent: -100 },
        { xPercent: 0, duration: 1.6, ease: "power2.inOut" },
        0,
      )
      .fromTo(
        inner,
        { xPercent: 100 },
        { xPercent: 0, duration: 1.6, ease: "power2.inOut" },
        0,
      );
  });

  const hero = $(".s-hero");
  if (hero) {
    ScrollTrigger.create({
      trigger: hero,
      start: "top top",
      end: "bottom top",
      scrub: true,
      onUpdate: (s: any) => (state.hero.p = s.progress),
    });
    gsap.to(".s-hero__title", {
      yPercent: 30,
      scale: 0.86,
      ease: "none",
      scrollTrigger: {
        trigger: hero,
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });
    gsap.to(".s-hero__motif", {
      rotate: 6,
      scale: 1.2,
      ease: "none",
      scrollTrigger: {
        trigger: hero,
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });
    gsap.to(".s-hero__kicker, .s-hero__foot, .s-hero__scroll", {
      opacity: 0,
      y: -40,
      ease: "none",
      scrollTrigger: {
        trigger: hero,
        start: "top top",
        end: "45% top",
        scrub: true,
      },
    });
    window.addEventListener(
      "pointermove",
      (e) => {
        state.hero.mx = (e.clientX / window.innerWidth) * 2 - 1;
        state.hero.my = (e.clientY / window.innerHeight) * 2 - 1;
      },
      { signal },
    );
    window.addEventListener(
      "deviceorientation",
      (e) => {
        if (e.gamma == null || e.beta == null) return;
        state.hero.mx = gsap.utils.clamp(-1, 1, e.gamma / 30);
        state.hero.my = gsap.utils.clamp(-1, 1, (e.beta - 45) / 30);
      },
      { signal },
    );
  }

  const badge = $(".topbar__logo");
  if (badge) {
    const rot = gsap.quickTo(badge, "rotation", {
      duration: 0.6,
      ease: "power3",
    });
    ScrollTrigger.create({
      onUpdate: (s: any) =>
        rot(gsap.utils.clamp(-20, 20, s.getVelocity() / 120)),
    });
  }

  const loops: any[] = [];
  const loop = (row: HTMLElement, dir: number, speed: number) => {
    const track = row.firstElementChild as HTMLElement | null;
    if (!track) return;
    const kids = [...track.children] as HTMLElement[];
    const half = kids.length / 2;
    const w = half >= 1 ? kids[half].offsetLeft - kids[0].offsetLeft : 0;
    if (!w) return;
    gsap.set(track, { x: dir > 0 ? 0 : -w });
    const tw = gsap.to(track, {
      x: dir > 0 ? -w : 0,
      duration: w / speed,
      ease: "none",
      repeat: -1,
    });
    loops.push(tw);
  };
  $$("[data-marquee]").forEach((m) =>
    loop(m, Number(m.dataset.marquee), 90),
  );
  if (loops.length) {
    let boost = 1;
    ScrollTrigger.create({
      onUpdate: (s: any) => {
        boost = 1 + Math.min(5, Math.abs(s.getVelocity()) / 300);
      },
    });
    const marqueeTick = () => {
      boost += (1 - boost) * 0.05;
      loops.forEach((l) => l.timeScale(boost));
    };
    gsap.ticker.add(marqueeTick);
    cleanups.push(() => gsap.ticker.remove(marqueeTick));
  }
  gsap.from(".marquee--a", {
    rotate: -8,
    ease: "none",
    scrollTrigger: {
      trigger: ".s-marquee",
      start: "top bottom",
      end: "bottom top",
      scrub: true,
    },
  });

  const words = $("[data-words]");
  if (words) {
    const split = SplitText.create(words, {
      type: "words",
      wordsClass: "split-word",
    });
    cleanups.push(() => split?.revert?.());
    gsap.fromTo(
      split.words,
      { opacity: 0.12 },
      {
        opacity: 1,
        stagger: 0.08,
        ease: "none",
        scrollTrigger: {
          trigger: words,
          start: "top 78%",
          end: "bottom 50%",
          scrub: true,
        },
      },
    );
  }
  gsap.from("[data-stamp]", {
    scale: 0.82,
    rotate: -4,
    ease: "none",
    scrollTrigger: {
      trigger: ".s-def",
      start: "top bottom",
      end: "center center",
      scrub: true,
    },
  });

  const buildPin = $("[data-build-pin]");
  if (buildPin) {
    const steps = $$(".s-build__step");
    const bar = $("[data-build-bar]");
    const result = $("[data-build-result]");
    const twist = $("[data-build-twist]");
    const marks = [0.02, 0.14, 0.36, 0.46, 0.57, 0.66];
    const show = (el: HTMLElement | null, on: boolean) =>
      el &&
      gsap.to(el, {
        autoAlpha: on ? 1 : 0,
        y: on ? 0 : 24,
        duration: 0.5,
        overwrite: true,
      });
    let rOn = false;
    let tOn = false;
    let stepsHidden = false;
    const stepsEl = $(".s-build__steps");
    const intro = $(".s-build__intro");
    const small = window.matchMedia("(max-width: 760px)");
    let introOff = false;
    ScrollTrigger.create({
      trigger: buildPin,
      start: "top top",
      end: () => "+=" + window.innerHeight * 4,
      pin: true,
      anticipatePin: 1,
      scrub: true,
      onUpdate: (s: any) => {
        const p = s.progress;
        state.build.p = p;
        if (bar) bar.style.transform = `scaleX(${p})`;
        steps.forEach((li, i) => {
          li.classList.toggle("is-active", p >= marks[i] && p < marks[i + 1]);
          li.classList.toggle("is-done", p >= marks[i + 1]);
        });
        const r = p > 0.7 && p < 0.82;
        const t = p > 0.88;
        if (r !== rOn) show(result, (rOn = r));
        if (t !== tOn) show(twist, (tOn = t));
        const off = small.matches && p > 0.015;
        if (off !== introOff && intro) {
          gsap.to(intro, {
            autoAlpha: (introOff = off) ? 0 : 1,
            duration: 0.45,
            overwrite: true,
          });
        }
        const hide = p > 0.8;
        if (hide !== stepsHidden && stepsEl) {
          gsap.to(stepsEl, {
            autoAlpha: (stepsHidden = hide) ? 0 : 1,
            duration: 0.3,
            overwrite: true,
          });
        }
      },
    });
  }

  const gPin = $("[data-gallery-pin]");
  const track = $("[data-gallery-track]");
  if (gPin && track) {
    const dist = () => track.scrollWidth - window.innerWidth;
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: gPin,
        start: "top top",
        end: () => "+=" + dist(),
        pin: true,
        anticipatePin: 1,
        scrub: true,
        invalidateOnRefresh: true,
      },
    });
    tl.to(track, { x: () => -dist(), ease: "none" }, 0).to(
      "[data-gallery-giant]",
      { xPercent: -45, ease: "none" },
      0,
    );
    $$("[data-card]", track).forEach((card) => {
      const img = $("[data-card-img]", card);
      gsap.fromTo(
        card,
        { rotate: 6, scale: 0.86 },
        {
          rotate: 0,
          scale: 1,
          ease: "none",
          scrollTrigger: {
            trigger: card,
            containerAnimation: tl,
            start: "left right",
            end: "center center",
            scrub: true,
          },
        },
      );
      if (img) {
        gsap.fromTo(
          img,
          { xPercent: -6 },
          {
            xPercent: 6,
            ease: "none",
            scrollTrigger: {
              trigger: card,
              containerAnimation: tl,
              start: "left right",
              end: "right left",
              scrub: true,
            },
          },
        );
      }
      const title = $(".card__title", card);
      if (title) {
        gsap.from(title, {
          yPercent: 60,
          opacity: 0,
          rotate: -6,
          ease: "back.out(2)",
          duration: 0.9,
          scrollTrigger: {
            trigger: card,
            containerAnimation: tl,
            start: "left 70%",
            toggleActions: "play none none reverse",
          },
        });
      }
    });
  }

  const menuSection = $(".s-names");
  if (menuSection) {
    gsap.from(".s-names__cta", {
      y: 20,
      opacity: 0.25,
      duration: 0.7,
      ease: "power3.out",
      clearProps: "transform,opacity",
      scrollTrigger: { trigger: ".s-names__cta", start: "top 92%", once: true },
    });

    $$(".menu-panel[id]", menuSection).forEach((panel) => {
      gsap.from(panel, {
        y: 16,
        opacity: 0.35,
        duration: 0.55,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: panel, start: "top 94%", once: true },
      });
    });
  }

  const duo = $("[data-duo]");
  if (duo) {
    const illu = $("[data-duo-illu]", duo);
    const illuImg = $("[data-duo-in]", illu || undefined);
    const line = $("[data-duo-line]", duo);
    const frame = $(".duo__frame", duo);
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: duo,
        start: "center center",
        end: () => "+=" + window.innerHeight * 1.2,
        pin: true,
        anticipatePin: 1,
        scrub: true,
        invalidateOnRefresh: true,
      },
    });
    tl.set(line, { opacity: 1 })
      .fromTo(illu, { xPercent: 0 }, { xPercent: 100, ease: "none" }, 0)
      .fromTo(illuImg, { xPercent: 0 }, { xPercent: -100, ease: "none" }, 0)
      .fromTo(
        line,
        { x: 0 },
        { x: () => frame?.offsetWidth || 0, ease: "none" },
        0,
      )
      .to(line, { opacity: 0, duration: 0.05 });
  }
  gsap.from(".s-amigos__how > span", {
    y: 40,
    opacity: 0,
    stagger: 0.12,
    duration: 0.8,
    ease: "back.out(2)",
    scrollTrigger: { trigger: ".s-amigos__how", start: "top 90%", once: true },
  });

  const hours = $(".s-hours");
  if (hours) {
    ScrollTrigger.create({
      trigger: hours,
      start: "top 85%",
      end: "center center",
      scrub: true,
      onUpdate: (s: any) => (state.drinks.p = s.progress),
    });
    gsap.from("[data-hours-row]", {
      xPercent: -30,
      opacity: 0,
      stagger: 0.12,
      duration: 1,
      ease: "expo.out",
      scrollTrigger: { trigger: ".hours", start: "top 85%", once: true },
    });
    gsap.fromTo(
      ".s-hours__disc",
      { scale: 0.5, rotate: -30 },
      {
        scale: 1,
        rotate: 0,
        ease: "none",
        scrollTrigger: {
          trigger: hours,
          start: "top bottom",
          end: "center center",
          scrub: true,
        },
      },
    );
  }

  gsap.from(".s-visit__pictos li, .s-visit__actions > *", {
    y: 30,
    opacity: 0,
    stagger: 0.06,
    duration: 0.7,
    ease: "back.out(2)",
    scrollTrigger: {
      trigger: ".s-visit__actions",
      start: "top 90%",
      once: true,
    },
  });
  gsap.fromTo(
    ".s-visit__illu",
    { rotate: -25, scale: 0.6 },
    {
      rotate: 8,
      scale: 1,
      ease: "none",
      scrollTrigger: {
        trigger: ".s-visit",
        start: "top bottom",
        end: "bottom top",
        scrub: true,
      },
    },
  );
  gsap.fromTo(
    "[data-visit-marquee]",
    { xPercent: 0 },
    {
      xPercent: -33.333,
      ease: "none",
      scrollTrigger: {
        trigger: ".s-visit",
        start: "top bottom",
        end: "bottom top",
        scrub: true,
      },
    },
  );

  const map = $("[data-map]");
  if (map && window.matchMedia("(pointer: fine)").matches && map.parentElement) {
    const wrap = map.parentElement;
    const rx = gsap.quickTo(map, "rotationX", { duration: 0.6, ease: "power3" });
    const ry = gsap.quickTo(map, "rotationY", { duration: 0.6, ease: "power3" });
    wrap.addEventListener(
      "pointermove",
      (e) => {
        const r = wrap.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 9);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 7);
      },
      { signal },
    );
    wrap.addEventListener(
      "pointerleave",
      () => {
        rx(0);
        ry(0);
      },
      { signal },
    );
  }

  const big = $("[data-end-big] span");
  if (big) {
    const split = SplitText.create(big, {
      type: "chars",
      charsClass: "split-char",
    });
    cleanups.push(() => split?.revert?.());
    gsap.from(split.chars, {
      yPercent: 120,
      rotation: "random(-30, 30)",
      stagger: 0.04,
      duration: 1.2,
      ease: "elastic.out(1, 0.5)",
      scrollTrigger: {
        trigger: ".s-end",
        start: "top 55%",
        toggleActions: "play none none reverse",
      },
    });
    big.parentElement?.parentElement?.addEventListener(
      "pointermove",
      (e) => {
        const c = split.chars.find((ch: HTMLElement) => {
          const r = ch.getBoundingClientRect();
          return (
            e.clientX >= r.left &&
            e.clientX <= r.right &&
            e.clientY >= r.top &&
            e.clientY <= r.bottom
          );
        });
        if (c && !gsap.isTweening(c)) {
          gsap.fromTo(
            c,
            { y: 0 },
            { y: -40, duration: 0.25, yoyo: true, repeat: 1, ease: "power2.out" },
          );
        }
      },
      { signal },
    );
  }

  const end = $(".s-end");
  const meta = $(".s-end__meta");
  if (end && meta) {
    const setMeta = () =>
      end.style.setProperty("--meta-h", `${meta.offsetHeight + 24}px`);
    setMeta();
    ScrollTrigger.addEventListener("refreshInit", setMeta);
    cleanups.push(() =>
      ScrollTrigger.removeEventListener("refreshInit", setMeta),
    );
  }

  ScrollTrigger.create({
    trigger: ".s-end",
    start: "top 60%",
    end: "bottom top",
    onToggle: (s: any) => (state.rain.active = s.isActive),
    onLeaveBack: () => state.rain.reset?.(),
  });
}

function initMap({
  gsap,
  ScrollTrigger,
  reduced,
  cleanups,
}: {
  gsap?: any;
  ScrollTrigger?: any;
  reduced?: boolean;
  cleanups: Array<() => void>;
}): void {
  const T = 3.4;
  const fig = document.querySelector<HTMLElement>("[data-vmap]");
  const canvas = fig?.querySelector<HTMLCanvasElement>("[data-vmap-canvas]");
  const json = document.getElementById("vmap-data");
  if (!fig || !canvas || !json) return;
  const data = JSON.parse(json.textContent || "{}");
  if (!data.roads || !data.buildings || !data.water) return;

  const maxD = Math.max(
    ...data.roads.map((r: any) => r.d),
    ...data.buildings.map((b: any) => b.d),
    1,
  );
  const items: any[] = [];
  const add = (it: any, kind: string) => {
    const p = it.p;
    const seg = [0];
    for (let i = 2; i < p.length; i += 2) {
      seg.push(
        seg[seg.length - 1] + Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]),
      );
    }
    const len = seg[seg.length - 1];
    let start: number;
    let dur: number;
    if (kind === "water") {
      start = 0.2;
      dur = 2.2;
    } else if (kind === "road") {
      start = (it.d / maxD) * T * 0.55;
      dur = 0.35 + Math.min(1.1, len / 1300);
    } else {
      start = 0.25 + (it.d / maxD) * T * 0.62;
      dur = 0.45;
    }
    items.push({
      kind,
      p,
      seg,
      len,
      start,
      dur,
      w: it.w || 1.6,
      faint: !!it.dash,
      done: 0,
      filled: false,
    });
  };
  data.water.forEach((w: any) => add(w, "water"));
  data.roads.forEach((r: any) => add(r, "road"));
  data.buildings.forEach((b: any) => add(b, "building"));

  const pointAt = (it: any, L: number) => {
    const { p, seg } = it;
    let i = 1;
    while (i < seg.length - 1 && seg[i] < L) i++;
    const k = (L - seg[i - 1]) / (seg[i] - seg[i - 1] || 1);
    const a = (i - 1) * 2;
    return [p[a] + (p[a + 2] - p[a]) * k, p[a + 1] + (p[a + 3] - p[a + 1]) * k, i];
  };

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const style = (it: any) => {
    if (it.kind === "water") {
      ctx.strokeStyle = "rgba(44, 159, 162, .9)";
      ctx.lineWidth = it.w;
    } else if (it.kind === "road") {
      ctx.strokeStyle = it.faint
        ? "rgba(124, 24, 32, .35)"
        : it.w >= 6
          ? "#B21236"
          : "rgba(124, 24, 32, .82)";
      ctx.lineWidth = it.w;
    } else {
      ctx.strokeStyle = "rgba(124, 24, 32, .7)";
      ctx.lineWidth = 2;
    }
  };

  const stroke = (it: any, from: number, to: number) => {
    if (to <= from) return;
    const [x0, y0, i0] = pointAt(it, from);
    const [x1, y1, i1] = pointAt(it, to);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    for (let i = i0; i < i1; i++) ctx.lineTo(it.p[i * 2], it.p[i * 2 + 1]);
    ctx.lineTo(x1, y1);
    style(it);
    ctx.stroke();
  };

  const fill = (it: any) => {
    ctx.beginPath();
    ctx.moveTo(it.p[0], it.p[1]);
    for (let i = 2; i < it.p.length; i += 2) ctx.lineTo(it.p[i], it.p[i + 1]);
    ctx.closePath();
    ctx.fillStyle = "rgba(254, 185, 20, .28)";
    ctx.fill();
  };

  const pois = [...fig.querySelectorAll<HTMLElement>(".vmap__poi")].map(
    (el) => ({ el, d: Number(el.dataset.d), on: false }),
  );
  const poiMaxD = Math.max(...pois.map((p) => p.d), 1);
  let t = 0;
  let running = false;

  const setup = () => {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    const s = canvas.width / data.w;
    ctx.setTransform(s, 0, 0, s, 0, 0);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  };

  const advance = (tt: number) => {
    for (const it of items) {
      if (tt <= it.start || it.done >= it.len) continue;
      const f = Math.min(1, (tt - it.start) / it.dur);
      const to = it.len * (1 - (1 - f) ** 2);
      stroke(it, it.done, to);
      it.done = to;
      if (f >= 1 && it.kind === "building" && !it.filled) {
        fill(it);
        it.filled = true;
      }
    }
    for (const p of pois) {
      if (!p.on && tt > 0.4 + (p.d / poiMaxD) * T * 0.75) {
        p.on = true;
        p.el.classList.add("is-on");
      }
    }
  };

  const redraw = () => {
    setup();
    items.forEach((it) => {
      it.done = 0;
      it.filled = false;
    });
    advance(t);
  };

  setup();
  const ro = new ResizeObserver(() => redraw());
  ro.observe(canvas);
  cleanups.push(() => ro.disconnect());

  const tick = () => {
    t += gsap.ticker.deltaRatio(60) / 60;
    advance(t);
    if (t > T + 1) {
      gsap.ticker.remove(tick);
      running = false;
    }
  };
  cleanups.push(() => {
    if (running && gsap) {
      gsap.ticker.remove(tick);
      running = false;
    }
  });

  const play = () => {
    if (running || t > 0) return;
    fig.classList.add("is-drawing");
    running = true;
    gsap.ticker.add(tick);
  };

  if (reduced || !ScrollTrigger) {
    fig.classList.add("is-drawing");
    t = T + 1;
    advance(t);
    pois.forEach((p) => p.el.classList.add("is-on"));
    return;
  }

  ScrollTrigger.create({
    trigger: fig,
    start: "top 72%",
    once: true,
    onEnter: play,
  });
}

export function mountPublicExperience(): () => void {
  let destroyed = false;
  const ac = new AbortController();
  const cleanups: Array<() => void> = [];
  let glInstance: any = null;

  const root = document.documentElement;
  root.classList.remove("no-js");
  root.classList.add("js");

  const data: TopasData = JSON.parse(
    document.getElementById("emg-topas-data")?.textContent || "{}",
  );
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const state: TopasState = (window.__topas = {
    reduced,
    hero: { p: 0, mx: 0, my: 0, enter: 0 },
    build: { p: 0 },
    drinks: { p: 0 },
    rain: { active: false, reset: null },
  });

  const loadGL = () => {
    if (data.no3d || !hasWebGL2() || destroyed) return Promise.resolve(null);
    const dynamicImport = new Function('return import("emg-topas/gl/stage")') as () => Promise<{
      createStage: (s: TopasState, d: TopasData) => Promise<any>;
    }>;
    const attempt = () => dynamicImport().then((m) => m.createStage(state, data));
    return attempt()
      .catch(() =>
        destroyed ? null : new Promise((r) => setTimeout(r, 1200)).then(attempt),
      )
      .catch((e) => {
        console.error("[Tòpas] 3D indisponible :", e);
        return null;
      });
  };

  const showGL = (gl: any, late = false) => {
    if (destroyed) {
      gl?.destroy?.();
      cleanupGlDom();
      return;
    }
    if (!gl || root.classList.contains("has-gl")) return;
    glInstance = gl;
    root.classList.add("has-gl");
    if (window.gsap && !reduced) {
      window.gsap.fromTo(
        "[data-view] canvas",
        { opacity: 0 },
        { opacity: 1, duration: 0.9, ease: "power2.out" },
      );
      if (late) {
        window.gsap.fromTo(
          state.hero,
          { enter: 0 },
          { enter: 1, duration: 1.8, ease: "power2.out" },
        );
      }
    } else {
      state.hero.enter = 1;
    }
  };

  const painted = () =>
    new Promise<void>((r) =>
      requestAnimationFrame(() => requestAnimationFrame(() => r())),
    );

  (async () => {
    await ensureVendorGlobals();
    if (destroyed) return;

    cleanupGlDom();
    initStatus(data, cleanups);
    initCredit(ac.signal);

    const { gsap, ScrollTrigger, SplitText, CustomEase } = window;
    if (reduced || !gsap || !ScrollTrigger) {
      root.classList.add("reduced");
      cleanups.push(() => root.classList.remove("reduced"));
      state.build.p = 0.75;
      state.drinks.p = 1;
      state.hero.enter = 1;
      initMap({ reduced: true, cleanups });
      loadGL().then((g) => showGL(g));
      return;
    }

    gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);
    ScrollTrigger.config({
      ignoreMobileResize: true,
      autoRefreshEvents: "visibilitychange,DOMContentLoaded,load",
    });
    CustomEase.create("topas", "M0,0 C0.2,0.8 0.2,1 1,1");

    const gsapCtx = gsap.context(() => {
      // All ScrollTriggers/tweens created after this inside boot are tracked
    });
    cleanups.push(() => gsapCtx.revert());

    const lenis = setupScroll(ac.signal, cleanups);
    lenis.stop();
    initCursor(ac.signal, cleanups);

    await painted();
    if (destroyed) return;

    const glReady = loadGL();
    let onImg: (f: number) => void = () => {};
    const images = preloadAll((f) => onImg(f));
    const gl = await loadIntro({
      glReady,
      images,
      onImages: (cb) => (onImg = cb),
      isDestroyed: () => destroyed,
    });
    if (destroyed) {
      gl?.destroy?.();
      cleanupGlDom();
      return;
    }
    if (gl) showGL(gl);
    else glReady.then((g) => showGL(g, true));

    gsapCtx.add(() => {
      initSections(state, ac.signal, cleanups);
      initMap({ gsap, ScrollTrigger, cleanups });
    });

    ScrollTrigger.refresh();
    await revealIntro(state);
    if (destroyed) return;
    lenis.start();

    let lastW = window.innerWidth;
    let timer = 0;
    window.addEventListener(
      "resize",
      () => {
        if (window.innerWidth === lastW) return;
        lastW = window.innerWidth;
        window.clearTimeout(timer);
        timer = window.setTimeout(() => ScrollTrigger.refresh(), 250);
      },
      { signal: ac.signal },
    );
    cleanups.push(() => window.clearTimeout(timer));
  })();

  return () => {
    destroyed = true;
    ac.abort();
    while (cleanups.length) {
      const fn = cleanups.pop();
      try {
        fn?.();
      } catch {
        // Ignore cleanup errors on unmount
      }
    }
    if (glInstance) {
      try {
        glInstance.destroy?.();
      } catch {
        // Ignore GL dispose errors
      }
      glInstance = null;
    }
    cleanupGlDom();
  };
}
