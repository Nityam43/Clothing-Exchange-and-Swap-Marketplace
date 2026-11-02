/**
 * Swap Value Points (SVP) Deterministic Pricing Engine
 * Matches server-side valueCalculator.js exactly
 */

export const BASE_VALUES = {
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

export const BRAND_MULTIPLIERS = {
  'Generic': 0.8,
  'Mid-range': 1.0,
  'Premium': 1.3,
  'Luxury': 1.8,
};

export const CONDITION_MULTIPLIERS = {
  'New': 1.0,
  'Like New': 0.9,
  'Good': 0.7,
  'Fair': 0.5,
};

export const PREMIUM_BRANDS = [
  'nike', 'adidas', 'puma', 'zara', 'h&m', 'uniqlo', "levi's", 'levis',
  'tommy hilfiger', 'calvin klein', 'ralph lauren', 'carhartt', "arc'teryx",
  'salomon', 'stüssy', 'stussy', 'new balance', 'the north face'
];

export const LUXURY_BRANDS = [
  'gucci', 'louis vuitton', 'prada', 'versace', 'burberry', 'armani',
  'balenciaga', 'fendi', 'dior', 'saint laurent', 'chanel', 'stone island'
];

export function detectBrandTier(brandName) {
  if (!brandName) return 'Generic';
  const lower = brandName.toLowerCase().trim();
  if (LUXURY_BRANDS.some(b => lower.includes(b))) return 'Luxury';
  if (PREMIUM_BRANDS.some(b => lower.includes(b))) return 'Premium';
  if (lower === 'generic' || lower === '' || lower === 'unknown') return 'Generic';
  return 'Mid-range';
}

export function computeLiveSVP(category, brand, condition) {
  const base = BASE_VALUES[category] || 400;
  const tier = detectBrandTier(brand);
  const brandMul = BRAND_MULTIPLIERS[tier] || 1.0;
  const condMul = CONDITION_MULTIPLIERS[condition] || 0.7;
  
  const estimated = Math.round(base * brandMul * condMul);
  return {
    base,
    tier,
    brandMultiplier: brandMul,
    conditionMultiplier: condMul,
    totalSVP: estimated,
  };
}

export function computeFairness(offeredVal, requestedVal) {
  const off = Number(offeredVal) || 0;
  const req = Number(requestedVal) || 0;
  if (off === 0 && req === 0) return { label: 'Equitable', percentage: 0, status: 'fair' };
  
  const diff = Math.abs(off - req);
  const max = Math.max(off, req);
  const percentage = Math.round((diff / max) * 100);

  let label;
  let status;
  if (percentage <= 10) {
    label = '100% Fair / Exact Match';
    status = 'excellent';
  } else if (percentage <= 20) {
    label = 'Equitable Trade (Within 20%)';
    status = 'good';
  } else if (percentage <= 35) {
    label = 'Moderate SVP Variance';
    status = 'moderate';
  } else {
    label = 'High SVP Variance (Consider Negotiation)';
    status = 'disparity';
  }

  return { label, percentage, difference: diff, status };
}

