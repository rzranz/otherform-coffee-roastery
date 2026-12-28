export type BeanTier = "premium" | "regular";
export type BeanSeries = "single-origin" | "infused";
export type RoastLevel = "Light" | "Light-Medium" | "Medium" | "Medium-Dark";
export type WeightOption = 100 | 200 | 500;
export type GrindOption =
  | "Whole Bean"
  | "Pour Over (Medium-Fine)"
  | "Espresso (Fine)"
  | "French Press (Coarse)";

export interface SensoryProfile {
  acidity: number; // 1-5
  sweetness: number; // 1-5
  body: number; // 1-5
  aroma: number; // 1-5
}

export interface CoffeeBean {
  id: string;
  lotCode: string;
  name: string;
  origin: string;
  region: string;
  altitude: string;
  varietal: string;
  process: string;
  roastLevel: RoastLevel;
  tier: BeanTier;
  series: BeanSeries;
  infusionNote?: string;
  tastingNotes: string[];
  story: string;
  recommendedFor: string;
  image: string;
  prices: Record<WeightOption, number>; // IDR
  availableWeights: WeightOption[];
  sensory: SensoryProfile;
  availability: "Limited Micro-Lot" | "Seasonal Harvest" | "House Staple";
  stockGrams?: number;
  isActive?: boolean;
}

export const GRIND_OPTIONS: GrindOption[] = [
  "Whole Bean",
  "Pour Over (Medium-Fine)",
  "Espresso (Fine)",
  "French Press (Coarse)",
];

export const COFFEE_BEANS: CoffeeBean[] = [
  // === PREMIUM RESERVE COLLECTION ===
  {
    id: "halu-specialty",
    lotCode: "RSV-01",
    name: "Halu Specialty",
    origin: "Indonesia",
    region: "Gunung Halu, West Bandung",
    altitude: "1,500 - 1,700 masl",
    varietal: "Sigarar Utang & Lini S",
    process: "Specialty Micro-Lot",
    roastLevel: "Light",
    tier: "premium",
    series: "single-origin",
    infusionNote: "Ready Next Week: Pre-order open for next week's small-batch release",
    tastingNotes: ["Ripe Stone Fruit", "White Floral", "Honeyed Sweetness", "Silky Finish"],
    story:
      "Selected from the high volcanic ridges of Gunung Halu, this specialty reserve lot is roasted light to highlight pristine floral aromatics, structured sweetness, and a clean tea-like finish. Ready next week.",
    recommendedFor: "V60, Kalita Wave, Origami Dripper",
    image: "/images/premium-reserve.jpg",
    prices: { 100: 145000, 200: 275000, 500: 650000 },
    availableWeights: [100, 200],
    sensory: { acidity: 4, sweetness: 5, body: 3, aroma: 5 },
    availability: "Limited Micro-Lot",
  },
  {
    id: "papandayan-natural-anaerob",
    lotCode: "RSV-02",
    name: "Papandayan Natural Anaerob",
    origin: "Indonesia",
    region: "Mount Papandayan, Garut",
    altitude: "1,550 - 1,750 masl",
    varietal: "Ateng & Sigarar Utang",
    process: "Natural Anaerob",
    roastLevel: "Light-Medium",
    tier: "premium",
    series: "single-origin",
    tastingNotes: ["Dark Berry Jam", "Red Wine", "Cacao Nib", "Spiced Plum"],
    story:
      "Fermented in sealed anaerobic tanks before slow sun-drying on the slopes of Mount Papandayan. Rich, winey complexity with layered dark fruit and velvet body.",
    recommendedFor: "Pour Over, Aeropress, Modern Espresso",
    image: "/images/premium-reserve.jpg",
    prices: { 100: 135000, 200: 255000, 500: 600000 },
    availableWeights: [100, 200],
    sensory: { acidity: 4, sweetness: 5, body: 4, aroma: 5 },
    availability: "Limited Micro-Lot",
  },
  {
    id: "choco-berry-tiramisu-pangalengan",
    lotCode: "RSV-03",
    name: "Choco Berry Tiramisu",
    origin: "Indonesia",
    region: "Pangalengan, West Java",
    altitude: "1,500 masl",
    varietal: "Sigarar Utang",
    process: "Co-Ferment / Infused (Trial Lot)",
    roastLevel: "Light-Medium",
    tier: "premium",
    series: "infused",
    infusionNote: "Ready Next Week (Trial): Co-fermented dessert profile with cocoa, wild berry, and tiramisu creaminess",
    tastingNotes: ["Dark Chocolate", "Ripe Strawberry", "Tiramisu Cream", "Sweet Cocoa"],
    story:
      "An experimental Pangalengan co-ferment trial crafted for an indulgent dessert-like cup: lush cocoa richness lifted by bright berry aromatics and a velvety tiramisu finish. Ready next week.",
    recommendedFor: "V60, Japanese Iced Filter, Milk-Based Espresso",
    image: "/images/infused-botanical.jpg",
    prices: { 100: 155000, 200: 295000, 500: 690000 },
    availableWeights: [100, 200],
    sensory: { acidity: 4, sweetness: 5, body: 4, aroma: 5 },
    availability: "Limited Micro-Lot",
  },
  {
    id: "berry-whiskey-infused",
    lotCode: "RSV-04",
    name: "Berry Whiskey",
    origin: "Indonesia",
    region: "West Java Highlands",
    altitude: "1,500 - 1,650 masl",
    varietal: "Mixed Highland Varietals",
    process: "Co-Ferment / Infused",
    roastLevel: "Light-Medium",
    tier: "premium",
    series: "infused",
    infusionNote: "Expressive berry and warm oak-whiskey aromatic co-ferment (non-alcoholic)",
    tastingNotes: ["Blackberry", "Warm Oak", "Whiskey Vanilla", "Caramelized Sugar"],
    story:
      "Warm woody oak notes meet bright dark berries in a bold, non-alcoholic co-fermented reserve. Aromatic, lingering, and unmistakably crafted for slow evening pours.",
    recommendedFor: "Pour Over, Japanese Iced Filter, Espresso Tonic",
    image: "/images/infused-botanical.jpg",
    prices: { 100: 150000, 200: 285000, 500: 670000 },
    availableWeights: [100, 200],
    sensory: { acidity: 4, sweetness: 5, body: 4, aroma: 5 },
    availability: "Limited Micro-Lot",
  },

  // === REGULAR COLLECTION (INFUSED, NATURAL, HONEY, FULLWASH) ===
  {
    id: "markisa-pangalengan-infused",
    lotCode: "INF-01",
    name: "Markisa Pangalengan",
    origin: "Indonesia",
    region: "Pangalengan, West Java",
    altitude: "1,500 masl",
    varietal: "Sigarar Utang & Kartika",
    process: "Co-Ferment / Infused",
    roastLevel: "Light-Medium",
    tier: "regular",
    series: "infused",
    infusionNote: "Ready Next Week: Tropical passionfruit (markisa) co-ferment from Pangalengan",
    tastingNotes: ["Fresh Passionfruit", "Citrus Zest", "Tropical Honey", "Crisp Acidity"],
    story:
      "Vibrant Pangalengan beans infused with tropical markisa aromatics. Juicy, refreshing, and tailored for bright morning pour-overs or Japanese iced filter. Ready next week.",
    recommendedFor: "Japanese Iced Filter, V60, Cold Brew",
    image: "/images/infused-botanical.jpg",
    prices: { 100: 95000, 200: 178000, 500: 420000 },
    availableWeights: [200, 500],
    sensory: { acidity: 5, sweetness: 5, body: 3, aroma: 5 },
    availability: "Seasonal Harvest",
  },
  {
    id: "halu-natural",
    lotCode: "NAT-01",
    name: "Halu Natural",
    origin: "Indonesia",
    region: "Gunung Halu, West Bandung",
    altitude: "1,500 masl",
    varietal: "Sigarar Utang",
    process: "Natural",
    roastLevel: "Light-Medium",
    tier: "regular",
    series: "single-origin",
    tastingNotes: ["Jackfruit", "Sweet Berry", "Brown Sugar", "Round Body"],
    story:
      "Sun-dried whole cherries from Gunung Halu delivering signature tropical fruit sweetness and a comforting, syrupy mouthfeel.",
    recommendedFor: "Pour Over, Aeropress, Espresso",
    image: "/images/roast-craft.jpg",
    prices: { 100: 82000, 200: 152000, 500: 355000 },
    availableWeights: [200, 500],
    sensory: { acidity: 4, sweetness: 4, body: 4, aroma: 4 },
    availability: "House Staple",
  },
  {
    id: "pangalengan-natural",
    lotCode: "NAT-02",
    name: "Pangalengan Natural",
    origin: "Indonesia",
    region: "Pangalengan, West Java",
    altitude: "1,500 masl",
    varietal: "Sigarar Utang & Kartika",
    process: "Natural",
    roastLevel: "Medium",
    tier: "regular",
    series: "single-origin",
    tastingNotes: ["Red Berry", "Caramel", "Roasted Almond", "Sweet Finish"],
    story:
      "A fruit-forward Pangalengan natural lot balancing jammy sweetness with clean roasted nut undertones for everyday versatility.",
    recommendedFor: "Daily Filter, Espresso, Latte",
    image: "/images/roast-craft.jpg",
    prices: { 100: 78000, 200: 145000, 500: 340000 },
    availableWeights: [200, 500],
    sensory: { acidity: 3, sweetness: 4, body: 4, aroma: 4 },
    availability: "House Staple",
  },
  {
    id: "manglayang-natural",
    lotCode: "NAT-03",
    name: "Manglayang Natural",
    origin: "Indonesia",
    region: "Mount Manglayang, Bandung",
    altitude: "1,350 - 1,500 masl",
    varietal: "Ateng & Typica",
    process: "Natural",
    roastLevel: "Medium",
    tier: "regular",
    series: "single-origin",
    tastingNotes: ["Ripe Mango", "Palm Sugar", "Milk Chocolate", "Soft Spice"],
    story:
      "Grown right on our neighboring Mount Manglayang slopes. Warm, aromatic, and sweet with ripe tropical fruit and gentle palm sugar notes.",
    recommendedFor: "Pour Over, French Press, Tubruk",
    image: "/images/roast-craft.jpg",
    prices: { 100: 76000, 200: 142000, 500: 332000 },
    availableWeights: [200, 500],
    sensory: { acidity: 3, sweetness: 4, body: 4, aroma: 4 },
    availability: "House Staple",
  },
  {
    id: "puntang-natural",
    lotCode: "NAT-04",
    name: "Puntang Natural",
    origin: "Indonesia",
    region: "Mount Puntang, West Java",
    altitude: "1,400 - 1,600 masl",
    varietal: "Typica & Lini S",
    process: "Natural",
    roastLevel: "Light-Medium",
    tier: "regular",
    series: "single-origin",
    tastingNotes: ["Sweet Citrus", "Ripe Plum", "Floral Tea", "Clean Honey"],
    story:
      "From the celebrated highlands of Mount Puntang, naturally dried to produce bright citrus aromatics and refined honeyed sweetness.",
    recommendedFor: "V60, Kalita Wave, Japanese Iced Filter",
    image: "/images/roast-craft.jpg",
    prices: { 100: 85000, 200: 158000, 500: 370000 },
    availableWeights: [200, 500],
    sensory: { acidity: 4, sweetness: 4, body: 3, aroma: 5 },
    availability: "Seasonal Harvest",
  },
  {
    id: "pangalengan-honey",
    lotCode: "HNY-01",
    name: "Pangalengan Honey",
    origin: "Indonesia",
    region: "Pangalengan, West Java",
    altitude: "1,500 masl",
    varietal: "Sigarar Utang & Kartika",
    process: "Honey",
    roastLevel: "Medium",
    tier: "regular",
    series: "single-origin",
    tastingNotes: ["Caramelized Apple", "Wild Honey", "Hazelnut", "Balanced Body"],
    story:
      "Honey-processed in Pangalengan for a sweet, structured daily cup that performs effortlessly on both pour-over and milk-based espresso.",
    recommendedFor: "Daily Filter, Espresso, Flat White",
    image: "/images/roast-craft.jpg",
    prices: { 100: 78000, 200: 145000, 500: 340000 },
    availableWeights: [200, 500],
    sensory: { acidity: 3, sweetness: 5, body: 4, aroma: 4 },
    availability: "House Staple",
  },
  {
    id: "papandayan-honey",
    lotCode: "HNY-02",
    name: "Papandayan Honey",
    origin: "Indonesia",
    region: "Mount Papandayan, Garut",
    altitude: "1,550 masl",
    varietal: "Ateng & Sigarar Utang",
    process: "Honey",
    roastLevel: "Light-Medium",
    tier: "regular",
    series: "single-origin",
    infusionNote: "Ready Next Week: Fresh honey-process harvest arriving next week",
    tastingNotes: ["Sweet Apricot", "Brown Sugar", "Cane Juice", "Silky Mouthfeel"],
    story:
      "Volcanic honey-processed beans from Mount Papandayan offering juicy stone-fruit sweetness and a clean, syrupy finish. Ready next week.",
    recommendedFor: "V60, Aeropress, Espresso",
    image: "/images/roast-craft.jpg",
    prices: { 100: 80000, 200: 148000, 500: 348000 },
    availableWeights: [200, 500],
    sensory: { acidity: 3, sweetness: 5, body: 4, aroma: 4 },
    availability: "Seasonal Harvest",
  },
  {
    id: "mandailing-fullwash",
    lotCode: "FW-01",
    name: "Mandailing Fullwash",
    origin: "Indonesia",
    region: "Mandailing, North Sumatra",
    altitude: "1,300 - 1,500 masl",
    varietal: "Sigarar Utang & Timtim",
    process: "Fullwash",
    roastLevel: "Medium-Dark",
    tier: "regular",
    series: "single-origin",
    tastingNotes: ["Dark Chocolate", "Sweet Cedar", "Warm Spice", "Full Body"],
    story:
      "A classic, full-bodied Sumatran fullwash with deep dark chocolate, warm cedarwood aroma, and low acidity built for bold espresso and classic brews.",
    recommendedFor: "Espresso, Moka Pot, French Press, Milk Drinks",
    image: "/images/roast-craft.jpg",
    prices: { 100: 76000, 200: 142000, 500: 332000 },
    availableWeights: [200, 500],
    sensory: { acidity: 2, sweetness: 4, body: 5, aroma: 4 },
    availability: "House Staple",
  },
];

export function formatIDR(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}
