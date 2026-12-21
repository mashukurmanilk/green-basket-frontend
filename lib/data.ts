/**
 * Landing page content + product data access.
 *
 * Products are fetched from the GreenBasket backend when NEXT_PUBLIC_API_URL
 * is configured; otherwise we fall back to local sample data so the landing
 * page always renders something meaningful.
 */

export type Product = {
  id: string;
  name: string;
  store: string;
  category: string;
  unit: string;
  price: number;
  discountPrice?: number;
  discount?: number;
  image: string;
  inStock: boolean;
  rating: number;
  reviews: number;
  description: string;
};

export const img = (id: string, w = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

/* ------------------------------------------------------------------ */
/* Categories                                                          */
/* ------------------------------------------------------------------ */

export type Category = {
  id?: string;
  name: string;
  image: string;
  count: number;
  blurb: string;
  slug?: string;
};

export const categories: Category[] = [
  {
    name: "Fresh Vegetables",
    image: img("photo-1471193945509-9ad0617afabf"),
    count: 42,
    blurb: "Farm-picked greens & roots",
  },
  {
    name: "Fruits",
    image: img("photo-1610832958506-aa56368176cf"),
    count: 36,
    blurb: "Seasonal & exotic fruits",
  },
  {
    name: "Dairy & Bakery",
    image: img("photo-1550583724-b2692b85b150"),
    count: 28,
    blurb: "Milk, cheese & fresh bread",
  },
  {
    name: "Meat & Fish",
    image: img("photo-1504674900247-0877df9cc836"),
    count: 19,
    blurb: "Halal certified cuts",
  },
  {
    name: "Pantry Staples",
    image: img("photo-1474979266404-7eaacbcd87c5"),
    count: 54,
    blurb: "Oils, grains & spices",
  },
  {
    name: "Beverages",
    image: img("photo-1553530666-ba11a7da3888"),
    count: 23,
    blurb: "Juices, teas & smoothies",
  },
];

/* ------------------------------------------------------------------ */
/* Sample products (fallback data)                                     */
/* ------------------------------------------------------------------ */

export const sampleProducts: Product[] = [
  {
    id: "p-1",
    name: "Vine-Ripened Tomatoes",
    store: "GreenBasket Fresh Mart",
    category: "Fresh Vegetables",
    unit: "1 kg",
    price: 4.5,
    discountPrice: 3.4,
    discount: 24,
    image: img("photo-1592924357228-91a4daadcfea"),
    inStock: true,
    rating: 4.8,
    reviews: 126,
    description:
      "Juicy vine-ripened tomatoes, picked at peak freshness from partner farms and delivered within 24 hours.",
  },
  {
    id: "p-2",
    name: "Organic Bananas",
    store: "Sunrise Produce Co.",
    category: "Fruits",
    unit: "1 bunch",
    price: 2.9,
    image: img("photo-1571771894821-ce9b6c11b08e"),
    inStock: true,
    rating: 4.6,
    reviews: 98,
    description:
      "Naturally ripened organic bananas — a perfect everyday snack for the whole family.",
  },
  {
    id: "p-3",
    name: "Fresh Farm Milk",
    store: "Dairy Daily",
    category: "Dairy & Bakery",
    unit: "1 litre",
    price: 3.2,
    discountPrice: 2.7,
    discount: 16,
    image: img("photo-1550583724-b2692b85b150"),
    inStock: true,
    rating: 4.9,
    reviews: 214,
    description:
      "Pasteurised full-cream milk from grass-fed cows, chilled from farm to door.",
  },
  {
    id: "p-4",
    name: "Artisan Sourdough Bread",
    store: "Corner Bakehouse",
    category: "Dairy & Bakery",
    unit: "500 g",
    price: 5.5,
    image: img("photo-1509440159596-0249088772ff"),
    inStock: true,
    rating: 4.7,
    reviews: 76,
    description:
      "Slow-fermented sourdough with a crisp crust, baked fresh every morning.",
  },
  {
    id: "p-5",
    name: "Sweet Cherries",
    store: "Sunrise Produce Co.",
    category: "Fruits",
    unit: "500 g",
    price: 6.9,
    discountPrice: 5.2,
    discount: 25,
    image: img("photo-1559181567-c3190ca9959b"),
    inStock: true,
    rating: 4.8,
    reviews: 64,
    description:
      "Crisp, sweet cherries — hand sorted and packed in eco-friendly punnets.",
  },
  {
    id: "p-6",
    name: "Golden Olive Oil",
    store: "Pantry Essentials",
    category: "Pantry Staples",
    unit: "750 ml",
    price: 12.0,
    discountPrice: 9.6,
    discount: 20,
    image: img("photo-1474979266404-7eaacbcd87c5"),
    inStock: true,
    rating: 4.9,
    reviews: 143,
    description:
      "Cold-pressed extra virgin olive oil, ideal for cooking, dressing and dipping.",
  },
  {
    id: "p-7",
    name: "Seedless Watermelon",
    store: "GreenBasket Fresh Mart",
    category: "Fruits",
    unit: "1 pc (approx. 4 kg)",
    price: 7.5,
    image: img("photo-1587049352846-4a222e784d38"),
    inStock: false,
    rating: 4.5,
    reviews: 51,
    description:
      "Refreshing seedless watermelon, chilled and ready to slice.",
  },
  {
    id: "p-8",
    name: "Berry Smoothie Blend",
    store: "Juice Junction",
    category: "Beverages",
    unit: "500 ml",
    price: 4.2,
    discountPrice: 3.4,
    discount: 19,
    image: img("photo-1553530666-ba11a7da3888"),
    inStock: true,
    rating: 4.7,
    reviews: 89,
    description:
      "A cold-blended mix of strawberries, blueberries and Greek yoghurt.",
  },
  {
    id: "p-9",
    name: "Baby Potatoes",
    store: "GreenBasket Fresh Mart",
    category: "Fresh Vegetables",
    unit: "1 kg",
    price: 3.1,
    image: img("photo-1518977676601-b53f82aba655"),
    inStock: true,
    rating: 4.4,
    reviews: 47,
    description:
      "Tender baby potatoes — perfect for roasting, curries and mash.",
  },
  {
    id: "p-10",
    name: "Red Delicious Apples",
    store: "Sunrise Produce Co.",
    category: "Fruits",
    unit: "4 pcs",
    price: 5.0,
    discountPrice: 4.0,
    discount: 20,
    image: img("photo-1568702846914-96b305d2aaeb"),
    inStock: true,
    rating: 4.6,
    reviews: 112,
    description:
      "Crisp, juicy apples with a naturally sweet finish — washed and ready to eat.",
  },
  {
    id: "p-11",
    name: "Garden Salad Kit",
    store: "Corner Bakehouse",
    category: "Fresh Vegetables",
    unit: "2 servings",
    price: 4.8,
    image: img("photo-1512621776951-a57141f2eefd"),
    inStock: true,
    rating: 4.5,
    reviews: 38,
    description:
      "A ready-to-toss mix of crisp lettuce, radish, avocado and chickpeas.",
  },
  {
    id: "p-12",
    name: "Cold-Pressed Orange Juice",
    store: "Juice Junction",
    category: "Beverages",
    unit: "1 litre",
    price: 5.4,
    discountPrice: 4.3,
    discount: 20,
    image: img("photo-1519996529931-28324d5a630e"),
    inStock: true,
    rating: 4.8,
    reviews: 67,
    description:
      "100% squeezed oranges with no added sugar — chilled for freshness.",
  },
];

/* ------------------------------------------------------------------ */
/* Backend access                                                      */
/* ------------------------------------------------------------------ */

const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/+$/, "");

const asRecord = (v: unknown): Record<string, unknown> | null =>
  v !== null && typeof v === "object" ? (v as Record<string, unknown>) : null;

const str = (v: unknown, fallback = "") =>
  typeof v === "string" && v.length > 0 ? v : fallback;

const num = (v: unknown, fallback = 0) =>
  typeof v === "number" && Number.isFinite(v) ? v : fallback;

const bool = (v: unknown, fallback = true) =>
  typeof v === "boolean" ? v : fallback;

/** Pick a list payload out of the backend's `{ success, items, … }` envelope. */
function listOf(json: unknown): unknown[] {
  if (Array.isArray(json)) return json;
  const record = asRecord(json);
  const list = record?.items ?? record?.products ?? record?.data ?? record?.categories;
  return Array.isArray(list) ? list : [];
}

/** GET a backend path with a short timeout; throws on any failure. */
async function getJson(path: string): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      signal: controller.signal,
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Request failed: ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function normalize(raw: unknown, index: number): Product | null {
  const r = asRecord(raw);
  if (!r) return null;

  const price = num(r.price ?? r.regularPrice, 0);
  const discountPriceRaw = num(
    r.discountPrice ?? r.discountedPrice ?? r.salePrice,
    0,
  );

  const storeRecord = asRecord(r.store);
  const categoryRecord = asRecord(r.category);
  const images = Array.isArray(r.images) ? r.images : [];

  return {
    id: str(r.id ?? r._id, `api-${index}`),
    name: str(r.name ?? r.title, "Untitled product"),
    store: str(
      r.storeName ?? storeRecord?.name ?? (typeof r.store === "string" ? r.store : ""),
      "GreenBasket Store",
    ),
    category: str(
      categoryRecord?.name ?? (typeof r.category === "string" ? r.category : ""),
      "Groceries",
    ),
    unit: str(r.unit, "1 unit"),
    price,
    discountPrice:
      discountPriceRaw > 0 && discountPriceRaw < price
        ? discountPriceRaw
        : undefined,
    discount:
      discountPriceRaw > 0 && discountPriceRaw < price
        ? Math.round(((price - discountPriceRaw) / price) * 100)
        : undefined,
    image: str(
      r.imageUrl ?? r.image ?? (images.length > 0 ? images[0] : ""),
      img("photo-1542838132-92c53300491e"),
    ),
    inStock:
      typeof r.stock === "number"
        ? r.stock > 0
        : bool(r.inStock ?? r.stockStatus === "in-stock", true),
    rating: num(r.rating, 4.5),
    reviews: num(r.reviews, 0),
    description: str(r.description, ""),
  };
}

/**
 * Fetch products from the backend, falling back to sample data when the
 * API is not configured or unreachable.
 */
export async function fetchProducts(
  limit = 12,
): Promise<{ products: Product[]; source: "api" | "fallback" }> {
  const fallback = () => ({
    products: sampleProducts.slice(0, limit),
    source: "fallback" as const,
  });

  if (!API_BASE) return fallback();

  try {
    const list = listOf(await getJson(`/products?limit=${limit}`));
    if (list.length === 0) throw new Error("Empty list");

    const products = list
      .map((item, i) => normalize(item, i))
      .filter((p): p is Product => p !== null);

    if (products.length === 0) throw new Error("No parseable products");

    return { products, source: "api" };
  } catch {
    return fallback();
  }
}

/* ------------------------------------------------------------------ */
/* Categories                                                          */
/* ------------------------------------------------------------------ */

/**
 * Curated landing-page art and copy for the categories the backend seeds,
 * keyed by slug. Categories without an entry fall back to their own image
 * and a generic blurb.
 */
const curatedCategories: Record<string, { image: string; blurb: string }> = {
  fruits: {
    image: img("photo-1610832958506-aa56368176cf"),
    blurb: "Seasonal & exotic fruits",
  },
  vegetables: {
    image: img("photo-1471193945509-9ad0617afabf"),
    blurb: "Farm-picked greens & roots",
  },
  "dairy-eggs": {
    image: img("photo-1550583724-b2692b85b150"),
    blurb: "Milk, cheese & farm eggs",
  },
  "meat-fish": {
    image: img("photo-1504674900247-0877df9cc836"),
    blurb: "Halal certified cuts",
  },
  beverages: {
    image: img("photo-1553530666-ba11a7da3888"),
    blurb: "Juices, teas & smoothies",
  },
  "pantry-staples": {
    image: img("photo-1474979266404-7eaacbcd87c5"),
    blurb: "Oils, grains & spices",
  },
};

/**
 * Fetch the seeded category list (names, slugs, live product counts) from
 * the backend so the shop filters and nav links always match the database.
 * Falls back to the bundled static list when the API is unavailable.
 */
export async function fetchCategories(): Promise<{
  categories: Category[];
  source: "api" | "fallback";
}> {
  const fallback = () => ({ categories, source: "fallback" as const });
  if (!API_BASE) return fallback();

  try {
    const list = listOf(await getJson("/categories"));
    if (list.length === 0) throw new Error("Empty list");

    const mapped: Category[] = list.flatMap((raw) => {
      const r = asRecord(raw);
      if (!r || typeof r.name !== "string" || !r.name) return [];
      const slug = str(r.slug);
      const curated = slug ? curatedCategories[slug] : undefined;
      return [
        {
          id: str(r.id ?? r._id) || undefined,
          name: r.name,
          slug: slug || undefined,
          image: curated?.image ?? str(r.image, img("photo-1542838132-92c53300491e")),
          count: num(r.productCount ?? r.count, 0),
          blurb: curated?.blurb ?? "Fresh picks from partner stores",
        },
      ];
    });

    if (mapped.length === 0) throw new Error("No parseable categories");
    return { categories: mapped, source: "api" };
  } catch {
    return fallback();
  }
}

/* ------------------------------------------------------------------ */
/* Landing page content                                                */
/* ------------------------------------------------------------------ */

export const testimonials = [
  {
    name: "Ayesha Rahman",
    role: "Weekly subscriber, Dhanmondi",
    avatar: "https://randomuser.me/api/portraits/women/44.jpg",
    quote:
      "GreenBasket replaced three apps for me. The produce arrives crisp, the prices beat my local store, and the delivery slot I pick is always the one I get.",
  },
  {
    name: "Daniel Cooper",
    role: "Family shopper, Uttara",
    avatar: "https://randomuser.me/api/portraits/men/32.jpg",
    quote:
      "Ordering groceries for a family of five used to take an afternoon. Now it is ten minutes on my phone and everything shows up the same evening.",
  },
  {
    name: "Nusrat Jahan",
    role: "Store manager, GreenBasket Fresh Mart",
    avatar: "https://randomuser.me/api/portraits/women/68.jpg",
    quote:
      "As a store manager I can update stock and confirm orders from one dashboard. Our pending order time dropped by half within the first month.",
  },
  {
    name: "Marcus Lee",
    role: "Small café owner, Banani",
    avatar: "https://randomuser.me/api/portraits/men/75.jpg",
    quote:
      "I restock my café from three different stores in a single cart. Invoices, delivery tracking and payments all live in one place — genuinely useful.",
  },
];

export const faqs = [
  {
    q: "How does GreenBasket work?",
    a: "Browse products from grocery stores near you, add what you need to one cart, then check out with your delivery address. The store manager receives your order instantly, prepares it, and a rider delivers it to your door.",
  },
  {
    q: "Which payment methods can I use?",
    a: "You can pay with Cash on Delivery or securely online through SSLCommerz — including cards, mobile wallets and internet banking. Every transaction is recorded and visible in your order history.",
  },
  {
    q: "How fast is delivery?",
    a: "Most orders within city limits are delivered the same day. You choose a delivery slot at checkout and can track the order status from your customer dashboard in real time.",
  },
  {
    q: "What if a product is out of stock?",
    a: "Out-of-stock items are clearly labelled on the product page, and our AI grocery assistant can instantly suggest an equivalent alternative from the same store.",
  },
  {
    q: "Can I become a GreenBasket store manager?",
    a: "Yes. Register with the Store Manager role, and an administrator will approve and assign you a store. You can then manage products, inventory and orders for your store only.",
  },
];

export const steps = [
  {
    no: "01",
    title: "Browse Groceries",
    text: "Explore nearby stores, search thousands of products and filter by category, price or discount.",
    icon: "search",
  },
  {
    no: "02",
    title: "Fill Your Cart",
    text: "Add items from one or many stores to a single cart and adjust quantities with a single tap.",
    icon: "cart",
  },
  {
    no: "03",
    title: "Checkout & Pay",
    text: "Enter your delivery address and pay with Cash on Delivery or SSLCommerz in seconds.",
    icon: "card",
  },
  {
    no: "04",
    title: "Track & Receive",
    text: "Follow the order from confirmation to your doorstep and reorder past favourites anytime.",
    icon: "truck",
  },
];

export const benefits = [
  {
    title: "Fresh & Quality Products",
    text: "Hand-picked produce from vetted farms and stores, with quality checks before every dispatch.",
    icon: "leaf",
  },
  {
    title: "Affordable Prices",
    text: "Transparent, competitive pricing with real discounts — no hidden fees at checkout.",
    icon: "tag",
  },
  {
    title: "Fast Home Delivery",
    text: "Same-day slots across the city, delivered by riders you can track end to end.",
    icon: "truck",
  },
  {
    title: "Secure Payment System",
    text: "SSLCommerz guarded payments plus Cash on Delivery, with receipts for every order.",
    icon: "shield",
  },
];
