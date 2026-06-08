export type Vendor = {
  id: string;
  name: string;
  tagline: string;
  rating: number;
  totalSales: number;
  joinedDate: string;
  status: "active" | "pending" | "suspended";
  brandVoice: string;
};

export type Product = {
  id: string;
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: string;
  vendorId: string;
  rating: number;
  reviewCount: number;
  stock: number;
  images: string[];
  specs: Record<string, string>;
  tags: string[];
  fraudScore?: number;
};

export type Review = {
  id: string;
  productId: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  date: string;
  sentiment: "positive" | "neutral" | "negative";
  flagged?: boolean;
  reason?: string;
};

export type Order = {
  id: string;
  date: string;
  items: { productId: string; qty: number; price: number; vendorId: string }[];
  total: number;
  status: "processing" | "shipped" | "delivered" | "cancelled";
  tracking?: string;
};

export const vendors: Vendor[] = [
  { id: "v1", name: "NorthForge Outfitters", tagline: "Built for the wild", rating: 4.8, totalSales: 12400, joinedDate: "2022-04-12", status: "active", brandVoice: "Rugged, direct, knowledgeable. Speaks to outdoor enthusiasts." },
  { id: "v2", name: "Lumen Audio Lab", tagline: "Sound, perfected", rating: 4.6, totalSales: 8900, joinedDate: "2023-01-09", status: "active", brandVoice: "Refined, technical, audiophile-friendly." },
  { id: "v3", name: "Verdant Home", tagline: "Plants & living things", rating: 4.9, totalSales: 5400, joinedDate: "2023-06-22", status: "active", brandVoice: "Warm, playful, plant-obsessed." },
  { id: "v4", name: "Atlas Workware", tagline: "Tools for serious makers", rating: 4.5, totalSales: 21800, joinedDate: "2021-09-30", status: "active", brandVoice: "No-nonsense, practical, expert." },
  { id: "v5", name: "Pixel & Pulp", tagline: "Stationery for thinkers", rating: 4.7, totalSales: 3200, joinedDate: "2024-02-14", status: "pending", brandVoice: "Witty, design-forward, minimal." },
];

const img = (seed: string, w = 800, h = 800) =>
  `https://images.unsplash.com/photo-${seed}?auto=format&fit=crop&w=${w}&h=${h}&q=80`;

export const products: Product[] = [
  {
    id: "p1",
    title: "Cascadia 32L Waterproof Backpack",
    description: "A bombproof daypack engineered for week-long alpine missions. TPU-coated 420D ripstop nylon shell, fully welded seams, and a roll-top closure rated to IPX7. Internal hydration sleeve, removable hip belt, and a 10-year repair guarantee.",
    price: 89,
    originalPrice: 129,
    category: "Outdoor",
    vendorId: "v1",
    rating: 4.7,
    reviewCount: 412,
    stock: 87,
    images: [img("1622260614153-03223fb72052"), img("1553062407-98eeb64c6a62"), img("1547949003-9792a18a2601")],
    specs: { Capacity: "32 L", Weight: "980 g", Waterproof: "IPX7", Material: "420D TPU ripstop", Warranty: "10 years" },
    tags: ["backpack", "waterproof", "hiking", "durable"],
  },
  {
    id: "p2",
    title: "Halo One Wireless Headphones",
    description: "Reference-grade 40mm beryllium drivers, hybrid ANC, and 60 hours of battery. Engineered with low-latency aptX Adaptive for lossless streaming.",
    price: 299,
    category: "Audio",
    vendorId: "v2",
    rating: 4.6,
    reviewCount: 1287,
    stock: 24,
    images: [img("1505740420928-5e560c06d30e"), img("1583394838336-acd977736f90"), img("1546435770-a3e426bf472b")],
    specs: { Drivers: "40mm beryllium", Battery: "60 hr", ANC: "Hybrid adaptive", Codecs: "aptX Adaptive / LDAC", Weight: "248 g" },
    tags: ["headphones", "wireless", "anc", "audiophile"],
  },
  {
    id: "p3",
    title: "Monstera Albo — Variegated",
    description: "A mature, ethically propagated Monstera Deliciosa Albo Variegata. Ships in a 6\" nursery pot with care guide.",
    price: 145,
    category: "Home",
    vendorId: "v3",
    rating: 4.9,
    reviewCount: 89,
    stock: 6,
    images: [img("1545241047-6083a3684587"), img("1463320726281-696a485928c7"), img("1459411552884-841db9b3cc2a")],
    specs: { Pot: "6 inch", Light: "Bright indirect", Water: "Weekly", Origin: "Tissue cultured" },
    tags: ["plant", "monstera", "rare", "variegated"],
  },
  {
    id: "p4",
    title: "Atlas Pro 18V Brushless Drill",
    description: "A jobsite-grade brushless impact drill. 1,800 in-lbs of torque, 0-2,100 RPM, all-metal chuck.",
    price: 219,
    originalPrice: 259,
    category: "Tools",
    vendorId: "v4",
    rating: 4.5,
    reviewCount: 644,
    stock: 142,
    images: [img("1581147036324-c47a03a81d48"), img("1572981779307-38b8cabb2407"), img("1530124566582-a618bc2615dc")],
    specs: { Torque: "1800 in-lbs", Voltage: "18V", Battery: "5.0 Ah lithium", Chuck: "1/2 in metal", Weight: "1.6 kg" },
    tags: ["drill", "brushless", "professional", "tool"],
  },
  {
    id: "p5",
    title: "Notebook A5 — Lay-flat Linen",
    description: "A 240-page lay-flat notebook with 100gsm Tomoe River paper and a linen-wrapped hardcover.",
    price: 32,
    category: "Stationery",
    vendorId: "v5",
    rating: 4.8,
    reviewCount: 211,
    stock: 320,
    images: [img("1531346878377-a5be20888e57"), img("1517842645767-c639042777db"), img("1455390582262-044cdead277a")],
    specs: { Pages: "240", Paper: "Tomoe River 100gsm", Cover: "Linen hardcover", Size: "A5" },
    tags: ["notebook", "stationery", "writing"],
  },
  {
    id: "p6",
    title: "Trail Runner GTX — All Terrain",
    description: "Lightweight GORE-TEX trail runner with a Vibram Megagrip outsole. Plated rock guard, 6mm drop.",
    price: 168,
    category: "Outdoor",
    vendorId: "v1",
    rating: 4.4,
    reviewCount: 533,
    stock: 52,
    images: [img("1542291026-7eec264c27ff"), img("1539185441755-769473a23570"), img("1606107557195-0e29a4b5b4aa")],
    specs: { Weight: "295 g", Drop: "6 mm", Outsole: "Vibram Megagrip", Waterproof: "GORE-TEX" },
    tags: ["shoes", "running", "trail", "waterproof"],
  },
  {
    id: "p7",
    title: "Studio Monitor M5 (Pair)",
    description: "Active 5\" near-field monitors with woven kevlar woofers and silk dome tweeters. Class-D bi-amp.",
    price: 549,
    category: "Audio",
    vendorId: "v2",
    rating: 4.7,
    reviewCount: 187,
    stock: 18,
    images: [img("1558618666-fcd25c85cd64"), img("1545454675-3531b543be5d"), img("1487215078519-e21cc028cb29")],
    specs: { Woofer: "5 inch kevlar", Tweeter: "1 inch silk", Power: "70 W bi-amp", Inputs: "XLR / TRS / RCA" },
    tags: ["monitors", "studio", "audio"],
  },
  {
    id: "p8",
    title: "Brass Watering Can — 1.5L",
    description: "Hand-spun solid brass with a long swan-neck spout for precise watering of houseplants.",
    price: 78,
    category: "Home",
    vendorId: "v3",
    rating: 4.9,
    reviewCount: 73,
    stock: 41,
    images: [img("1416879595882-3373a0480b5b"), img("1485955900006-10f4d324d411"), img("1490750967868-88aa4486c946")],
    specs: { Capacity: "1.5 L", Material: "Solid brass", Finish: "Hand-polished" },
    tags: ["watering", "plants", "brass", "home"],
  },
];

export const reviews: Review[] = [
  { id: "r1", productId: "p1", author: "Jenna H.", rating: 5, title: "Survived 9 days in Patagonia", body: "Took this through driving rain and river crossings — bone dry inside. Hip belt is comfortable even fully loaded.", date: "2025-04-12", sentiment: "positive" },
  { id: "r2", productId: "p1", author: "Marcus T.", rating: 4, title: "Great pack, hip belt squeaks", body: "Build quality is excellent but I wish the hip belt buckle didn't squeak after a few weeks.", date: "2025-03-02", sentiment: "neutral" },
  { id: "r3", productId: "p1", author: "DealHunter99", rating: 5, title: "BEST BACKPACK EVER!!! BUY NOW LINK", body: "amazing amazing amazing buy from my store cheap.ru/backpack", date: "2025-05-22", sentiment: "positive", flagged: true, reason: "Suspicious external link + repetitive language" },
  { id: "r4", productId: "p2", author: "Adriana K.", rating: 5, title: "Reference-class ANC", body: "ANC easily competes with the Sony XM5 at this price. Soundstage is wider than expected.", date: "2025-05-19", sentiment: "positive" },
  { id: "r5", productId: "p2", author: "Sam P.", rating: 2, title: "Bluetooth drops constantly", body: "Disconnects every few minutes on my Mac. Firmware update did nothing.", date: "2025-05-29", sentiment: "negative" },
  { id: "r6", productId: "p3", author: "Lila V.", rating: 5, title: "Stunning variegation", body: "Arrived healthy and the variegation is half-moon perfect. Worth every dollar.", date: "2025-05-31", sentiment: "positive" },
  { id: "r7", productId: "p4", author: "Diego R.", rating: 5, title: "Replaced my Milwaukee", body: "Same torque, lighter chassis, half the price. Battery life is excellent.", date: "2025-04-29", sentiment: "positive" },
];

export const orders: Order[] = [
  {
    id: "ord_1042",
    date: "2025-05-28",
    items: [
      { productId: "p1", qty: 1, price: 89, vendorId: "v1" },
      { productId: "p8", qty: 1, price: 78, vendorId: "v3" },
    ],
    total: 167,
    status: "shipped",
    tracking: "1Z9X8Y7W6V5U4T3S",
  },
  {
    id: "ord_1031",
    date: "2025-05-14",
    items: [{ productId: "p2", qty: 1, price: 299, vendorId: "v2" }],
    total: 299,
    status: "delivered",
  },
  {
    id: "ord_1019",
    date: "2025-04-26",
    items: [{ productId: "p5", qty: 2, price: 32, vendorId: "v5" }],
    total: 64,
    status: "delivered",
  },
];

export const categories = [
  { slug: "outdoor", label: "Outdoor", count: 142 },
  { slug: "audio", label: "Audio", count: 87 },
  { slug: "home", label: "Home & Garden", count: 213 },
  { slug: "tools", label: "Tools", count: 96 },
  { slug: "stationery", label: "Stationery", count: 64 },
];

export function getProduct(id: string) {
  return products.find((p) => p.id === id);
}
export function getVendor(id: string) {
  return vendors.find((v) => v.id === id);
}
export function getReviewsFor(productId: string) {
  return reviews.filter((r) => r.productId === productId);
}

// Lightweight in-memory search used by both the catalog and the buyer agent.
export function searchProducts(opts: {
  query?: string;
  category?: string;
  maxPrice?: number;
  minRating?: number;
  tags?: string[];
}) {
  const q = (opts.query ?? "").toLowerCase().trim();
  return products.filter((p) => {
    if (opts.category && p.category.toLowerCase() !== opts.category.toLowerCase()) return false;
    if (opts.maxPrice != null && p.price > opts.maxPrice) return false;
    if (opts.minRating != null && p.rating < opts.minRating) return false;
    if (opts.tags?.length && !opts.tags.some((t) => p.tags.includes(t.toLowerCase()))) return false;
    if (!q) return true;
    const haystack = [p.title, p.description, p.category, ...p.tags].join(" ").toLowerCase();
    return q.split(/\s+/).every((tok) => haystack.includes(tok));
  });
}