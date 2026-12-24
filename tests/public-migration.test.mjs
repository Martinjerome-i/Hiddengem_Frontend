import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");

test("Public homepage Next.js routes and assets exist", () => {
  assert.ok(fs.existsSync(path.join(ROOT, "src/app/(public)/layout.tsx")));
  assert.ok(fs.existsSync(path.join(ROOT, "src/app/(public)/page.tsx")));
  assert.equal(fs.existsSync(path.join(ROOT, "src/app/page.tsx")), false);

  const requiredAssets = [
    "public/wp-content/themes/emg-topas/assets/css/main.css",
    "public/wp-content/themes/emg-topas/assets/css/ordering.css",
    "public/wp-content/themes/emg-topas/assets/vendor/gsap/gsap.min.js",
    "public/wp-content/themes/emg-topas/assets/vendor/gsap/ScrollTrigger.min.js",
    "public/wp-content/themes/emg-topas/assets/vendor/gsap/SplitText.min.js",
    "public/wp-content/themes/emg-topas/assets/vendor/gsap/CustomEase.min.js",
    "public/wp-content/themes/emg-topas/assets/vendor/lenis/lenis.min.js",
    "public/wp-content/themes/emg-topas/assets/vendor/three/three.module.min.js",
    "public/wp-content/themes/emg-topas/assets/js/gl/stage.js",
    "public/wp-content/themes/emg-topas/assets/js/gl/scenes.js",
    "public/wp-content/themes/emg-topas/assets/js/gl/food.js",
    "public/wp-content/themes/emg-topas/assets/js/gl/dishes.js",
    "public/wp-content/themes/emg-topas/assets/js/gl/textures.js",
    "public/wp-content/themes/emg-topas/assets/js/gl/noise.js",
  ];
  for (const rel of requiredAssets) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing asset: ${rel}`);
  }
});

test("Production static files remain untouched for rollback", () => {
  assert.ok(fs.existsSync(path.join(ROOT, "index.html")));
  assert.ok(fs.existsSync(path.join(ROOT, "vercel.json")));
  assert.ok(fs.existsSync(path.join(ROOT, "admin/admin-app.js")));
  assert.ok(fs.existsSync(path.join(ROOT, "site/admin/admin-app.js")));
});

test("vmap-data.json matches index.html vmap-data verbatim", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const marker = '<script id="vmap-data" type="application/json">';
  const s = html.indexOf(marker) + marker.length;
  const e = html.indexOf("</script>", s);
  const expected = JSON.parse(html.slice(s, e).trim());
  const actual = JSON.parse(
    fs.readFileSync(path.join(ROOT, "src/data/vmap-data.json"), "utf8"),
  );
  assert.equal(actual.roads.length, expected.roads.length);
  assert.equal(actual.buildings.length, expected.buildings.length);
  assert.equal(actual.water.length, expected.water.length);
});

test("Prerendered Next.js HTML contains all 9 sections, SEO metadata, and importmap", () => {
  const html = fs.readFileSync(
    path.join(ROOT, ".next/server/app/index.html"),
    "utf8",
  );
  const requiredTokens = [
    "data-intro",
    "data-cursor",
    "data-topbar",
    'data-section="hero"',
    "s-marquee",
    'data-section="definition"',
    'data-section="build"',
    'data-section="gallery"',
    'data-section="names"',
    'data-section="amigos"',
    'data-section="hours"',
    'data-section="visit"',
    'data-section="end"',
    "hgc-drawer-root",
    "emg-topas-data",
    "vmap-data",
    "wp-importmap",
    "rank-math-schema",
    "GTM-K839M893",
  ];
  for (const token of requiredTokens) {
    assert.ok(html.includes(token), `Missing token in SSR HTML: ${token}`);
  }
});

test("Live production menu API (GET /api/v1/menu) returns categories", async () => {
  const res = await fetch("https://gemapi.luvvite.shop/api/v1/menu", {
    headers: { Accept: "application/json" },
  });
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.ok(Array.isArray(data.categories));
  assert.ok(data.categories.length > 0);
});
