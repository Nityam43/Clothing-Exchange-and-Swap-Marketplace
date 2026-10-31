/**
 * Swap Value Calculator
 * Deterministic pricing engine: Base Value × Brand Multiplier × Condition Multiplier
 */

const BASE_VALUES = {
  'T-Shirt': 300,
  'Shirt': 500,
  'Jeans': 800,
  'Trousers': 700,
  'Jacket': 1200,
  'Hoodie': 900,
  'Dress': 1000,
  'Skirt': 600,
  'Shorts': 400,
  'Sweater': 800,
  'Shoes': 1200,
  'Accessories': 500,
  'Other': 400,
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

// Known premium/luxury brand names for auto-detection
const PREMIUM_BRANDS = ['nike', 'adidas', 'puma', 'zara', 'h&m', 'uniqlo', 'levi\'s', 'levis', 'tommy hilfiger', 'calvin klein', 'ralph lauren'];
const LUXURY_BRANDS = ['gucci', 'louis vuitton', 'prada', 'versace', 'burberry', 'armani', 'balenciaga', 'fendi'];

function detectBrandTier(brandName) {
  if (!brandName) return 'Generic';
  const lower = brandName.toLowerCase().trim();
  if (LUXURY_BRANDS.some(b => lower.includes(b))) return 'Luxury';
  if (PREMIUM_BRANDS.some(b => lower.includes(b))) return 'Premium';
  if (lower === 'generic' || lower === '' || lower === 'unknown') return 'Generic';
  return 'Mid-range';
}

function calculateValue(category, brand, condition) {
  const baseValue = BASE_VALUES[category] || 400;
  const brandTier = detectBrandTier(brand);
  const brandMultiplier = BRAND_MULTIPLIERS[brandTier] || 1.0;
  const conditionMultiplier = CONDITION_MULTIPLIERS[condition] || 0.7;

  const estimated = Math.round(baseValue * brandMultiplier * conditionMultiplier);
  return estimated;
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

module.exports = { calculateValue, calculateFairness, detectBrandTier, BASE_VALUES, BRAND_MULTIPLIERS, CONDITION_MULTIPLIERS };
