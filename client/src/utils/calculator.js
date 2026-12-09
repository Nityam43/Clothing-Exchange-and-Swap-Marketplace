/**
 * Swap Value Points (SVP) Deterministic Pricing Engine (INR ₹ — Indian Subcontinent)
 * Matches server-side valueCalculator.js exactly
 */

export const BASE_VALUES = {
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
  'salomon', 'stüssy', 'stussy', 'new balance', 'the north face', 'patagonia',
  'massimo dutti', 'diesel', 'converse', 'vans', 'dr. martens', 'birkenstock',
  'ray-ban', 'acne studios', 'comme des garçons', 'comme des garcons',
  'fear of god', 'reformation', 'superdry', 'lacoste', 'asics', 'reebok', 'mango',
  'fabindia', 'anita dongre', 'nicobar', 'jaypore', 'good earth', 'khaadi', 'aarong'
];

export const LUXURY_BRANDS = [
  'gucci', 'louis vuitton', 'prada', 'versace', 'burberry', 'armani',
  'balenciaga', 'fendi', 'dior', 'saint laurent', 'chanel', 'stone island',
  'sabyasachi', 'manish malhotra', 'tarun tahiliani', 'rohit bal', 'ritu kumar'
];

export function detectBrandTier(brandName) {
  if (!brandName) return 'Generic';
  const lower = brandName.toLowerCase().trim();
  if (LUXURY_BRANDS.some((b) => lower.includes(b))) return 'Luxury';
  if (PREMIUM_BRANDS.some((b) => lower.includes(b))) return 'Premium';
  if (lower === 'generic' || lower === '' || lower === 'unknown') return 'Generic';
  return 'Mid-range';
}

export function computeLiveSVP(category, brand, condition) {
  const base = BASE_VALUES[category] || 350;
  const tier = detectBrandTier(brand);
  const brandMul = BRAND_MULTIPLIERS[tier] || 1.0;
  const condMul = CONDITION_MULTIPLIERS[condition] || 0.7;

  const raw = base * brandMul * condMul;
  const estimated = Math.max(50, Math.round(raw / 10) * 10);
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
  if (off === 0 && req === 0) return { label: 'Equitable', percentage: 0, difference: 0, status: 'fair' };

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
    label = 'Moderate INR Variance';
    status = 'moderate';
  } else {
    label = 'High Value Variance (Consider Negotiation)';
    status = 'disparity';
  }

  return { label, percentage, difference: diff, status };
}
