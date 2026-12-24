export interface PanelLayoutMeta {
  col: "left" | "centre" | "right";
  theme: "light" | "dark";
  layout: "plain" | "split" | "hero" | "feature";
  img?: string;
  alt?: string;
  w?: number;
  h?: number;
}

export const PANEL_LAYOUT: Record<string, PanelLayoutMeta> = {
  snacks: {
    col: "left",
    theme: "light",
    layout: "split",
    img: "/wp-content/themes/emg-topas/assets/img/menu/menu-snacks.png",
    alt: "Golden crispy French fries and nuggets served in a kraft cup",
    w: 320,
    h: 520,
  },
  pasta: { col: "left", theme: "dark", layout: "plain" },
  buns: {
    col: "left",
    theme: "light",
    layout: "split",
    img: "/wp-content/themes/emg-topas/assets/img/menu/menu-buns.png",
    alt: "Soft golden toasted butter buns and jam-filled bakery buns",
    w: 520,
    h: 430,
  },
  sandwich: {
    col: "left",
    theme: "dark",
    layout: "hero",
    img: "/wp-content/themes/emg-topas/assets/img/menu/menu-sandwich.png",
    alt: "Golden grilled club and cheese sandwiches cut into halves",
    w: 520,
    h: 389,
  },
  milkshakes: {
    col: "centre",
    theme: "dark",
    layout: "feature",
    img: "/wp-content/themes/emg-topas/assets/img/menu/menu-milkshake.png",
    alt: "Thick chocolate and strawberry layered milkshake in a cafe glass",
    w: 194,
    h: 520,
  },
  momos: {
    col: "centre",
    theme: "light",
    layout: "split",
    img: "/wp-content/themes/emg-topas/assets/img/menu/menu-momos.png",
    alt: "Steaming bamboo basket of momos with red chili dip",
    w: 520,
    h: 518,
  },
  soda: {
    col: "centre",
    theme: "dark",
    layout: "split",
    img: "/wp-content/themes/emg-topas/assets/img/menu/menu-soda.png",
    alt: "Chilled mint mojito and spiced masala soda glasses with lime",
    w: 520,
    h: 494,
  },
  "loaded-fries": {
    col: "right",
    theme: "light",
    layout: "hero",
    img: "/wp-content/themes/emg-topas/assets/img/menu/menu-loaded-fries.png",
    alt: "Crispy golden loaded fries topped with melted cheese and jalapenos",
    w: 520,
    h: 339,
  },
  brownie: {
    col: "right",
    theme: "dark",
    layout: "split",
    img: "/wp-content/themes/emg-topas/assets/img/menu/menu-brownie.png",
    alt: "Warm chocolate brownie topped with vanilla ice cream and chocolate drizzle",
    w: 520,
    h: 365,
  },
  "hot-beverages": {
    col: "right",
    theme: "light",
    layout: "hero",
    img: "/wp-content/themes/emg-topas/assets/img/menu/menu-hot-beverages.png",
    alt: "Steaming ceramic mug of hot chocolate and warm golden badam milk",
    w: 520,
    h: 262,
  },
  "bun-pizza": {
    col: "right",
    theme: "dark",
    layout: "split",
    img: "/wp-content/themes/emg-topas/assets/img/menu/menu-bun-pizza.png",
    alt: "Freshly baked cheesy bun pizza topped with corn and bell peppers",
    w: 520,
    h: 432,
  },
};

export interface FallbackCategory {
  id: string;
  num: string;
  slug: string;
  name: string;
  items: Array<{ name: string; price: string }>;
}

export const FALLBACK_CATEGORIES: FallbackCategory[] = [
  {
    id: "cat-01",
    num: "01",
    slug: "snacks",
    name: "Snacks",
    items: [
      { name: "French Fries", price: "₹60" },
      { name: "Peri Peri French Fries", price: "₹70" },
      { name: "Veg Nuggets", price: "₹70" },
      { name: "Chicken Popcorn", price: "₹80" },
    ],
  },
  {
    id: "cat-02",
    num: "02",
    slug: "pasta",
    name: "Pasta",
    items: [
      { name: "Cheese Macaroon", price: "₹100" },
      { name: "Cheese Tomato", price: "₹100" },
      { name: "Extra Cheese", price: "₹20" },
    ],
  },
  {
    id: "cat-03",
    num: "03",
    slug: "buns",
    name: "Buns",
    items: [
      { name: "Butter Bun", price: "₹50" },
      { name: "Jam Bun", price: "₹50" },
      { name: "Paal Kova Bun", price: "₹60" },
      { name: "Nutella Bun", price: "₹60" },
    ],
  },
  {
    id: "cat-04",
    num: "04",
    slug: "sandwich",
    name: "Sandwich",
    items: [
      { name: "Veg Sandwich", price: "₹100" },
      { name: "Cheesy Veg Sandwich", price: "₹120" },
      { name: "Chicken Sandwich", price: "₹150" },
      { name: "Cheesy Chicken Sandwich", price: "₹170" },
      { name: "Chilli Cheese Sandwich", price: "₹100" },
      { name: "Choco Banana Sandwich", price: "₹110" },
    ],
  },
  {
    id: "cat-05",
    num: "05",
    slug: "milkshakes",
    name: "Milkshakes",
    items: [
      { name: "Rosemilk", price: "₹60" },
      { name: "Vanilla", price: "₹70" },
      { name: "Chocolate", price: "₹100" },
      { name: "Oreo", price: "₹90" },
      { name: "Cold Coffee", price: "₹90" },
      { name: "Milo", price: "₹100" },
      { name: "Boost", price: "₹100" },
      { name: "Brownie", price: "₹130" },
      { name: "Strawberry Fruitshake", price: "₹150" },
      { name: "Biscoff Milkshake", price: "₹130" },
    ],
  },
  {
    id: "cat-06",
    num: "06",
    slug: "momos",
    name: "Momos (Steam / Fried)",
    items: [
      { name: "Veg", price: "₹110" },
      { name: "Paneer", price: "₹110" },
      { name: "Chicken", price: "₹110" },
      { name: "Mushroom", price: "₹110" },
    ],
  },
  {
    id: "cat-07",
    num: "07",
    slug: "soda",
    name: "Soda",
    items: [
      { name: "Lemon Soda (Sweet/Salt)", price: "₹50" },
      { name: "Masala Soda", price: "₹60" },
      { name: "Pineapple Mojito", price: "₹60" },
      { name: "Blueberry Mojito", price: "₹70" },
      { name: "Mint Mojito", price: "₹70" },
      { name: "Coca Cola", price: "₹10" },
    ],
  },
  {
    id: "cat-08",
    num: "08",
    slug: "loaded-fries",
    name: "Loaded Fries",
    items: [
      { name: "Veg", price: "₹120" },
      { name: "Chicken", price: "₹150" },
    ],
  },
  {
    id: "cat-09",
    num: "09",
    slug: "brownie",
    name: "Brownie",
    items: [
      { name: "Plain Brownie", price: "₹70" },
      { name: "Brownie with Icecream", price: "₹130" },
      { name: "Sizzling Brownie", price: "₹200" },
    ],
  },
  {
    id: "cat-10",
    num: "10",
    slug: "hot-beverages",
    name: "Hot Beverages",
    items: [
      { name: "Hot Chocolate", price: "₹100" },
      { name: "Hot Badam Milk", price: "₹40" },
    ],
  },
  {
    id: "cat-11",
    num: "11",
    slug: "bun-pizza",
    name: "Bun Pizza",
    items: [
      { name: "Veg", price: "₹100" },
      { name: "Non-Veg (Chicken)", price: "₹120" },
    ],
  },
];
