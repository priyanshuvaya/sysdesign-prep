// ─────────────────────────────────────────────────────────────
//  SYSTEM DESIGN PROBLEMS REGISTRY
//  Add a new problem by appending an object to this array.
//
//  Fields:
//    id          unique slug, used in URL hash
//    title       display name
//    file        path relative to project root (in /problems/)
//    difficulty  "easy" | "medium" | "hard"
//    category    one of the CATEGORIES keys below
//    tags        array of short strings shown as pills
//    description one-sentence summary shown on the card
//    chapters    number of sections inside the guide (typically 13)
//    status      "complete" | "in-progress" | "planned"
//    addedDate   "YYYY-MM-DD"
// ─────────────────────────────────────────────────────────────

const CATEGORIES = {
  feed:     { label: "Feed & Timeline",  color: "#e85d3a" },
  storage:  { label: "Storage & DB",     color: "#2563eb" },
  search:   { label: "Search",           color: "#7c3aed" },
  messaging:{ label: "Messaging",        color: "#0f766e" },
  infra:    { label: "Infrastructure",   color: "#b45309" },
  ml:       { label: "ML Systems",       color: "#db2777" },
  media:    { label: "Media & Streaming",color: "#0891b2" },
  ecommerce:{ label: "E-Commerce",       color: "#059669" },
  social:   { label: "Social",           color: "#d946ef" },
  other:    { label: "Other",            color: "#64748b" },
};

const PROBLEMS = [
  // ── Add problems below this line ──────────────────────────
  {
    id: "news-aggregator",
    title: "News Aggregator",
    file: "problems/news-aggregator.html",
    difficulty: "hard",
    category: "feed",
    tags: ["Crawling", "NLP", "Clustering", "Personalization", "Real-time"],
    description: "Design Google News — crawl 50K publishers, cluster stories, rank personalized feeds, and deliver breaking news in under two minutes.",
    chapters: 13,
    status: "complete",
    addedDate: "2026-03-25",
  },
  {
    id: "ride-sharing",
    title: "Ride Sharing (Uber)",
    file: "problems/ride-sharing.html",
    difficulty: "hard",
    category: "other",
    tags: ["Geo-spatial", "Real-time", "Matching", "Surge Pricing", "State Machine"],
    description: "Design Uber — match riders to nearby drivers in seconds, track locations in real-time, compute surge pricing, and process millions of payments daily.",
    chapters: 13,
    status: "complete",
    addedDate: "2026-03-30",
  },
  {
    id: "hotel-booking",
    title: "Hotel Booking (Booking.com)",
    file: "problems/hotel-booking.html",
    difficulty: "hard",
    category: "ecommerce",
    tags: ["Inventory", "Search", "Pricing", "Concurrency", "Payments"],
    description: "Design Booking.com — search millions of properties, handle inventory concurrency, dynamic pricing, and process bookings with payment guarantees.",
    chapters: 13,
    status: "complete",
    addedDate: "2026-03-31",
  },
];
