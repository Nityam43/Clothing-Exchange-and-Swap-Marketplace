const Listing = require('../models/Listing');

/**
 * Location scores for proximity matching
 */
const LOCATION_SCORES = {
  SAME_CITY: 30,
  SAME_STATE: 15,
  SAME_COUNTRY: 10,
  OTHER: 5,
};

/**
 * Calculate location-based score between two listings across the Indian Subcontinent
 */
function calculateLocationScore(listingA, listingB) {
  if (listingA.city && listingB.city && listingA.city.toLowerCase() === listingB.city.toLowerCase()) {
    return LOCATION_SCORES.SAME_CITY;
  }
  if (listingA.state && listingB.state && listingA.state.toLowerCase() === listingB.state.toLowerCase()) {
    return LOCATION_SCORES.SAME_STATE;
  }
  const countryA = (listingA.country || 'India').toLowerCase();
  const countryB = (listingB.country || 'India').toLowerCase();
  if (countryA === countryB) {
    return LOCATION_SCORES.SAME_COUNTRY;
  }
  return LOCATION_SCORES.OTHER;
}

/**
 * Calculate value compatibility score (0-50, where 50 = exact match)
 */
function calculateValueScore(valueA, valueB) {
  if (valueA === 0 || valueB === 0) return 25;
  const diff = Math.abs(valueA - valueB);
  const maxVal = Math.max(valueA, valueB);
  const percentage = (diff / maxVal) * 100;
  // Convert to score: 0% diff = 50 points, 100% diff = 0 points
  return Math.max(0, Math.round(50 - percentage));
}

/**
 * Calculate category compatibility (bonus for same/similar categories)
 */
function calculateCategoryScore(categoryA, categoryB) {
  if (categoryA === categoryB) return 20;
  // Similar categories grouping
  const groups = [
    ['T-Shirt', 'Shirt', 'Hoodie', 'Sweater'],
    ['Jeans', 'Trousers', 'Shorts', 'Skirt'],
    ['Jacket', 'Hoodie', 'Sweater'],
    ['Dress', 'Skirt'],
  ];
  for (const group of groups) {
    if (group.includes(categoryA) && group.includes(categoryB)) return 10;
  }
  return 0;
}

/**
 * Find recommended swap matches for a given listing
 */
async function findMatches(listing, limit = 10) {
  // Find available listings not owned by the same user
  const candidates = await Listing.find({
    _id: { $ne: listing._id },
    owner: { $ne: listing.owner },
    status: 'AVAILABLE',
  })
    .populate('owner', 'name city state country profileImage')
    .limit(50)
    .lean();

  // Score each candidate
  const scored = candidates.map((candidate) => {
    const locationScore = calculateLocationScore(listing, candidate);
    const valueScore = calculateValueScore(listing.estimatedValue, candidate.estimatedValue);
    const categoryScore = calculateCategoryScore(listing.category, candidate.category);
    const totalScore = locationScore + valueScore + categoryScore;

    return { ...candidate, matchScore: totalScore };
  });

  // Sort by score descending, take top results
  scored.sort((a, b) => b.matchScore - a.matchScore);
  return scored.slice(0, limit);
}

module.exports = { findMatches, calculateLocationScore, calculateValueScore, calculateCategoryScore };
