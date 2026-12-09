/**
 * Swap Value Calculator (INR ₹ Edition — Indian Subcontinent)
 * Deterministic pricing engine calibrated for South Asian pre-loved apparel:
 * RoundToNearest10(Base INR Value × Brand Multiplier × Condition Multiplier)
 */

const { CURRENCY_CONFIG } = require('../config/subcontinentConfig');

const BASE_VALUES = {
  'T-Shirt': 250,
  'Shirt': 400,
  'Jeans': 650,
  'Trousers': 550,
  'Jacket': 950,
  'Hoodie': 750,
  'Dress': 800,
  'Skirt': 450,
  'Shorts': 300,
  'Sweater': 650,
  'Shoes': 950,
  'Accessories': 350,
  'Other': 350,
};

const BRAND_MULTIPLIERS = {
  'Generic': 0.8,
  'Mid-range': 1.0,
  'Premium': 1.3,
  'Luxury': 1.8,
};

const CONDITION_MULTIPLIERS = {
  'New': 1.0,
  'Like New': 0.9,
  'Good': 0.7,
  'Fair': 0.5,
};

// Known premium & luxury brand names (global + Indian Subcontinent heritage & street brands)
const PREMIUM_BRANDS = [
  'nike', 'adidas', 'puma', 'zara', 'h&m', 'uniqlo', "levi's", 'levis',
  'tommy hilfiger', 'calvin klein', 'ralph lauren', 'carhartt', "arc'teryx",
  'salomon', 'stüssy', 'stussy', 'new balance', 'the north face', 'patagonia',
  'massimo dutti', 'diesel', 'converse', 'vans', 'dr. martens', 'birkenstock',
  'ray-ban', 'acne studios', 'comme des garçons', 'comme des garcons',
  'fear of god', 'reformation', 'superdry', 'lacoste', 'asics', 'reebok', 'mango',
  'fabindia', 'anita dongre', 'nicobar', 'jaypore', 'good earth', 'khaadi', 'aarong'
];

const LUXURY_BRANDS = [
  'gucci', 'louis vuitton', 'prada', 'versace', 'burberry', 'armani',
  'balenciaga', 'fendi', 'dior', 'saint laurent', 'chanel', 'stone island',
  'sabyasachi', 'manish malhotra', 'tarun tahiliani', 'rohit bal', 'ritu kumar'
];

function detectBrandTier(brandName) {
  if (!brandName) return 'Generic';
  const lower = brandName.toLowerCase().trim();
  if (LUXURY_BRANDS.some((b) => lower.includes(b))) return 'Luxury';
  if (PREMIUM_BRANDS.some((b) => lower.includes(b))) return 'Premium';
  if (lower === 'generic' || lower === '' || lower === 'unknown') return 'Generic';
  return 'Mid-range';
}

function calculateValue(category, brand, condition) {
  const baseValue = BASE_VALUES[category] || 350;
  const brandTier = detectBrandTier(brand);
  const brandMultiplier = BRAND_MULTIPLIERS[brandTier] || 1.0;
  const conditionMultiplier = CONDITION_MULTIPLIERS[condition] || 0.7;

  // Round cleanly to the nearest ₹10 increment (minimum ₹50)
  const raw = baseValue * brandMultiplier * conditionMultiplier;
  return Math.max(50, Math.round(raw / 10) * 10);
}

function calculateFairness(offeredValue, requestedValue) {
  if (offeredValue === 0 && requestedValue === 0) return { label: 'Unknown', percentage: 0 };
  const diff = Math.abs(offeredValue - requestedValue);
  const maxVal = Math.max(offeredValue, requestedValue);
  const percentage = Math.round((diff / maxVal) * 100);

  let label;
  if (percentage <= 10) label = 'Excellent Match';
  else if (percentage <= 20) label = 'Good Match';
  else if (percentage <= 35) label = 'Moderate Difference';
  else label = 'Large Difference';

  return { label, percentage, difference: diff };
}

module.exports = {
  calculateValue,
  calculateFairness,
  detectBrandTier,
  BASE_VALUES,
  BRAND_MULTIPLIERS,
  CONDITION_MULTIPLIERS,
  PREMIUM_BRANDS,
  LUXURY_BRANDS,
  CURRENCY_CONFIG,
};
