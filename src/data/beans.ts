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
    id: "panama-boquete-geisha",
    lotCode: "RSV-01",
    name: "Boquete Estate Geisha",
    origin: "Panama",
    region: "Alto Quiel, Boquete",
    altitude: "1,750 - 1,900 masl",
    varietal: "Green-Tip Geisha",
    process: "Washed, Raised-Bed Dried",
    roastLevel: "Light",
    tier: "premium",
    series: "single-origin",
    tastingNotes: ["White Jasmine", "Bergamot Tea", "White Peach", "Wildflower Honey"],
    story:
      "Grown on volcanic mist-covered slopes in Alto Quiel and roasted with a gentle, extended Maillard phase to preserve its crystalline floral perfume and silky tea-like structure.",
    recommendedFor: "V60, Kalita Wave, Origami Dripper",
    image: "/images/premium-reserve.jpg",
    prices: { 100: 285000, 200: 540000, 500: 1290000 },
    availableWeights: [100, 200],
    sensory: { acidity: 5, sweetness: 5, body: 3, aroma: 5 },
    availability: "Limited Micro-Lot",
  },
  {
    id: "colombia-huila-peach-jasmine",
    lotCode: "RSV-02",
    name: "Huila Pink Bourbon Infused",
    origin: "Colombia",
    region: "Acevedo, Huila",
    altitude: "1,800 masl",
    varietal: "Pink Bourbon",
    process: "72h Co-Ferment Infused (Peach & Jasmine)",
    roastLevel: "Light-Medium",
    tier: "premium",
    series: "infused",
    infusionNote: "Co-fermented with ripe yellow peach and white jasmine petals",
    tastingNotes: ["Ripe Nectarine", "Jasmine Blossom", "Candied Citrus", "Silky Cane Sugar"],
    story:
      "An expressive co-fermented Pink Bourbon lot where natural stone-fruit aromatics weave seamlessly into the bean rather than masking its terroir. Vibrant, aromatic, and remarkably clean on the finish.",
    recommendedFor: "Pour Over, Japanese Iced Filter",
    image: "/images/infused-botanical.jpg",
    prices: { 100: 215000, 200: 410000, 500: 980000 },
    availableWeights: [100, 200],
    sensory: { acidity: 4, sweetness: 5, body: 3, aroma: 5 },
    availability: "Limited Micro-Lot",
  },
  {
    id: "ethiopia-guji-hambela",
    lotCode: "RSV-03",
    name: "Guji Hambela Wamena",
    origin: "Ethiopia",
    region: "Hambela, Oromia",
    altitude: "2,100 masl",
    varietal: "Heirloom",
    process: "Anaerobic Natural",
    roastLevel: "Light",
    tier: "premium",
    series: "single-origin",
    tastingNotes: ["Blackberry Compote", "Rosewater", "Cacao Nib", "Dark Plum"],
    story:
      "Harvested above two thousand meters and sealed in anaerobic tanks before slow sun-drying on African raised beds. Delivers a velvet, wine-like sweetness balanced by refined florals.",
    recommendedFor: "Pour Over, Aeropress, Modern Espresso",
    image: "/images/premium-reserve.jpg",
    prices: { 100: 195000, 200: 375000, 500: 890000 },
    availableWeights: [100, 200],
    sensory: { acidity: 4, sweetness: 5, body: 4, aroma: 5 },
    availability: "Limited Micro-Lot",
  },
  {
    id: "gayo-pantang-musara-reserve",
    lotCode: "RSV-04",
    name: "Gayo Pantan Musara Wine Reserve",
    origin: "Indonesia",
    region: "Takengon, Aceh",
    altitude: "1,700 masl",
    varietal: "Abyssinia & Ateng",
    process: "Extended Carbonic Maceration",
    roastLevel: "Light-Medium",
    tier: "premium",
    series: "single-origin",
    tastingNotes: ["Spiced Fig", "Red Grape", "Toasted Oak", "Dark Chocolate"],
    story:
      "Our flagship Indonesian Reserve lot. Slow carbonic fermentation unlocks a warm, cellar-aged depth reminiscent of toasted oak and spiced dark fruit without losing clarity.",
    recommendedFor: "Pour Over, Espresso, Syphon",
    image: "/images/roast-craft.jpg",
    prices: { 100: 185000, 200: 350000, 500: 835000 },
    availableWeights: [100, 200],
    sensory: { acidity: 4, sweetness: 5, body: 4, aroma: 5 },
    availability: "Limited Micro-Lot",
  },

  // === REGULAR COLLECTION (SINGLE ORIGIN & INFUSED) ===
  {
    id: "java-preanger-honey",
    lotCode: "REG-01",
    name: "Java Preanger Honey",
    origin: "Indonesia",
    region: "Pangalengan, West Java",
    altitude: "1,500 masl",
    varietal: "Sigarar Utang & Kartika",
    process: "Yellow Honey",
    roastLevel: "Medium",
    tier: "regular",
    series: "single-origin",
    tastingNotes: ["Caramelized Apple", "Roasted Almond", "Brown Sugar", "Clean Finish"],
    story:
      "A comforting, balanced everyday cup from the volcanic highlands of Pangalengan. Sweet, structured, and effortlessly versatile across filter and milk-based espresso.",
    recommendedFor: "Daily Filter, Espresso, Latte",
    image: "/images/roast-craft.jpg",
    prices: { 100: 78000, 200: 145000, 500: 340000 },
    availableWeights: [200, 500],
    sensory: { acidity: 3, sweetness: 4, body: 4, aroma: 4 },
    availability: "House Staple",
  },
  {
    id: "bali-kintamani-lychee-infused",
    lotCode: "REG-02",
    name: "Kintamani Lychee Infused",
    origin: "Indonesia",
    region: "Kintamani, Bali",
    altitude: "1,400 masl",
    varietal: "Kopyol",
    process: "Botanical Infused Natural",
    roastLevel: "Light-Medium",
    tier: "regular",
    series: "infused",
    infusionNote: "Infused with fresh lychee & sweet citrus peel",
    tastingNotes: ["Sweet Lychee", "Mandarin Peel", "Honeydew", "Crisp Acidity"],
    story:
      "Bright Balinese coffee paired with a delicate lychee infusion. Designed for refreshing iced pour-overs and afternoon filter brews.",
    recommendedFor: "Japanese Iced Coffee, V60, Cold Brew",
    image: "/images/infused-botanical.jpg",
    prices: { 100: 92000, 200: 172000, 500: 405000 },
    availableWeights: [200, 500],
    sensory: { acidity: 4, sweetness: 5, body: 3, aroma: 5 },
    availability: "Seasonal Harvest",
  },
  {
    id: "flores-bajawa-washed",
    lotCode: "REG-03",
    name: "Flores Bajawa Washed",
    origin: "Indonesia",
    region: "Ngada, Flores",
    altitude: "1,450 masl",
    varietal: "Kartika & S795",
    process: "Full Washed",
    roastLevel: "Medium",
    tier: "regular",
    series: "single-origin",
    tastingNotes: ["Dark Cocoa", "Sweet Cedar", "Hazelnut", "Warm Spice"],
    story:
      "Classic woody warmth in a cup. Grown in nutrient-rich volcanic ash beneath shade trees, yielding a round body with cocoa and gentle cedarwood aromatics.",
    recommendedFor: "Espresso, French Press, Tubruk",
    image: "/images/roast-craft.jpg",
    prices: { 100: 75000, 200: 138000, 500: 325000 },
    availableWeights: [200, 500],
    sensory: { acidity: 2, sweetness: 4, body: 5, aroma: 4 },
    availability: "House Staple",
  },
  {
    id: "sumatra-kerinci-cinnamon-infused",
    lotCode: "REG-04",
    name: "Kerinci Cinnamon Infused",
    origin: "Indonesia",
    region: "Mount Kerinci, Jambi",
    altitude: "1,600 masl",
    varietal: "Andungsari",
    process: "Spiced Infused Honey",
    roastLevel: "Medium",
    tier: "regular",
    series: "infused",
    infusionNote: "Infused with wild Kerinci cassia cinnamon & palm sugar",
    tastingNotes: ["Warm Cinnamon", "Spiced Pear", "Molasses", "Velvety Body"],
    story:
      "Pairing Kerinci coffee with its neighboring native cinnamon harvest. Aromatic, cozy, and deeply nostalgic, whether brewed black or with steamed oat milk.",
    recommendedFor: "Pour Over, Flat White, Cold Brew",
    image: "/images/infused-botanical.jpg",
    prices: { 100: 88000, 200: 165000, 500: 390000 },
    availableWeights: [200, 500],
    sensory: { acidity: 3, sweetness: 5, body: 4, aroma: 5 },
    availability: "Seasonal Harvest",
  },
  {
    id: "brazil-mogiana-natural",
    lotCode: "REG-05",
    name: "Brazil Mogiana Natural",
    origin: "Brazil",
    region: "Alta Mogiana, Sao Paulo",
    altitude: "1,150 masl",
    varietal: "Yellow Bourbon",
    process: "Natural Patio Dried",
    roastLevel: "Medium-Dark",
    tier: "regular",
    series: "single-origin",
    tastingNotes: ["Milk Chocolate", "Toasted Pecan", "Caramel", "Low Acidity"],
    story:
      "Our dependable espresso anchor. Low acidity, syrupy crema, and rich nutty sweetness that cuts cleanly through milk or shines as a classic morning espresso.",
    recommendedFor: "Espresso, Moka Pot, Milk Drinks",
    image: "/images/roast-craft.jpg",
    prices: { 100: 82000, 200: 152000, 500: 355000 },
    availableWeights: [200, 500],
    sensory: { acidity: 2, sweetness: 4, body: 5, aroma: 3 },
    availability: "House Staple",
  },
  {
    id: "toraja-sapan-semi-washed",
    lotCode: "REG-06",
    name: "Toraja Sapan Valley",
    origin: "Indonesia",
    region: "North Toraja, Sulawesi",
    altitude: "1,650 masl",
    varietal: "S795",
    process: "Semi-Washed",
    roastLevel: "Medium",
    tier: "regular",
    series: "single-origin",
    tastingNotes: ["Herbal Tea", "Dark Chocolate", "Sweet Tobacco", "Mandarin"],
    story:
      "Earthy elegance from the high valleys of Sapan. Full-bodied with structured sweetness and a lingering dark chocolate finish.",
    recommendedFor: "French Press, Pour Over, Espresso",
    image: "/images/roast-craft.jpg",
    prices: { 100: 80000, 200: 148000, 500: 348000 },
    availableWeights: [200, 500],
    sensory: { acidity: 3, sweetness: 3, body: 5, aroma: 4 },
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
