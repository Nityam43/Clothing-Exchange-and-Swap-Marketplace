/**
 * Indian Subcontinent Regional Definitions & Curated Hub Directory
 * Restricts marketplace operations, couriers, and node creation to South Asia.
 */

export const SUBCONTINENT_COUNTRIES = [
  { code: 'IN', name: 'India', label: 'India' },
  { code: 'NP', name: 'Nepal', label: 'Nepal' },
  { code: 'BD', name: 'Bangladesh', label: 'Bangladesh' },
  { code: 'LK', name: 'Sri Lanka', label: 'Sri Lanka' },
  { code: 'BT', name: 'Bhutan', label: 'Bhutan' },
  { code: 'PK', name: 'Pakistan', label: 'Pakistan' },
  { code: 'MV', name: 'Maldives', label: 'Maldives' },
];

export const SUBCONTINENT_COUNTRY_CODES = ['IN', 'NP', 'BD', 'LK', 'BT', 'PK', 'MV'];
export const SUBCONTINENT_COUNTRY_NAMES = SUBCONTINENT_COUNTRIES.map((c) => c.name);

export const SUBCONTINENT_HUBS = [
  { city: 'Mumbai', state: 'Maharashtra', country: 'India' },
  { city: 'Delhi', state: 'Delhi NCR', country: 'India' },
  { city: 'Bengaluru', state: 'Karnataka', country: 'India' },
  { city: 'Ahmedabad', state: 'Gujarat', country: 'India' },
  { city: 'Pune', state: 'Maharashtra', country: 'India' },
  { city: 'Hyderabad', state: 'Telangana', country: 'India' },
  { city: 'Chennai', state: 'Tamil Nadu', country: 'India' },
  { city: 'Kolkata', state: 'West Bengal', country: 'India' },
  { city: 'Jaipur', state: 'Rajasthan', country: 'India' },
  { city: 'Chandigarh', state: 'Punjab', country: 'India' },
  { city: 'Kathmandu', state: 'Bagmati', country: 'Nepal' },
  { city: 'Dhaka', state: 'Dhaka Division', country: 'Bangladesh' },
  { city: 'Colombo', state: 'Western Province', country: 'Sri Lanka' },
  { city: 'Lahore', state: 'Punjab', country: 'Pakistan' },
  { city: 'Thimphu', state: 'Thimphu', country: 'Bhutan' },
  { city: 'Malé', state: 'Kaafu', country: 'Maldives' },
];

export function isCountryInSubcontinent(countryNameOrCode) {
  if (!countryNameOrCode) return false;
  const clean = String(countryNameOrCode).trim();
  if (SUBCONTINENT_COUNTRY_CODES.includes(clean.toUpperCase())) return true;
  return SUBCONTINENT_COUNTRY_NAMES.some(
    (name) => name.toLowerCase() === clean.toLowerCase()
  );
}

export function normalizeCountryName(countryNameOrCode) {
  if (!countryNameOrCode) return 'India';
  const clean = String(countryNameOrCode).trim();
  const byCode = SUBCONTINENT_COUNTRIES.find(
    (c) => c.code === clean.toUpperCase()
  );
  if (byCode) return byCode.name;
  const byName = SUBCONTINENT_COUNTRIES.find(
    (c) => c.name.toLowerCase() === clean.toLowerCase()
  );
  return byName ? byName.name : null;
}
