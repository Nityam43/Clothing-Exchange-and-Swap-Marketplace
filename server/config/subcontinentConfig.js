/**
 * Indian Subcontinent Regional Configuration
 * Restricts marketplace identity, listings, and courier corridors exclusively to South Asia.
 */

const SUPPORTED_COUNTRIES = [
  'India',
  'Pakistan',
  'Bangladesh',
  'Sri Lanka',
  'Nepal',
  'Bhutan',
  'Maldives',
];

const COUNTRY_CODE_MAP = {
  IN: 'India',
  PK: 'Pakistan',
  BD: 'Bangladesh',
  LK: 'Sri Lanka',
  NP: 'Nepal',
  BT: 'Bhutan',
  MV: 'Maldives',
};

const CURRENCY_CONFIG = {
  code: 'INR',
  symbol: '₹',
  locale: 'en-IN',
  region: 'Indian Subcontinent',
};

/**
 * Normalizes a country name or ISO code to a canonical Subcontinent country.
 * Returns 'India' if input is empty/undefined (default region).
 * Returns null if the input explicitly specifies a non-Subcontinent country.
 */
function normalizeSubcontinentCountry(input) {
  if (input === undefined || input === null || String(input).trim() === '') {
    return 'India';
  }
  const clean = String(input).trim();
  const upper = clean.toUpperCase();
  if (COUNTRY_CODE_MAP[upper]) {
    return COUNTRY_CODE_MAP[upper];
  }
  const matched = SUPPORTED_COUNTRIES.find(
    (c) => c.toLowerCase() === clean.toLowerCase()
  );
  return matched || null;
}

module.exports = {
  SUPPORTED_COUNTRIES,
  COUNTRY_CODE_MAP,
  CURRENCY_CONFIG,
  normalizeSubcontinentCountry,
};
